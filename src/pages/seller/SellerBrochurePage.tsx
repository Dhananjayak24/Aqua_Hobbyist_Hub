import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase';
import { analyticsService } from '../../services/analyticsService';
import { SEO } from '../../components/common/SEO';
import { useToast } from '../../context/ToastContext';
import { SellerProfile, SELLER_TYPE_LABELS } from '../../types/seller';
import { Listing, UNIT_TYPE_LABELS } from '../../types/listing';
import {
  CheckCircle2,
  Fish,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Share2,
  Truck,
  Store,
  ExternalLink,
  Copy,
  Check,
  Package,
  Sparkles,
  Loader2,
} from 'lucide-react';

function normalizeImages(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    const valid = raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    if (valid.length > 0) return valid;
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
        if (valid.length > 0) return valid;
      }
    } catch {
      return [raw];
    }
  }
  return ['/assets/other ornamental fishes.jpg'];
}

export const SellerBrochurePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [seller, setSeller] = useState<SellerProfile | null>(() =>
    id ? dbService.getSellerByUserId(id) || null : null
  );
  const [listings, setListings] = useState<Listing[]>(() =>
    id
      ? dbService
          .getListingsBySeller(id)
          .filter((l) => l.status === 'APPROVED' && !l.is_deleted)
      : []
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const categories = useMemo(() => dbService.getCategories(), []);
  const speciesList = useMemo(() => dbService.getSpecies(), []);

  useEffect(() => {
    let active = true;

    const loadBrochureData = async () => {
      if (!id) {
        if (active) setIsLoading(false);
        return;
      }

      // 1. Hydrate from local cache immediately if available
      const localSeller = dbService.getSellerByUserId(id) || null;
      if (localSeller && active) {
        setSeller(localSeller);
        setListings(
          dbService
            .getListingsBySeller(localSeller.user_id)
            .filter((l) => l.status === 'APPROVED' && !l.is_deleted)
        );
      }

      // 2. Fetch fresh authoritative data directly from Supabase so first-time WhatsApp visitors load fast
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseClient();
        if (supabase) {
          try {
            const { data: remoteSeller } = await (supabase
              .from('seller_profiles')
              .select('*')
              .or(`user_id.eq.${id},id.eq.${id},legacy_id.eq.${id}`)
              .maybeSingle() as any);

            if (remoteSeller && active) {
              const sId = remoteSeller.user_id || remoteSeller.legacy_id || remoteSeller.id;
              const normalizedSeller: SellerProfile = {
                user_id: sId,
                business_name: remoteSeller.business_name,
                seller_type: remoteSeller.seller_type,
                description: remoteSeller.description || '',
                phone: remoteSeller.phone,
                email: remoteSeller.email || '',
                district: remoteSeller.district,
                taluk: remoteSeller.taluk,
                town: remoteSeller.town || '',
                locality: remoteSeller.locality,
                address: remoteSeller.address,
                location_id: remoteSeller.location_id || undefined,
                latitude: remoteSeller.latitude || undefined,
                longitude: remoteSeller.longitude || undefined,
                business_image: remoteSeller.business_image || undefined,
                website: remoteSeller.website || undefined,
                instagram: remoteSeller.instagram || undefined,
                facebook: remoteSeller.facebook || undefined,
                whatsapp: remoteSeller.whatsapp || undefined,
                years_of_experience: remoteSeller.years_of_experience || 0,
                delivery_radius: remoteSeller.delivery_radius || 15,
                pickup_available: remoteSeller.pickup_available ?? true,
                delivery_available: remoteSeller.delivery_available ?? true,
                service_radius: remoteSeller.service_radius || 15,
                status: remoteSeller.status || 'PENDING',
                is_deleted: remoteSeller.is_deleted ?? false,
                created_at: remoteSeller.created_at,
                updated_at: remoteSeller.updated_at,
              };
              setSeller(normalizedSeller);

              const { data: remoteListings } = await (supabase
                .from('listings')
                .select('*')
                .eq('seller_id', sId)
                .eq('status', 'APPROVED')
                .eq('is_deleted', false)
                .order('created_at', { ascending: false }) as any);

              if (Array.isArray(remoteListings) && active) {
                const normalizedListings: Listing[] = remoteListings.map((rl: any) => ({
                  ...rl,
                  id: rl.legacy_id || rl.id,
                  seller_id: rl.seller_id,
                  category_id: rl.category_id || 'cat_fish',
                  selling_price: Number(rl.selling_price ?? 0),
                  original_price: rl.original_price != null ? Number(rl.original_price) : undefined,
                  stock_quantity: Number(rl.stock_quantity ?? 0),
                  images: normalizeImages(rl.images),
                  location_id: rl.location_id || 'loc_dk_01',
                  pickup_available: rl.pickup_available ?? true,
                  delivery_available: rl.delivery_available ?? true,
                  is_deleted: rl.is_deleted ?? false,
                  created_at: rl.created_at || new Date().toISOString(),
                  updated_at: rl.updated_at || new Date().toISOString(),
                }));
                setListings(normalizedListings);
              }
            } else if (!remoteSeller) {
              // Fallback full sync in case of legacy/local seed seller
              await dbService.syncWithSupabase().catch(() => {});
              const syncedSeller = dbService.getSellerByUserId(id) || null;
              if (active) {
                setSeller(syncedSeller);
                if (syncedSeller) {
                  setListings(
                    dbService
                      .getListingsBySeller(syncedSeller.user_id)
                      .filter((l) => l.status === 'APPROVED' && !l.is_deleted)
                  );
                }
              }
            }
          } catch (err) {
            console.warn('Brochure cloud fetch notice:', err);
          }
        }
      }

      if (active) setIsLoading(false);
    };

    loadBrochureData();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (seller && seller.status === 'APPROVED') {
      analyticsService.trackSellerView(seller.user_id, {
        taluk: seller.taluk,
        locality: seller.locality,
      });
    }
  }, [seller?.user_id, seller?.status]);

  // Only show categories that this seller actually has items in
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    listings.forEach((l) => {
      counts.set(l.category_id, (counts.get(l.category_id) || 0) + 1);
    });
    return categories
      .filter((c) => (counts.get(c.id) || 0) > 0)
      .map((c) => ({ ...c, count: counts.get(c.id) || 0 }));
  }, [categories, listings]);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category_id !== selectedCategory) return false;
      if (inStockOnly && item.stock_quantity <= 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const spName = item.species_id
          ? speciesList.find((s) => s.id === item.species_id)?.name || ''
          : '';
        const haystack = `${item.title} ${spName} ${item.strain || ''} ${item.brand || ''} ${item.description || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [listings, selectedCategory, inStockOnly, searchQuery, speciesList]);

  const brochureUrl = typeof window !== 'undefined' ? window.location.href : '';

  const getWhatsAppNumber = (s: SellerProfile): string => {
    const raw = (s.whatsapp || s.phone || '').replace(/\D/g, '').slice(-10);
    return raw || '9845112233';
  };

  const handleShareBrochure = async () => {
    if (!seller) return;
    const shareTitle = `${seller.business_name} — Live Stock Brochure`;
    const shareText = `Check out ${seller.business_name}'s live ornamental fish & aquarium catalog (${listings.length} items) on Aqua Hobbyists Hub!`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: brochureUrl });
        return;
      } catch {
        // User cancelled or share unsupported — fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(brochureUrl);
      setCopiedLink(true);
      showToast({
        type: 'success',
        title: 'Brochure Link Copied!',
        message: 'Paste this link on WhatsApp, Instagram, or SMS to share.',
      });
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      showToast({
        type: 'info',
        title: 'Copy Link',
        message: brochureUrl,
      });
    }
  };

  const handleWhatsAppGeneral = () => {
    if (!seller) return;
    analyticsService.track('SELLER_CONTACT', {
      sellerId: seller.user_id,
      metadata: { action: 'whatsapp_click_brochure' },
    });
    const phone = getWhatsAppNumber(seller);
    const text = encodeURIComponent(
      `Hello ${seller.business_name}! I checked your live stock brochure on Aqua Hobbyists Hub and would like to inquire about your available stock.`
    );
    window.open(`https://wa.me/91${phone}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleWhatsAppItem = (item: Listing) => {
    if (!seller) return;
    analyticsService.trackWhatsAppClick({
      sellerId: seller.user_id,
      productId: item.id,
      source: 'SELLER_BROCHURE',
    });
    const phone = getWhatsAppNumber(seller);
    const unitLabel = UNIT_TYPE_LABELS[item.unit_type] || item.unit_type;
    const text = encodeURIComponent(
      `Hello ${seller.business_name}! I saw your Aqua Hobbyists Hub digital brochure and I'm interested in:\n• ${item.title}\n• Price: ₹${item.selling_price.toLocaleString('en-IN')} (${unitLabel})\n\nIs this currently available?`
    );
    window.open(`https://wa.me/91${phone}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  if (isLoading && !seller) {
    return (
      <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col items-center justify-center p-6 gap-3">
        <Loader2 className="w-8 h-8 text-cyanGlow animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Loading live digital brochure...</p>
      </div>
    );
  }

  if (!seller || seller.status !== 'APPROVED' || seller.is_deleted) {
    return (
      <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col items-center justify-center p-5">
        <div className="max-w-md w-full glass-panel rounded-3xl border border-ocean-700 p-8 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-aqua-950 border border-aqua-500/30 text-cyanGlow flex items-center justify-center mx-auto">
            <Fish className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-white font-heading">
            Brochure Unavailable
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            This seller's digital brochure is either pending verification, temporarily paused, or does not exist.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 text-xs font-bold shadow-glow-cyan"
          >
            <span>Explore Aqua Hobbyists Hub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const latestUpdate = listings[0]?.updated_at || seller.updated_at;

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col">
      <SEO
        title={`${seller.business_name} — Live Stock Brochure`}
        description={`Browse ${listings.length} live ornamental fish & aquarium products from ${seller.business_name} (${seller.locality}, ${seller.taluk}) on Aqua Hobbyists Hub.`}
        ogImage={seller.business_image}
        ogType="profile"
      />

      {/* ========================================================================= */}
      {/* 1. TOP BRAND BAR — AQUA HOBBYISTS HUB */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 bg-ocean-950/90 backdrop-blur-xl border-b border-aqua-500/25">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-cyanGlow via-aqua-500 to-ocean-800 p-0.5 shadow-glow-cyan flex-shrink-0">
              <div className="w-full h-full bg-ocean-950 rounded-[10px] flex items-center justify-center">
                <Fish className="w-4 h-4 sm:w-5 sm:h-5 text-cyanGlow" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white font-heading truncate">
                  Aqua Hobbyists <span className="text-cyanGlow">Hub</span>
                </span>
                <span className="hidden sm:inline-block text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-aqua-500/15 text-cyanGlow border border-aqua-500/30">
                  Digital Brochure
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block truncate">
                DK &amp; Udupi Ornamental Fish &amp; Aquarium Marketplace
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleShareBrochure}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-aqua-500/40 text-cyanGlow text-xs font-bold transition-colors"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
            >
              <span>Marketplace</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. SHOP / SELLER IDENTITY HERO */}
      {/* ========================================================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
        <section className="rounded-3xl glass-panel-glow border border-aqua-500/30 overflow-hidden shadow-2xl">
          <div className="h-24 sm:h-32 bg-gradient-to-r from-ocean-900 via-aqua-950 to-emerald-950/60 relative">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#22d3ee_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ocean-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Live Stock &amp; Price List</span>
            </div>
          </div>

          <div className="px-4 sm:px-6 pb-5 -mt-12 sm:-mt-14 relative space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-3.5 sm:gap-4 min-w-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-ocean-900 border-4 border-ocean-950 shadow-xl flex-shrink-0">
                  <img
                    src={seller.business_image || '/assets/guppy.jpg'}
                    alt={seller.business_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 pb-0.5 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950/90 px-2 py-0.5 rounded-full border border-emerald-500/40">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified Seller</span>
                    </span>
                    <span className="text-[10px] font-semibold text-cyanGlow bg-aqua-950/90 px-2 py-0.5 rounded-full border border-aqua-500/30">
                      {SELLER_TYPE_LABELS[seller.seller_type] || seller.seller_type}
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-heading leading-tight truncate">
                    {seller.business_name}
                  </h1>
                  <p className="text-xs text-slate-300 flex items-center gap-1 flex-wrap">
                    <MapPin className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                    <span>
                      {seller.locality}, {seller.taluk}, {seller.district}
                    </span>
                  </p>
                </div>
              </div>

              {/* Primary Contact Actions */}
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={handleWhatsAppGeneral}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition-all active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>WhatsApp Shop</span>
                </button>

                {seller.phone && (
                  <a
                    href={`tel:+91${seller.phone.replace(/\D/g, '').slice(-10)}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-bold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>Call</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleShareBrochure}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-bold transition-colors"
                  title="Copy brochure link"
                >
                  {copiedLink ? <Copy className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-cyanGlow" />}
                  <span className="hidden xs:inline">{copiedLink ? 'Copied' : 'Share'}</span>
                </button>
              </div>
            </div>

            {seller.description && (
              <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-ocean-800/70">
                {seller.description}
              </p>
            )}

            {/* Quick Info Chips */}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-ocean-900/90 border border-ocean-800 text-cyanGlow font-semibold">
                <Package className="w-3.5 h-3.5" />
                <span>{listings.length} Live Item{listings.length === 1 ? '' : 's'}</span>
              </span>
              {seller.pickup_available && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-ocean-900/90 border border-ocean-800 text-slate-200">
                  <Store className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Shop / Farm Pickup</span>
                </span>
              )}
              {seller.delivery_available && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-ocean-900/90 border border-ocean-800 text-slate-200">
                  <Truck className="w-3.5 h-3.5 text-cyanGlow" />
                  <span>Delivery ({seller.delivery_radius || 15} km)</span>
                </span>
              )}
              {latestUpdate && (
                <span className="text-[10px] text-slate-400 ml-auto">
                  Updated {new Date(latestUpdate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. CATEGORY FILTER BAR & SEARCH */}
        {/* ========================================================================= */}
        {listings.length > 0 && (
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              {/* Search Box */}
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${seller.business_name}'s items...`}
                  className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs placeholder:text-slate-500"
                />
              </div>

              {/* In-Stock Toggle */}
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer self-start sm:self-auto px-3 py-1.5 rounded-xl bg-ocean-900/70 border border-ocean-800">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-aqua-500/40 text-aqua-500"
                />
                <span>In stock only</span>
              </label>
            </div>

            {/* Category Pills */}
            {availableCategories.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                    selectedCategory === 'ALL'
                      ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/30'
                      : 'bg-ocean-900/80 text-slate-300 border-ocean-800 hover:text-white'
                  }`}
                >
                  All ({listings.length})
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/30'
                        : 'bg-ocean-900/80 text-slate-300 border-ocean-800 hover:text-white'
                    }`}
                  >
                    {cat.name} ({cat.count})
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ========================================================================= */}
        {/* 4. PRODUCT BROCHURE CARDS GRID */}
        {/* ========================================================================= */}
        {filteredListings.length > 0 ? (
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredListings.map((item) => {
              const isOutOfStock = item.stock_quantity <= 0;
              const isLowStock = item.stock_quantity > 0 && item.stock_quantity <= 3;
              const hasDiscount =
                item.original_price && item.original_price > item.selling_price;
              const discountPct = hasDiscount
                ? Math.round(((item.original_price! - item.selling_price) / item.original_price!) * 100)
                : 0;
              const spName = item.species_id
                ? speciesList.find((s) => s.id === item.species_id)?.name
                : categories.find((c) => c.id === item.category_id)?.name;

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-400/50 overflow-hidden flex flex-col justify-between shadow-lg transition-all ${
                    isOutOfStock ? 'opacity-75' : ''
                  }`}
                >
                  <div>
                    {/* Product Photo */}
                    <Link
                      to={`/product/${item.id}`}
                      className="block relative aspect-[4/3] bg-ocean-900 overflow-hidden group"
                    >
                      <img
                        src={item.images?.[0] || '/assets/other ornamental fishes.jpg'}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Discount Badge */}
                      {hasDiscount && discountPct > 0 && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-emerald-500 text-ocean-950 text-[10px] font-extrabold shadow">
                          {discountPct}% OFF
                        </span>
                      )}

                      {/* Stock Pill */}
                      <span
                        className={`absolute bottom-2 right-2 px-2 py-0.5 rounded-lg text-[10px] font-bold backdrop-blur-md border ${
                          isOutOfStock
                            ? 'bg-rose-950/90 text-rose-300 border-rose-500/40'
                            : isLowStock
                            ? 'bg-amber-950/90 text-amber-300 border-amber-500/40'
                            : 'bg-ocean-950/85 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {isOutOfStock
                          ? 'Out of Stock'
                          : isLowStock
                          ? `Only ${item.stock_quantity} left`
                          : 'In Stock'}
                      </span>
                    </Link>

                    {/* Card Details */}
                    <div className="p-3 space-y-1.5">
                      {spName && (
                        <span className="text-[10px] uppercase tracking-wider font-bold text-cyanGlow/90 block truncate">
                          {spName}
                          {item.strain ? ` • ${item.strain}` : item.brand ? ` • ${item.brand}` : ''}
                        </span>
                      )}

                      <Link
                        to={`/product/${item.id}`}
                        className="font-bold text-xs sm:text-sm text-white hover:text-cyanGlow transition-colors line-clamp-2 leading-snug block min-h-[2.25rem]"
                      >
                        {item.title}
                      </Link>

                      {/* Price & Unit */}
                      <div className="pt-1 flex items-baseline gap-1.5 flex-wrap">
                        <span className="font-mono font-extrabold text-base sm:text-lg text-cyanGlow">
                          ₹{item.selling_price.toLocaleString('en-IN')}
                        </span>
                        {hasDiscount && (
                          <span className="font-mono text-[11px] text-slate-500 line-through">
                            ₹{item.original_price!.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 block truncate">
                        Per {UNIT_TYPE_LABELS[item.unit_type] || item.unit_type}
                      </span>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-3 pb-3 pt-1 flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleWhatsAppItem(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-ocean-800 disabled:text-slate-500 text-white text-[11px] font-bold transition-all active:scale-95"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current flex-shrink-0" />
                      <span className="truncate">{isOutOfStock ? 'Sold Out' : 'WhatsApp'}</span>
                    </button>
                    <Link
                      to={`/product/${item.id}`}
                      className="p-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-300 hover:text-cyanGlow transition-colors flex-shrink-0"
                      title="View full product details"
                      aria-label={`View details for ${item.title}`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="p-10 rounded-3xl glass-panel border border-ocean-800 text-center space-y-2">
            <Package className="w-10 h-10 text-slate-500 mx-auto" />
            <h2 className="text-base font-bold text-white">
              {listings.length === 0 ? 'No live items listed yet' : 'No matching items found'}
            </h2>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {listings.length === 0
                ? `${seller.business_name} is updating their catalog. Tap WhatsApp Shop above to ask for current availability.`
                : 'Try clearing your search or category filter.'}
            </p>
            {listings.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('ALL');
                  setInStockOnly(false);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-ocean-900 border border-ocean-700 text-cyanGlow text-xs font-bold"
              >
                Reset Filters
              </button>
            )}
          </section>
        )}
      </main>

      {/* ========================================================================= */}
      {/* 5. BRANDED GROWTH FOOTER */}
      {/* ========================================================================= */}
      <footer className="mt-10 border-t border-ocean-800/80 bg-ocean-950/90 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <Fish className="w-4 h-4 text-cyanGlow" />
            <span className="text-xs text-slate-300">
              Free Digital Stock Brochure powered by{' '}
              <Link to="/" className="font-bold text-white hover:text-cyanGlow">
                Aqua Hobbyists Hub
              </Link>
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link to="/" className="text-slate-400 hover:text-cyanGlow font-medium">
              Browse Marketplace
            </Link>
            <span className="text-ocean-700">•</span>
            <Link to="/signup" className="text-cyanGlow hover:underline font-bold">
              Create Your Free Shop Brochure →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
