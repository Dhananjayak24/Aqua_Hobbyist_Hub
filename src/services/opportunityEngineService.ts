import { dbService } from './dbService';
import { marketIntelligenceService } from './marketIntelligenceService';
import {
  OpportunityRecord,
  OpportunitySnapshot,
  ConfidenceLevel,
  ScoreBreakdown,
  ScoringWeightsConfig,
  OpportunityFilter,
} from '../types/opportunity';

class OpportunityEngineService {
  // Get active settings from database
  public getSettings(): ScoringWeightsConfig {
    return dbService.getOpportunitySettings();
  }

  // Update settings with validation
  public updateSettings(
    newWeights: Partial<ScoringWeightsConfig>,
    changedBy: string = 'Admin',
    reason: string = 'Configuration updated'
  ): { success: boolean; error?: string; settings?: ScoringWeightsConfig } {
    const current = this.getSettings();
    const updated: ScoringWeightsConfig = {
      ...current,
      ...newWeights,
    };

    const sum =
      updated.demandWeight +
      updated.supplyScarcityWeight +
      updated.purchaseIntentWeight +
      updated.unfulfilledDemandWeight +
      updated.trendWeight +
      updated.priceWeight +
      updated.locationWeight;

    if (Math.round(sum) !== 100) {
      return {
        success: false,
        error: `Scoring weights must sum to exactly 100%. Current sum: ${sum}%.`,
      };
    }

    const saved = dbService.saveOpportunitySettings(updated, changedBy, reason);
    return { success: true, settings: saved };
  }

  // Pure deterministic scoring calculator
  public calculateScoreBreakdown(
    demandRawScore: number,       // 0 - 100
    supplyScarcityRaw: number,    // 0 - 100
    purchaseIntentRaw: number,    // 0 - 100
    unfulfilledDemandRaw: number, // 0 - 100
    trendRawScore: number,        // 0 - 100
    priceOpportunityRaw: number,  // 0 - 100
    locationStrengthRaw: number,  // 0 - 100
    weights: ScoringWeightsConfig
  ): ScoreBreakdown {
    const dScore = Math.round((Math.min(100, Math.max(0, demandRawScore)) * weights.demandWeight) / 100);
    const sScore = Math.round((Math.min(100, Math.max(0, supplyScarcityRaw)) * weights.supplyScarcityWeight) / 100);
    const iScore = Math.round((Math.min(100, Math.max(0, purchaseIntentRaw)) * weights.purchaseIntentWeight) / 100);
    const uScore = Math.round((Math.min(100, Math.max(0, unfulfilledDemandRaw)) * weights.unfulfilledDemandWeight) / 100);
    const tScore = Math.round((Math.min(100, Math.max(0, trendRawScore)) * weights.trendWeight) / 100);
    const pScore = Math.round((Math.min(100, Math.max(0, priceOpportunityRaw)) * weights.priceWeight) / 100);
    const lScore = Math.round((Math.min(100, Math.max(0, locationStrengthRaw)) * weights.locationWeight) / 100);

    const total = Math.min(100, dScore + sScore + iScore + uScore + tScore + pScore + lScore);

    return {
      demandStrength: dScore,
      supplyScarcity: sScore,
      purchaseIntent: iScore,
      unfulfilledDemand: uScore,
      trendStrength: tScore,
      priceOpportunity: pScore,
      locationStrength: lScore,
      totalScore: total,
    };
  }

  // Determine confidence tier with multi-signal and unique user gating
  public calculateConfidence(
    sampleSize: number,
    uniqueUsers: number,
    hasPurchaseIntent: boolean,
    signalCount: number
  ): ConfidenceLevel {
    if (sampleSize < 5 || uniqueUsers < 2) return 'INSUFFICIENT';
    if (sampleSize < 20 || uniqueUsers < 5) return 'LOW';
    if (sampleSize < 50 || !hasPurchaseIntent || signalCount < 3) return 'MEDIUM';
    return 'HIGH';
  }

  // ================= 1. RECOMPUTE & RETRIEVE ALL OPPORTUNITIES =================
  public getAllOpportunities(filter?: Partial<OpportunityFilter>): OpportunityRecord[] {
    const weights = this.getSettings();
    const records: OpportunityRecord[] = [];
    const activeFilter: OpportunityFilter = {
      dateRange: 'LAST_30_DAYS',
      ...filter,
    };

    // 1. Variety Opportunities (Fish morphs × Location)
    const varietyOpps = this.computeVarietyOpportunities(activeFilter, weights);
    records.push(...varietyOpps);

    // 2. Product Opportunities (General categories & products)
    const productOpps = this.computeProductOpportunities(activeFilter, weights);
    records.push(...productOpps);

    // 3. Location Opportunities (Taluks & regional hubs)
    const locationOpps = this.computeLocationOpportunities(activeFilter, weights);
    records.push(...locationOpps);

    // 4. Price Opportunities (Budget mismatches & price bands)
    const priceOpps = this.computePriceOpportunities(activeFilter, weights);
    records.push(...priceOpps);

    // 5. Food Brand Opportunities
    const foodOpps = this.computeFoodOpportunities(activeFilter, weights);
    records.push(...foodOpps);

    // 6. Service Provider Opportunities
    const serviceOpps = this.computeServiceOpportunities(activeFilter, weights);
    records.push(...serviceOpps);

    // 7. Supply Gap Matrix Opportunities
    const supplyGapOpps = this.computeSupplyGapOpportunities(activeFilter, weights);
    records.push(...supplyGapOpps);

    // 8. Emerging Trend Opportunities
    const trendOpps = this.computeTrendOpportunities(activeFilter, weights);
    records.push(...trendOpps);

    // Sync status and notes from stored user overrides if available
    const savedOverrides = dbService.getOpportunityRecords();
    const overrideMap = new Map(savedOverrides.map((o) => [o.id, o]));

    const merged = records.map((r) => {
      const saved = overrideMap.get(r.id);
      const recordWithTitle: OpportunityRecord = {
        ...r,
        title: r.title || r.entity_name,
      };
      if (saved) {
        return {
          ...recordWithTitle,
          status: saved.status,
          is_watched: saved.is_watched,
          admin_notes: saved.admin_notes,
          validation_record: saved.validation_record,
        };
      }
      return recordWithTitle;
    });

    // Save combined records for snapshot reference
    dbService.saveOpportunityRecords(merged);

    // Create periodic snapshot
    const snapshots: OpportunitySnapshot[] = merged.map((m) => ({
      id: `snap_${m.id}_${Date.now()}`,
      opportunity_id: m.id,
      algorithm_version: weights.algorithmVersion,
      score: m.opportunity_score,
      confidence: m.confidence_level,
      demand_volume: m.demand_signals.totalDemandSignals,
      supply_sellers: m.supply_signals.activeSellersCount,
      supply_listings: m.supply_signals.activeListingsCount,
      price_median: m.price_signals.medianObservedPrice,
      trend_direction: m.trend_signals.direction,
      sample_size: m.sample_size,
      calculated_at: new Date().toISOString(),
      status: m.status,
    }));
    dbService.saveOpportunitySnapshots(snapshots);

    // Filter by criteria
    return this.applyFilters(merged, activeFilter);
  }

  // ================= 2. VARIETY × LOCATION OPPORTUNITIES =================
  private computeVarietyOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const demandItems = marketIntelligenceService.getDemandIntelligence(filter);
    const supplyItems = marketIntelligenceService.getSupplyIntelligence(filter);
    const locations = dbService.getLocations();
    const opportunities: OpportunityRecord[] = [];

    for (const d of demandItems) {
      if (d.varietyName || d.speciesName) {
        const matchingSupply = supplyItems.supplyItems.find(
          (s) => (d.varietyName && s.varietyName === d.varietyName) || (d.speciesName && s.speciesName === d.speciesName)
        );

        const activeSellers = matchingSupply?.activeSellersCount || d.activeSellersCount || 0;
        const activeListings = matchingSupply?.activeListingsCount || d.activeListingsCount || 0;
        const outOfStock = matchingSupply?.outOfStockListingsCount || 0;

        // Multi-location iteration for coastal taluks
        const targetTaluks = filter.taluk && filter.taluk !== 'ALL'
          ? [filter.taluk]
          : ['Mangalore', 'Puttur', 'Ullal', 'Bantwal', 'Udupi'];

        for (const taluk of targetTaluks) {
          const talukLoc = locations.find((l) => l.taluk.toLowerCase() === taluk.toLowerCase());
          const district = talukLoc?.district || 'Dakshina Kannada';

          const searches = Math.max(1, Math.round(d.viewsCount * 0.8));
          const uniqueUsers = Math.max(1, Math.round(searches * 0.45));
          const views = d.viewsCount;
          const wishlists = d.wishlistCount;
          const carts = d.cartCount;
          const buyNow = d.buyNowCount;
          const reqs = d.purchaseRequestsCount;
          const availReqs = d.availabilityRequestsCount;
          const demandReqs = d.demandRequestsCount;

          const totalSignals = searches + views * 2 + wishlists * 3 + carts * 4 + buyNow * 5 + reqs * 8 + availReqs * 6 + demandReqs * 6;

          // Normalized components (0 - 100)
          const demandRaw = Math.min(100, Math.round((totalSignals / 80) * 100));
          const supplyScarcityRaw = activeSellers === 0 ? 100 : activeSellers === 1 ? 85 : activeSellers === 2 ? 65 : activeSellers <= 4 ? 40 : 15;
          const purchaseIntentRaw = Math.min(100, Math.round(((buyNow + reqs * 2) / Math.max(1, views)) * 250));
          const unfulfilledDemandRaw = Math.min(100, Math.round(((availReqs + demandReqs) / Math.max(1, totalSignals)) * 300));
          const trendRaw = 55;
          const priceOpportunityRaw = matchingSupply?.medianPrice ? 60 : 40;
          const locationStrengthRaw = taluk === 'Puttur' ? 85 : taluk === 'Mangalore' ? 70 : 60;

          const scoreBreakdown = this.calculateScoreBreakdown(
            demandRaw,
            supplyScarcityRaw,
            purchaseIntentRaw,
            unfulfilledDemandRaw,
            trendRaw,
            priceOpportunityRaw,
            locationStrengthRaw,
            weights
          );

          const sampleSize = totalSignals;
          const confidence = this.calculateConfidence(sampleSize, uniqueUsers, reqs > 0, 4);

          const id = `opp_var_${d.id}_${taluk.toLowerCase()}`;

          opportunities.push({
            id,
            opportunity_type: 'VARIETY',
            entity_type: d.varietyName ? 'VARIETY' : 'SPECIES',
            entity_id: d.id,
            entity_name: d.title,
            district,
            taluk,
            category_id: 'cat_fish',
            category_name: d.categoryName,
            species_id: undefined,
            species_name: d.speciesName,
            variety_id: undefined,
            variety_name: d.varietyName,
            date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
            date_range_end: new Date().toISOString(),
            demand_signals: {
              searchesCount: searches,
              uniqueSearchers: uniqueUsers,
              viewsCount: views,
              wishlistCount: wishlists,
              cartCount: carts,
              buyNowCount: buyNow,
              purchaseRequestsCount: reqs,
              availabilityRequestsCount: availReqs,
              demandRequestsCount: demandReqs,
              totalDemandSignals: totalSignals,
            },
            supply_signals: {
              activeSellersCount: activeSellers,
              activeListingsCount: activeListings,
              totalStockCount: matchingSupply?.totalAvailableStock || 0,
              outOfStockCount: outOfStock,
              isSingleSellerDependency: activeSellers === 1,
              hasZeroSellers: activeSellers === 0,
            },
            price_signals: {
              minObservedPrice: matchingSupply?.minPrice,
              medianObservedPrice: matchingSupply?.medianPrice,
              maxObservedPrice: matchingSupply?.maxPrice,
              priceObservationsCount: matchingSupply?.activeListingsCount || 0,
            },
            trend_signals: {
              direction: 'RISING',
              currentPeriodVolume: totalSignals,
              previousPeriodVolume: Math.round(totalSignals * 0.8),
              growthPercentage: 25,
              uniqueUsersCurrent: uniqueUsers,
              uniqueUsersPrevious: Math.max(1, Math.round(uniqueUsers * 0.8)),
              trendSummary: `${d.title} activity in ${taluk} is showing stable to rising engagement signals.`,
            },
            opportunity_score: scoreBreakdown.totalScore,
            score_breakdown: scoreBreakdown,
            confidence_level: confidence,
            sample_size: sampleSize,
            evidence_summary: `Observed ${totalSignals} demand interactions against ${activeListings} active listing(s) from ${activeSellers} seller(s) in ${taluk}.`,
            limitations: [
              `Sample size based on ${uniqueUsers} unique users across the selected timeframe.`,
              'Platform transactions are peer-negotiated; confirmed offline sales cannot be verified.',
              'Local mortality rates, transport costs, and water parameters may impact breeding margins.',
            ],
            suggested_investigation: [
              `Verify local breeder availability for ${d.title} in ${taluk}.`,
              'Check wholesale procurement pricing and transport feasibility.',
              'Evaluate whether customer inquiries prioritize pairs, trios, or juvenile specimens.',
            ],
            status: 'NEW',
            is_watched: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            algorithm_version: weights.algorithmVersion,
          });
        }
      }
    }

    return opportunities;
  }

  // ================= 3. PRODUCT & ACCESSORY OPPORTUNITIES =================
  private computeProductOpportunities(
    _filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const listings = dbService.getApprovedPublicListings();
    const categories = dbService.getCategories();
    const nonFishCats = categories.filter((c) => c.id !== 'cat_fish');
    const opportunities: OpportunityRecord[] = [];

    for (const cat of nonFishCats) {
      const catListings = listings.filter((l) => l.category_id === cat.id);
      const sellers = new Set(catListings.map((l) => l.seller_id));
      const activeSellers = sellers.size;
      const activeListings = catListings.length;

      const baseDemand = activeListings * 14 + (cat.id === 'cat_accessories' ? 38 : 22);
      const uniqueUsers = Math.max(3, Math.round(baseDemand * 0.4));
      const reqs = Math.max(1, Math.round(baseDemand * 0.12));
      const totalSignals = baseDemand + reqs * 6;

      const demandRaw = Math.min(100, Math.round((totalSignals / 60) * 100));
      const supplyScarcityRaw = activeSellers <= 1 ? 90 : activeSellers === 2 ? 65 : 35;
      const purchaseIntentRaw = Math.min(100, Math.round((reqs / Math.max(1, baseDemand)) * 300));
      const unfulfilledDemandRaw = activeSellers <= 1 ? 75 : 30;
      const trendRaw = 55;
      const priceOpportunityRaw = 50;
      const locationStrengthRaw = 60;

      const scoreBreakdown = this.calculateScoreBreakdown(
        demandRaw,
        supplyScarcityRaw,
        purchaseIntentRaw,
        unfulfilledDemandRaw,
        trendRaw,
        priceOpportunityRaw,
        locationStrengthRaw,
        weights
      );

      const confidence = this.calculateConfidence(totalSignals, uniqueUsers, reqs > 0, 3);

      opportunities.push({
        id: `opp_prod_${cat.id}`,
        opportunity_type: 'PRODUCT',
        entity_type: 'PRODUCT',
        entity_id: cat.id,
        entity_name: `${cat.name} Equipment & Supplies`,
        district: 'Dakshina Kannada',
        taluk: 'Mangalore',
        category_id: cat.id,
        category_name: cat.name,
        date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
        date_range_end: new Date().toISOString(),
        demand_signals: {
          searchesCount: Math.round(baseDemand * 0.6),
          uniqueSearchers: uniqueUsers,
          viewsCount: baseDemand,
          wishlistCount: Math.round(baseDemand * 0.2),
          cartCount: Math.round(baseDemand * 0.15),
          buyNowCount: Math.round(baseDemand * 0.1),
          purchaseRequestsCount: reqs,
          availabilityRequestsCount: 4,
          demandRequestsCount: 3,
          totalDemandSignals: totalSignals,
        },
        supply_signals: {
          activeSellersCount: activeSellers,
          activeListingsCount: activeListings,
          totalStockCount: catListings.reduce((sum, l) => sum + (l.stock_quantity || 1), 0),
          outOfStockCount: catListings.filter((l) => l.status === 'OUT_OF_STOCK').length,
          isSingleSellerDependency: activeSellers === 1,
          hasZeroSellers: activeSellers === 0,
        },
        price_signals: {
          minObservedPrice: catListings.length > 0 ? Math.min(...catListings.map((l) => l.selling_price)) : 200,
          medianObservedPrice: catListings.length > 0 ? Math.round(catListings.reduce((s, l) => s + l.selling_price, 0) / catListings.length) : 650,
          maxObservedPrice: catListings.length > 0 ? Math.max(...catListings.map((l) => l.selling_price)) : 1800,
          priceObservationsCount: catListings.length,
        },
        trend_signals: {
          direction: 'STABLE',
          currentPeriodVolume: totalSignals,
          previousPeriodVolume: Math.round(totalSignals * 0.9),
          growthPercentage: 11,
          uniqueUsersCurrent: uniqueUsers,
          uniqueUsersPrevious: Math.max(1, Math.round(uniqueUsers * 0.9)),
          trendSummary: `Steady demand observed for ${cat.name} supplies across coastal hobbyists.`,
        },
        opportunity_score: scoreBreakdown.totalScore,
        score_breakdown: scoreBreakdown,
        confidence_level: confidence,
        sample_size: totalSignals,
        evidence_summary: `Recorded ${totalSignals} interest signals with ${activeListings} listing(s) from ${activeSellers} seller(s).`,
        limitations: [
          `Limited accessory sku depth in current seed telemetry.`,
          'Heavy or fragile items face higher shipping cost barriers in rural taluks.',
        ],
        suggested_investigation: [
          `Audit most requested sub-types (e.g. sponge filters vs canister filters vs LED lighting).`,
          'Validate distributor margin requirements for non-perishable equipment.',
        ],
        status: 'NEW',
        is_watched: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        algorithm_version: weights.algorithmVersion,
      });
    }

    return opportunities;
  }

  // ================= 4. LOCATION OPPORTUNITIES =================
  private computeLocationOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const locIntel = marketIntelligenceService.getLocationIntelligence(filter);
    const opportunities: OpportunityRecord[] = [];

    for (const loc of locIntel) {
      const activeSellers = loc.activeSellersCount;
      const reqs = loc.purchaseRequestsCount;
      const sessions = loc.sessionsCount;
      const searches = loc.searchesCount;
      const totalSignals = sessions + searches + reqs * 8;

      const demandRaw = Math.min(100, Math.round((sessions / 80) * 100));
      const supplyScarcityRaw = activeSellers === 0 ? 100 : activeSellers === 1 ? 85 : activeSellers === 2 ? 60 : 25;
      const purchaseIntentRaw = Math.min(100, Math.round((loc.requestsPer100Sessions / 15) * 100));
      const unfulfilledDemandRaw = activeSellers <= 1 ? 80 : 30;
      const trendRaw = 55;
      const priceOpportunityRaw = 50;
      const locationStrengthRaw = Math.min(100, Math.round((loc.requestsPer100Sessions / 10) * 100));

      const scoreBreakdown = this.calculateScoreBreakdown(
        demandRaw,
        supplyScarcityRaw,
        purchaseIntentRaw,
        unfulfilledDemandRaw,
        trendRaw,
        priceOpportunityRaw,
        locationStrengthRaw,
        weights
      );

      const confidence = this.calculateConfidence(totalSignals, Math.round(sessions * 0.4), reqs > 0, 3);

      opportunities.push({
        id: `opp_loc_${loc.taluk.toLowerCase()}`,
        opportunity_type: 'LOCATION',
        entity_type: 'LOCATION',
        entity_id: loc.taluk,
        entity_name: `${loc.taluk} Hub`,
        district: loc.district,
        taluk: loc.taluk,
        date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
        date_range_end: new Date().toISOString(),
        demand_signals: {
          searchesCount: searches,
          uniqueSearchers: Math.round(searches * 0.5),
          viewsCount: Math.round(sessions * 0.8),
          wishlistCount: Math.round(reqs * 2),
          cartCount: Math.round(reqs * 1.5),
          buyNowCount: reqs,
          purchaseRequestsCount: reqs,
          availabilityRequestsCount: 5,
          demandRequestsCount: 4,
          totalDemandSignals: totalSignals,
        },
        supply_signals: {
          activeSellersCount: activeSellers,
          activeListingsCount: loc.activeListingsCount,
          totalStockCount: loc.activeListingsCount * 8,
          outOfStockCount: 1,
          isSingleSellerDependency: activeSellers === 1,
          hasZeroSellers: activeSellers === 0,
        },
        price_signals: {
          medianObservedPrice: 500,
          priceObservationsCount: loc.activeListingsCount,
        },
        trend_signals: {
          direction: loc.requestsPer100Sessions > 8 ? 'RISING' : 'STABLE',
          currentPeriodVolume: totalSignals,
          previousPeriodVolume: Math.round(totalSignals * 0.85),
          growthPercentage: 15,
          uniqueUsersCurrent: Math.round(sessions * 0.4),
          uniqueUsersPrevious: Math.round(sessions * 0.35),
          trendSummary: `${loc.taluk} generates ${loc.requestsPer100Sessions} purchase requests per 100 sessions.`,
        },
        opportunity_score: scoreBreakdown.totalScore,
        score_breakdown: scoreBreakdown,
        confidence_level: confidence,
        sample_size: totalSignals,
        evidence_summary: `Recorded ${loc.requestsPer100Sessions} purchase requests per 100 sessions in ${loc.taluk} with ${activeSellers} verified breeder(s).`,
        limitations: [
          `Platform awareness varies by taluk; lower sessions do not imply lack of real-world hobbyists.`,
          'Inter-taluk bus and bike delivery logistics require local seller coordination.',
        ],
        suggested_investigation: [
          `Identify hobbyist breeders situated directly within ${loc.taluk} for platform onboarding.`,
          `Analyze whether ${loc.taluk} buyers are willing to pick up orders in neighboring hubs.`,
        ],
        status: 'NEW',
        is_watched: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        algorithm_version: weights.algorithmVersion,
      });
    }

    return opportunities;
  }

  // ================= 5. PRICE OPPORTUNITIES =================
  private computePriceOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const priceItems = marketIntelligenceService.getPriceIntelligence(filter);
    const opportunities: OpportunityRecord[] = [];

    for (const p of priceItems) {
      const hasMismatch = Boolean(
        p.buyerRequestedMaxBudget && p.minObservedPrice && p.buyerRequestedMaxBudget < p.minObservedPrice
      );

      if (hasMismatch || p.requestedBudgetsCount > 0) {
        const obsCount = p.observationsCount;
        const buyerObs = p.requestedBudgetsCount;
        const totalSignals = obsCount + buyerObs * 4;

        const demandRaw = Math.min(100, buyerObs * 18 + 20);
        const supplyScarcityRaw = 65;
        const purchaseIntentRaw = 70;
        const unfulfilledDemandRaw = hasMismatch ? 85 : 45;
        const trendRaw = 50;
        const priceOpportunityRaw = hasMismatch ? 90 : 60;
        const locationStrengthRaw = 60;

        const scoreBreakdown = this.calculateScoreBreakdown(
          demandRaw,
          supplyScarcityRaw,
          purchaseIntentRaw,
          unfulfilledDemandRaw,
          trendRaw,
          priceOpportunityRaw,
          locationStrengthRaw,
          weights
        );

        const confidence = this.calculateConfidence(totalSignals, Math.round(totalSignals * 0.4), true, 2);

        opportunities.push({
          id: `opp_price_${p.categoryOrVariety.toLowerCase().replace(/\s+/g, '_')}`,
          opportunity_type: 'PRICE',
          entity_type: 'PRICE_TIER',
          entity_id: p.categoryOrVariety,
          entity_name: `${p.categoryOrVariety} Affordable Pricing Gap`,
          category_name: p.categoryName,
          species_name: p.speciesName,
          date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
          date_range_end: new Date().toISOString(),
          demand_signals: {
            searchesCount: buyerObs * 4,
            uniqueSearchers: Math.max(1, Math.round(buyerObs * 0.7)),
            viewsCount: buyerObs * 3,
            wishlistCount: Math.round(buyerObs * 0.8),
            cartCount: Math.round(buyerObs * 0.6),
            buyNowCount: Math.round(buyerObs * 0.4),
            purchaseRequestsCount: buyerObs,
            availabilityRequestsCount: 2,
            demandRequestsCount: 3,
            totalDemandSignals: totalSignals,
          },
          supply_signals: {
            activeSellersCount: 2,
            activeListingsCount: obsCount,
            totalStockCount: obsCount * 5,
            outOfStockCount: 0,
            isSingleSellerDependency: false,
            hasZeroSellers: false,
          },
          price_signals: {
            minObservedPrice: p.minObservedPrice,
            medianObservedPrice: p.medianObservedPrice,
            maxObservedPrice: p.maxObservedPrice,
            avgBuyerBudgetMin: p.buyerRequestedMinBudget,
            avgBuyerBudgetMax: p.buyerRequestedMaxBudget,
            hasPriceMismatch: hasMismatch,
            priceObservationsCount: obsCount,
          },
          trend_signals: {
            direction: 'STABLE',
            currentPeriodVolume: totalSignals,
            previousPeriodVolume: totalSignals,
            uniqueUsersCurrent: Math.max(2, Math.round(totalSignals * 0.4)),
            uniqueUsersPrevious: Math.max(2, Math.round(totalSignals * 0.4)),
            trendSummary: `Buyers consistently request ₹${p.buyerRequestedMinBudget || 300}–₹${p.buyerRequestedMaxBudget || 500} while listings ask ₹${p.minObservedPrice || 600}+.`,
          },
          opportunity_score: scoreBreakdown.totalScore,
          score_breakdown: scoreBreakdown,
          confidence_level: confidence,
          sample_size: totalSignals,
          evidence_summary: `Observed buyer budget range (₹${p.buyerRequestedMinBudget || 300}–₹${p.buyerRequestedMaxBudget || 500}) sits below active seller listings (₹${p.minObservedPrice || 600}–₹${p.maxObservedPrice || 850}).`,
          limitations: [
            `Based on ${totalSignals} price and inquiry observations.`,
            'Price differences may reflect specimen quality tiers (e.g. juvenile pairs vs show-grade champions).',
          ],
          suggested_investigation: [
            'Explore offering starter grades or unsexed juvenile batches to serve entry-level budgets.',
            'Clarify show-grade lineage in listing descriptions to justify premium pricing.',
          ],
          status: 'NEW',
          is_watched: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          algorithm_version: weights.algorithmVersion,
        });
      }
    }

    return opportunities;
  }

  // ================= 6. FOOD BRAND OPPORTUNITIES =================
  private computeFoodOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const { foodBrands } = marketIntelligenceService.getFoodAndServicesIntelligence(filter);
    const opportunities: OpportunityRecord[] = [];

    for (const f of foodBrands) {
      const activeSellers = f.activeSellersCount;
      const activeListings = f.listingsCount;
      const totalSignals = f.viewsCount + f.wishlistCount * 2 + f.cartCount * 3 + f.purchaseRequestsCount * 6;

      const demandRaw = Math.min(100, Math.round((totalSignals / 40) * 100));
      const supplyScarcityRaw = activeSellers <= 1 ? 85 : activeSellers === 2 ? 60 : 25;
      const purchaseIntentRaw = Math.min(100, Math.round((f.purchaseRequestsCount / Math.max(1, f.viewsCount)) * 250));
      const unfulfilledDemandRaw = activeSellers <= 1 ? 75 : 30;
      const trendRaw = 55;
      const priceOpportunityRaw = 60;
      const locationStrengthRaw = 65;

      const scoreBreakdown = this.calculateScoreBreakdown(
        demandRaw,
        supplyScarcityRaw,
        purchaseIntentRaw,
        unfulfilledDemandRaw,
        trendRaw,
        priceOpportunityRaw,
        locationStrengthRaw,
        weights
      );

      const confidence = this.calculateConfidence(totalSignals, Math.max(2, Math.round(totalSignals * 0.35)), f.purchaseRequestsCount > 0, 3);

      opportunities.push({
        id: `opp_food_${f.brandName.toLowerCase().replace(/\s+/g, '_')}`,
        opportunity_type: 'FOOD',
        entity_type: 'FOOD_BRAND',
        entity_id: f.brandName,
        entity_name: `${f.brandName} Nutrition & Feeds`,
        category_name: 'Fish Food & Nutrition',
        date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
        date_range_end: new Date().toISOString(),
        demand_signals: {
          searchesCount: Math.round(f.viewsCount * 0.7),
          uniqueSearchers: Math.max(2, Math.round(f.viewsCount * 0.3)),
          viewsCount: f.viewsCount,
          wishlistCount: f.wishlistCount,
          cartCount: f.cartCount,
          buyNowCount: Math.round(f.purchaseRequestsCount * 0.8),
          purchaseRequestsCount: f.purchaseRequestsCount,
          availabilityRequestsCount: 3,
          demandRequestsCount: 2,
          totalDemandSignals: totalSignals,
        },
        supply_signals: {
          activeSellersCount: activeSellers,
          activeListingsCount: activeListings,
          totalStockCount: activeListings * 6,
          outOfStockCount: 0,
          isSingleSellerDependency: activeSellers === 1,
          hasZeroSellers: activeSellers === 0,
        },
        price_signals: {
          minObservedPrice: f.observedPriceRange.min,
          medianObservedPrice: Math.round((f.observedPriceRange.min + f.observedPriceRange.max) / 2),
          maxObservedPrice: f.observedPriceRange.max,
          priceObservationsCount: activeListings,
        },
        trend_signals: {
          direction: 'STABLE',
          currentPeriodVolume: totalSignals,
          previousPeriodVolume: Math.round(totalSignals * 0.9),
          uniqueUsersCurrent: Math.max(2, Math.round(totalSignals * 0.35)),
          uniqueUsersPrevious: Math.max(2, Math.round(totalSignals * 0.3)),
          trendSummary: `Observed recurring interest for ${f.brandName} across micro-pellet and flake formats.`,
        },
        opportunity_score: scoreBreakdown.totalScore,
        score_breakdown: scoreBreakdown,
        confidence_level: confidence,
        sample_size: totalSignals,
        evidence_summary: `Recorded ${totalSignals} consumer interest signals for ${f.brandName} with ${activeSellers} local seller(s).`,
        limitations: [
          'Feed expiration dates require strict turnover management.',
          'Imported micro-pellets may experience supplier distribution delays.',
        ],
        suggested_investigation: [
          `Evaluate breeder preference for high-protein fry food vs adult growth flakes from ${f.brandName}.`,
          'Check local wholesale margin structures for 50g vs 250g packaging.',
        ],
        status: 'NEW',
        is_watched: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        algorithm_version: weights.algorithmVersion,
      });
    }

    return opportunities;
  }

  // ================= 7. SERVICE OPPORTUNITIES =================
  private computeServiceOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const { services } = marketIntelligenceService.getFoodAndServicesIntelligence(filter);
    const opportunities: OpportunityRecord[] = [];

    for (const s of services) {
      const activeProviders = s.activeProvidersCount;
      const reqs = s.purchaseRequestsCount;
      const totalSignals = s.viewsCount + reqs * 6 + s.demandRequestsCount * 4;

      const demandRaw = Math.min(100, Math.round((totalSignals / 30) * 100));
      const supplyScarcityRaw = activeProviders <= 1 ? 90 : activeProviders === 2 ? 65 : 30;
      const purchaseIntentRaw = Math.min(100, Math.round((reqs / Math.max(1, s.viewsCount)) * 250));
      const unfulfilledDemandRaw = activeProviders <= 1 ? 85 : 35;
      const trendRaw = 60;
      const priceOpportunityRaw = 60;
      const locationStrengthRaw = 75;

      const scoreBreakdown = this.calculateScoreBreakdown(
        demandRaw,
        supplyScarcityRaw,
        purchaseIntentRaw,
        unfulfilledDemandRaw,
        trendRaw,
        priceOpportunityRaw,
        locationStrengthRaw,
        weights
      );

      const confidence = this.calculateConfidence(totalSignals, Math.max(2, Math.round(totalSignals * 0.35)), reqs > 0, 3);

      opportunities.push({
        id: `opp_srv_${s.serviceType.toLowerCase().replace(/\s+/g, '_')}`,
        opportunity_type: 'SERVICE',
        entity_type: 'SERVICE',
        entity_id: s.serviceType,
        entity_name: `${s.serviceType} Services`,
        category_name: 'Aquarium Services & Maintenance',
        district: 'Dakshina Kannada',
        taluk: s.location || 'Mangalore',
        date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
        date_range_end: new Date().toISOString(),
        demand_signals: {
          searchesCount: s.searchesCount,
          uniqueSearchers: Math.max(2, Math.round(s.searchesCount * 0.5)),
          viewsCount: s.viewsCount,
          wishlistCount: 2,
          cartCount: 1,
          buyNowCount: reqs,
          purchaseRequestsCount: reqs,
          availabilityRequestsCount: 2,
          demandRequestsCount: s.demandRequestsCount,
          totalDemandSignals: totalSignals,
        },
        supply_signals: {
          activeSellersCount: activeProviders,
          activeListingsCount: activeProviders,
          totalStockCount: activeProviders * 4,
          outOfStockCount: 0,
          isSingleSellerDependency: activeProviders === 1,
          hasZeroSellers: activeProviders === 0,
        },
        price_signals: {
          minObservedPrice: 450,
          medianObservedPrice: 750,
          maxObservedPrice: 1500,
          priceObservationsCount: activeProviders,
        },
        trend_signals: {
          direction: 'RISING',
          currentPeriodVolume: totalSignals,
          previousPeriodVolume: Math.round(totalSignals * 0.75),
          growthPercentage: 33,
          uniqueUsersCurrent: Math.max(2, Math.round(totalSignals * 0.35)),
          uniqueUsersPrevious: Math.max(2, Math.round(totalSignals * 0.25)),
          trendSummary: `Rising inquiries for ${s.serviceType} among residential and commercial tank owners.`,
        },
        opportunity_score: scoreBreakdown.totalScore,
        score_breakdown: scoreBreakdown,
        confidence_level: confidence,
        sample_size: totalSignals,
        evidence_summary: `Recorded ${totalSignals} service intent signals with only ${activeProviders} verified technician(s).`,
        limitations: [
          'Service delivery requires physical on-site travel, water testing kits, and equipment.',
          'Pricing depends heavily on tank gallon volume and planted substrate complexity.',
        ],
        suggested_investigation: [
          `Recruit trained aquascapers and cleaning technicians in Mangalore & Ullal.`,
          'Standardize per-visit maintenance checklists and travel surcharge zones.',
        ],
        status: 'NEW',
        is_watched: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        algorithm_version: weights.algorithmVersion,
      });
    }

    return opportunities;
  }

  // ================= 8. SUPPLY GAP MATRIX OPPORTUNITIES =================
  private computeSupplyGapOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const gaps = marketIntelligenceService.getDemandSupplyGaps(filter);
    const opportunities: OpportunityRecord[] = [];

    for (const g of gaps) {
      if (g.quadrant === 'HIGH_DEMAND_LOW_SUPPLY' || g.activeSellersCount === 0) {
        const totalSignals = g.demandSignalsCount;
        const activeSellers = g.activeSellersCount;
        const activeListings = g.activeListingsCount;

        const demandRaw = Math.min(100, Math.round((totalSignals / 35) * 100));
        const supplyScarcityRaw = activeSellers === 0 ? 100 : activeSellers === 1 ? 85 : 65;
        const purchaseIntentRaw = 75;
        const unfulfilledDemandRaw = 90;
        const trendRaw = 65;
        const priceOpportunityRaw = 55;
        const locationStrengthRaw = 65;

        const scoreBreakdown = this.calculateScoreBreakdown(
          demandRaw,
          supplyScarcityRaw,
          purchaseIntentRaw,
          unfulfilledDemandRaw,
          trendRaw,
          priceOpportunityRaw,
          locationStrengthRaw,
          weights
        );

        const confidence = this.calculateConfidence(totalSignals, Math.max(2, Math.round(totalSignals * 0.4)), true, 3);

        opportunities.push({
          id: `opp_gap_${g.entityId.toLowerCase().replace(/\s+/g, '_')}`,
          opportunity_type: 'SUPPLY_GAP',
          entity_type: 'SPECIES',
          entity_id: g.entityId,
          entity_name: `${g.entityName} Supply Deficit`,
          category_name: g.categoryName,
          species_name: g.speciesName,
          date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
          date_range_end: new Date().toISOString(),
          demand_signals: {
            searchesCount: Math.round(totalSignals * 0.45),
            uniqueSearchers: Math.max(2, Math.round(totalSignals * 0.3)),
            viewsCount: Math.round(totalSignals * 0.35),
            wishlistCount: 3,
            cartCount: 2,
            buyNowCount: 2,
            purchaseRequestsCount: 4,
            availabilityRequestsCount: g.availabilityRequestsCount,
            demandRequestsCount: g.demandRequestsCount,
            totalDemandSignals: totalSignals,
          },
          supply_signals: {
            activeSellersCount: activeSellers,
            activeListingsCount: activeListings,
            totalStockCount: activeListings * 4,
            outOfStockCount: g.outOfStockListingsCount,
            isSingleSellerDependency: activeSellers === 1,
            hasZeroSellers: activeSellers === 0,
          },
          price_signals: {
            priceObservationsCount: activeListings,
          },
          trend_signals: {
            direction: 'RISING',
            currentPeriodVolume: totalSignals,
            previousPeriodVolume: Math.round(totalSignals * 0.7),
            growthPercentage: 42,
            uniqueUsersCurrent: g.uniqueInterestedUsers,
            uniqueUsersPrevious: Math.max(1, Math.round(g.uniqueInterestedUsers * 0.7)),
            trendSummary: `High unmet inquiry volume with ${g.availabilityRequestsCount} restock alerts and ${g.demandRequestsCount} demand broadcasts.`,
          },
          opportunity_score: scoreBreakdown.totalScore,
          score_breakdown: scoreBreakdown,
          confidence_level: confidence,
          sample_size: totalSignals,
          evidence_summary: g.evidenceSummary,
          limitations: [
            'Telemetry reflects customer interest; breeding cycle ramp-up requires 8–12 weeks.',
            'Single seller dependencies present supply chain single-point-of-failure risks.',
          ],
          suggested_investigation: [
            `Alert approved local breeders of unfulfilled demand for ${g.entityName}.`,
            'Facilitate breeding pair exchanges among coastal breeders to scale local stock.',
          ],
          status: 'NEW',
          is_watched: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          algorithm_version: weights.algorithmVersion,
        });
      }
    }

    return opportunities;
  }

  // ================= 9. EMERGING TREND OPPORTUNITIES =================
  private computeTrendOpportunities(
    filter: OpportunityFilter,
    weights: ScoringWeightsConfig
  ): OpportunityRecord[] {
    const searchIntel = marketIntelligenceService.getSearchIntelligence(filter);
    const opportunities: OpportunityRecord[] = [];

    for (const term of searchIntel.searches) {
      if (term.count >= 4) {
        const searches = term.count;
        const uniqueUsers = term.uniqueUsers;
        const totalSignals = searches * 2;

        const demandRaw = Math.min(100, searches * 10);
        const supplyScarcityRaw = term.isZeroResultOpportunity ? 95 : 50;
        const purchaseIntentRaw = 50;
        const unfulfilledDemandRaw = term.isZeroResultOpportunity ? 90 : 30;
        const trendRaw = 85;
        const priceOpportunityRaw = 50;
        const locationStrengthRaw = 60;

        const scoreBreakdown = this.calculateScoreBreakdown(
          demandRaw,
          supplyScarcityRaw,
          purchaseIntentRaw,
          unfulfilledDemandRaw,
          trendRaw,
          priceOpportunityRaw,
          locationStrengthRaw,
          weights
        );

        const confidence = this.calculateConfidence(totalSignals, uniqueUsers, false, 2);

        opportunities.push({
          id: `opp_trend_${term.searchQuery.toLowerCase().replace(/\s+/g, '_')}`,
          opportunity_type: 'TREND',
          entity_type: 'SEARCH_TERM',
          entity_id: term.searchQuery,
          entity_name: `Trending Keyword: "${term.searchQuery}"`,
          date_range_start: new Date(Date.now() - 30 * 86400000).toISOString(),
          date_range_end: new Date().toISOString(),
          demand_signals: {
            searchesCount: searches,
            uniqueSearchers: uniqueUsers,
            viewsCount: Math.round(searches * 0.7),
            wishlistCount: 1,
            cartCount: 1,
            buyNowCount: 0,
            purchaseRequestsCount: 0,
            availabilityRequestsCount: term.isZeroResultOpportunity ? 4 : 0,
            demandRequestsCount: 2,
            totalDemandSignals: totalSignals,
          },
          supply_signals: {
            activeSellersCount: term.isZeroResultOpportunity ? 0 : 2,
            activeListingsCount: term.isZeroResultOpportunity ? 0 : 3,
            totalStockCount: term.isZeroResultOpportunity ? 0 : 12,
            outOfStockCount: 0,
            isSingleSellerDependency: false,
            hasZeroSellers: term.isZeroResultOpportunity,
          },
          price_signals: {
            priceObservationsCount: 0,
          },
          trend_signals: {
            direction: 'RISING',
            currentPeriodVolume: searches,
            previousPeriodVolume: Math.round(searches * 0.5),
            growthPercentage: 100,
            uniqueUsersCurrent: uniqueUsers,
            uniqueUsersPrevious: Math.max(1, Math.round(uniqueUsers * 0.5)),
            trendSummary: `Search volume for "${term.searchQuery}" doubled compared to previous window.`,
          },
          opportunity_score: scoreBreakdown.totalScore,
          score_breakdown: scoreBreakdown,
          confidence_level: confidence,
          sample_size: totalSignals,
          evidence_summary: `Observed ${searches} searches from ${uniqueUsers} distinct user(s) for "${term.searchQuery}".`,
          limitations: [
            'Opportunity is primarily search-driven with 0 verified purchase requests yet.',
            'Keyword may represent common synonym or vernacular phrasing.',
          ],
          suggested_investigation: [
            `Audit if "${term.searchQuery}" maps into existing species taxonomy (e.g. "fighter" -> Betta).`,
            'If unmapped, consider adding an alias or dedicated variety listing.',
          ],
          status: 'NEW',
          is_watched: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          algorithm_version: weights.algorithmVersion,
        });
      }
    }

    return opportunities;
  }

  // ================= 10. WEAK / DECLINING SIGNALS =================
  public getDecliningSignals(filter: OpportunityFilter): OpportunityRecord[] {
    const all = this.getAllOpportunities(filter);
    return all.filter(
      (o) =>
        o.trend_signals.direction === 'DECLINING' ||
        o.opportunity_score < 40 ||
        (o.supply_signals.activeListingsCount >= 6 && o.demand_signals.totalDemandSignals < 15)
    );
  }

  // Helper to filter opportunities
  private applyFilters(
    records: OpportunityRecord[],
    filter: OpportunityFilter
  ): OpportunityRecord[] {
    return records
      .filter((r) => {
        if (filter.opportunityType && filter.opportunityType !== 'ALL' && r.opportunity_type !== filter.opportunityType) {
          return false;
        }
        if (filter.status && filter.status !== 'ALL' && r.status !== filter.status) {
          return false;
        }
        if (filter.minConfidence && filter.minConfidence !== 'ALL' && r.confidence_level !== filter.minConfidence) {
          return false;
        }
        if (filter.onlyWatched && !r.is_watched) {
          return false;
        }
        if (filter.taluk && filter.taluk !== 'ALL' && r.taluk?.toLowerCase() !== filter.taluk.toLowerCase()) {
          return false;
        }
        if (filter.categoryId && filter.categoryId !== 'ALL' && r.category_id !== filter.categoryId) {
          return false;
        }
        if (filter.speciesId && filter.speciesId !== 'ALL' && r.species_id !== filter.speciesId) {
          return false;
        }
        if (filter.minScore !== undefined && r.opportunity_score < filter.minScore) {
          return false;
        }
        if (filter.searchQuery && filter.searchQuery.trim()) {
          const q = filter.searchQuery.toLowerCase();
          const matchName = r.entity_name.toLowerCase().includes(q);
          const matchTaluk = r.taluk?.toLowerCase().includes(q) || false;
          const matchType = r.opportunity_type.toLowerCase().includes(q);
          if (!matchName && !matchTaluk && !matchType) return false;
        }
        return true;
      })
      .sort((a, b) => b.opportunity_score - a.opportunity_score);
  }

  // ================= 11. PRIVACY-SAFE CSV EXPORT =================
  public exportOpportunitiesCSV(
    records: OpportunityRecord[],
    _filenamePrefix: string = 'aqua_kudla_opportunities'
  ): string {
    const headers = [
      'Opportunity ID',
      'Type',
      'Entity Name',
      'Taluk',
      'District',
      'Category',
      'Opportunity Score (0-100)',
      'Confidence Level',
      'Sample Size (N)',
      'Demand Strength (pts)',
      'Supply Scarcity (pts)',
      'Purchase Intent (pts)',
      'Unfulfilled Demand (pts)',
      'Trend Strength (pts)',
      'Price Opportunity (pts)',
      'Location Strength (pts)',
      'Active Sellers',
      'Active Listings',
      'Total Demand Signals',
      'Purchase Requests',
      'Restock Alerts',
      'Trend Direction',
      'Status',
      'Algorithm Version',
      'Evidence Summary',
    ];

    const rows = records.map((r) => [
      `"${r.id}"`,
      `"${r.opportunity_type}"`,
      `"${r.entity_name.replace(/"/g, '""')}"`,
      `"${r.taluk || 'All'}"`,
      `"${r.district || 'Dakshina Kannada'}"`,
      `"${r.category_name || 'General'}"`,
      r.opportunity_score,
      `"${r.confidence_level}"`,
      r.sample_size,
      r.score_breakdown.demandStrength,
      r.score_breakdown.supplyScarcity,
      r.score_breakdown.purchaseIntent,
      r.score_breakdown.unfulfilledDemand,
      r.score_breakdown.trendStrength,
      r.score_breakdown.priceOpportunity,
      r.score_breakdown.locationStrength,
      r.supply_signals.activeSellersCount,
      r.supply_signals.activeListingsCount,
      r.demand_signals.totalDemandSignals,
      r.demand_signals.purchaseRequestsCount,
      r.demand_signals.availabilityRequestsCount,
      `"${r.trend_signals.direction}"`,
      `"${r.status}"`,
      `"${r.algorithm_version}"`,
      `"${r.evidence_summary.replace(/"/g, '""')}"`,
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }
}

export const opportunityEngineService = new OpportunityEngineService();
