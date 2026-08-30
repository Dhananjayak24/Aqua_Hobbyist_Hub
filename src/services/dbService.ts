import { User } from '../types/auth';
import { BuyerProfile } from '../types/buyer';
import { SellerProfile, SellerStatus } from '../types/seller';
import { LocationItem } from '../types/location';
import { Category, Species, Variety } from '../types/catalog';
import { Listing, ListingStatus } from '../types/listing';
import { WishlistItem } from '../types/wishlist';
import { CartItem } from '../types/cart';
import { AuditLog } from '../types/audit';
import { AnalyticsEvent } from '../types/analytics';
import {
  SEED_USERS,
  SEED_SELLERS,
  SEED_CATEGORIES,
  SEED_LOCATIONS,
  SEED_SPECIES,
  SEED_VARIETIES,
  SEED_LISTINGS,
  SEED_AUDIT_LOGS,
} from './seedData';

const STORAGE_KEYS = {
  USERS: 'ahh_users',
  BUYERS: 'ahh_buyers',
  SELLERS: 'ahh_sellers',
  CATEGORIES: 'ahh_categories',
  LOCATIONS: 'ahh_locations',
  SPECIES: 'ahh_species',
  VARIETIES: 'ahh_varieties',
  LISTINGS: 'ahh_listings',
  WISHLIST: 'ahh_wishlist',
  CART: 'ahh_cart',
  AUDIT_LOGS: 'ahh_audit_logs',
  ANALYTICS_EVENTS: 'ahh_analytics_events',
};

// Safe LocalStorage helpers
function getItem<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultVal;
    return JSON.parse(raw);
  } catch {
    return defaultVal;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage write error for key:', key, err);
  }
}

class DatabaseService {
  private initialized = false;

  constructor() {
    this.initDatabase();
  }

  public initDatabase(): void {
    if (this.initialized) return;

    const DB_VERSION_KEY = 'ahh_db_version_v5';
    const hasV5 = localStorage.getItem(DB_VERSION_KEY);

    if (!localStorage.getItem(STORAGE_KEYS.USERS) || !hasV5) {
      setItem(STORAGE_KEYS.USERS, SEED_USERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SELLERS) || !hasV5) {
      setItem(STORAGE_KEYS.SELLERS, SEED_SELLERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.BUYERS)) {
      const initialBuyers: BuyerProfile[] = [
        {
          user_id: 'usr_buyer_001',
          location_id: 'loc_dk_01',
          district: 'Dakshina Kannada',
          taluk: 'Mangalore',
          locality: 'Kadri',
          pincode: '575002',
          latitude: 12.8752,
          longitude: 74.8560,
          created_at: '2025-01-15T12:00:00.000Z',
          updated_at: '2025-01-15T12:00:00.000Z',
        },
      ];
      setItem(STORAGE_KEYS.BUYERS, initialBuyers);
    }

    if (!hasV5 || !localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      setItem(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOCATIONS)) {
      setItem(STORAGE_KEYS.LOCATIONS, SEED_LOCATIONS);
    }
    if (!hasV5 || !localStorage.getItem(STORAGE_KEYS.SPECIES)) {
      setItem(STORAGE_KEYS.SPECIES, SEED_SPECIES);
    }
    if (!hasV5 || !localStorage.getItem(STORAGE_KEYS.VARIETIES)) {
      setItem(STORAGE_KEYS.VARIETIES, SEED_VARIETIES);
    }
    if (!hasV5 || !localStorage.getItem(STORAGE_KEYS.LISTINGS) || getItem<Listing[]>(STORAGE_KEYS.LISTINGS, []).length === 0) {
      setItem(STORAGE_KEYS.LISTINGS, SEED_LISTINGS);
    }
    if (!hasV5 || !localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
      setItem(STORAGE_KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.WISHLIST)) {
      setItem(STORAGE_KEYS.WISHLIST, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
      setItem(STORAGE_KEYS.CART, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS_EVENTS)) {
      setItem(STORAGE_KEYS.ANALYTICS_EVENTS, []);
    }

    localStorage.setItem(DB_VERSION_KEY, '5.0.0');
    this.initialized = true;
  }

  // ================= USERS =================
  public getUsers(): User[] {
    return getItem<User[]>(STORAGE_KEYS.USERS, []);
  }

  public getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  public getUserByPhone(phone: string): User | undefined {
    return this.getUsers().find((u) => u.phone === phone);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.getUsers().find((u) => u.email?.toLowerCase() === email.toLowerCase());
  }

  public saveUser(user: User): void {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
    setItem(STORAGE_KEYS.USERS, users);
  }

  // ================= BUYERS =================
  public getBuyers(): BuyerProfile[] {
    return getItem<BuyerProfile[]>(STORAGE_KEYS.BUYERS, []);
  }

  public getBuyerByUserId(userId: string): BuyerProfile | undefined {
    return this.getBuyers().find((b) => b.user_id === userId);
  }

  public saveBuyer(buyer: BuyerProfile): void {
    const buyers = this.getBuyers();
    const index = buyers.findIndex((b) => b.user_id === buyer.user_id);
    if (index >= 0) {
      buyers[index] = buyer;
    } else {
      buyers.push(buyer);
    }
    setItem(STORAGE_KEYS.BUYERS, buyers);
  }

  // ================= SELLERS =================
  public getSellers(): SellerProfile[] {
    return getItem<SellerProfile[]>(STORAGE_KEYS.SELLERS, []);
  }

  public getSellerByUserId(userId: string): SellerProfile | undefined {
    return this.getSellers().find((s) => s.user_id === userId);
  }

  public getApprovedSellers(): SellerProfile[] {
    return this.getSellers().filter((s) => s.status === 'APPROVED');
  }

  public saveSeller(seller: SellerProfile): void {
    const sellers = this.getSellers();
    const index = sellers.findIndex((s) => s.user_id === seller.user_id);
    if (index >= 0) {
      sellers[index] = seller;
    } else {
      sellers.push(seller);
    }
    setItem(STORAGE_KEYS.SELLERS, sellers);
  }

  public updateSellerStatus(
    userId: string,
    status: SellerStatus,
    adminId: string,
    adminName: string,
    notes?: string
  ): SellerProfile | null {
    const sellers = this.getSellers();
    const index = sellers.findIndex((s) => s.user_id === userId);
    if (index === -1) return null;

    const current = sellers[index];
    const oldStatus = current.status;
    const now = new Date().toISOString();

    current.status = status;
    current.verification_notes = notes;
    current.reviewed_by = adminId;
    current.reviewed_at = now;
    current.updated_at = now;

    sellers[index] = current;
    setItem(STORAGE_KEYS.SELLERS, sellers);

    // Write audit log
    let auditAction: AuditLog['action'] = 'SELLER_APPROVED';
    if (status === 'REJECTED') auditAction = 'SELLER_REJECTED';
    if (status === 'SUSPENDED') auditAction = 'SELLER_SUSPENDED';

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: auditAction,
      target_type: 'SELLER',
      target_id: userId,
      target_name: current.business_name,
      old_status: oldStatus,
      new_status: status,
      reason: notes,
      timestamp: now,
    });

    return current;
  }

  // ================= CATEGORIES =================
  public getCategories(): Category[] {
    return getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);
  }

  public getCategoryBySlug(slug: string): Category | undefined {
    return this.getCategories().find((c) => c.slug === slug);
  }

  public saveCategory(category: Category): void {
    const categories = this.getCategories();
    const index = categories.findIndex((c) => c.id === category.id);
    if (index >= 0) {
      categories[index] = category;
    } else {
      categories.push(category);
    }
    setItem(STORAGE_KEYS.CATEGORIES, categories);
  }

  // ================= LOCATIONS =================
  public getLocations(): LocationItem[] {
    return getItem<LocationItem[]>(STORAGE_KEYS.LOCATIONS, []);
  }

  public getActiveLocations(): LocationItem[] {
    return this.getLocations().filter((loc) => loc.active);
  }

  public getLocationById(id: string): LocationItem | undefined {
    return this.getLocations().find((l) => l.id === id);
  }

  public saveLocation(location: LocationItem): void {
    const locations = this.getLocations();
    const index = locations.findIndex((l) => l.id === location.id);
    if (index >= 0) {
      locations[index] = location;
    } else {
      locations.push(location);
    }
    setItem(STORAGE_KEYS.LOCATIONS, locations);
  }

  public toggleLocation(id: string): boolean {
    const locations = this.getLocations();
    const loc = locations.find((l) => l.id === id);
    if (!loc) return false;
    loc.active = !loc.active;
    setItem(STORAGE_KEYS.LOCATIONS, locations);
    return true;
  }

  // ================= SPECIES & VARIETIES =================
  public getSpecies(): Species[] {
    return getItem<Species[]>(STORAGE_KEYS.SPECIES, []);
  }

  public getSpeciesById(id: string): Species | undefined {
    return this.getSpecies().find((s) => s.id === id);
  }

  public saveSpecies(species: Species): void {
    const all = this.getSpecies();
    const index = all.findIndex((s) => s.id === species.id);
    if (index >= 0) {
      all[index] = species;
    } else {
      all.push(species);
    }
    setItem(STORAGE_KEYS.SPECIES, all);
  }

  public toggleSpeciesActive(id: string): boolean {
    const all = this.getSpecies();
    const sp = all.find((s) => s.id === id);
    if (!sp) return false;
    sp.active = !sp.active;
    setItem(STORAGE_KEYS.SPECIES, all);
    return true;
  }

  public toggleSpeciesRestricted(id: string): boolean {
    const all = this.getSpecies();
    const sp = all.find((s) => s.id === id);
    if (!sp) return false;
    sp.is_restricted = !sp.is_restricted;
    setItem(STORAGE_KEYS.SPECIES, all);
    return true;
  }

  public getVarieties(speciesId?: string): Variety[] {
    const varieties = getItem<Variety[]>(STORAGE_KEYS.VARIETIES, []);
    if (speciesId) {
      return varieties.filter((v) => v.species_id === speciesId);
    }
    return varieties;
  }

  public saveVariety(variety: Variety): void {
    const all = getItem<Variety[]>(STORAGE_KEYS.VARIETIES, []);
    const index = all.findIndex((v) => v.id === variety.id);
    if (index >= 0) {
      all[index] = variety;
    } else {
      all.push(variety);
    }
    setItem(STORAGE_KEYS.VARIETIES, all);
  }

  // ================= LISTINGS =================
  public getListings(): Listing[] {
    return getItem<Listing[]>(STORAGE_KEYS.LISTINGS, []);
  }

  public getListingById(id: string): Listing | undefined {
    return this.getListings().find((l) => l.id === id);
  }

  // Public Marketplace Visibility Rule:
  // seller.status == APPROVED && listing.status == APPROVED && stock_quantity > 0
  public getApprovedPublicListings(): Listing[] {
    const approvedSellers = new Set(this.getApprovedSellers().map((s) => s.user_id));
    return this.getListings().filter(
      (l) => l.status === 'APPROVED' && approvedSellers.has(l.seller_id) && l.stock_quantity > 0
    );
  }

  public getListingsBySeller(sellerId: string): Listing[] {
    return this.getListings().filter((l) => l.seller_id === sellerId);
  }

  public saveListing(listing: Listing): void {
    const listings = this.getListings();
    const index = listings.findIndex((l) => l.id === listing.id);
    if (index >= 0) {
      listings[index] = { ...listing, updated_at: new Date().toISOString() };
    } else {
      listings.unshift(listing);
    }
    setItem(STORAGE_KEYS.LISTINGS, listings);
  }

  public deleteListing(id: string): boolean {
    const listings = this.getListings();
    const filtered = listings.filter((l) => l.id !== id);
    if (filtered.length !== listings.length) {
      setItem(STORAGE_KEYS.LISTINGS, filtered);
      return true;
    }
    return false;
  }

  public updateListingStatus(
    id: string,
    status: ListingStatus,
    adminId: string,
    adminName: string,
    notes?: string
  ): Listing | null {
    const listings = this.getListings();
    const index = listings.findIndex((l) => l.id === id);
    if (index === -1) return null;

    const current = listings[index];
    const oldStatus = current.status;
    const now = new Date().toISOString();

    current.status = status;
    current.admin_notes = notes;
    current.reviewed_by = adminId;
    current.reviewed_at = now;
    current.updated_at = now;

    listings[index] = current;
    setItem(STORAGE_KEYS.LISTINGS, listings);

    // Record audit log
    let auditAction: AuditLog['action'] = 'LISTING_APPROVED';
    if (status === 'REJECTED') auditAction = 'LISTING_REJECTED';
    if (status === 'REQUEST_CHANGES') auditAction = 'LISTING_CHANGES_REQUESTED';
    if (status === 'SUSPENDED') auditAction = 'LISTING_SUSPENDED';

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: auditAction,
      target_type: 'LISTING',
      target_id: id,
      target_name: current.title,
      old_status: oldStatus,
      new_status: status,
      reason: notes,
      timestamp: now,
    });

    return current;
  }

  public updateListingStock(id: string, stock: number): Listing | null {
    const listings = this.getListings();
    const index = listings.findIndex((l) => l.id === id);
    if (index === -1) return null;

    const current = listings[index];
    current.stock_quantity = Math.max(0, stock);
    if (current.stock_quantity === 0 && current.status === 'APPROVED') {
      current.status = 'OUT_OF_STOCK';
    } else if (current.stock_quantity > 0 && current.status === 'OUT_OF_STOCK') {
      current.status = 'APPROVED';
    }
    current.updated_at = new Date().toISOString();

    listings[index] = current;
    setItem(STORAGE_KEYS.LISTINGS, listings);
    return current;
  }

  public toggleListingBoost(id: string): boolean {
    const listings = this.getListings();
    const item = listings.find((l) => l.id === id);
    if (!item) return false;

    item.is_boosted = !item.is_boosted;
    if (item.is_boosted) {
      item.boost_start = new Date().toISOString();
      const end = new Date();
      end.setDate(end.getDate() + 30);
      item.boost_end = end.toISOString();
    } else {
      item.boost_start = undefined;
      item.boost_end = undefined;
    }
    item.updated_at = new Date().toISOString();

    setItem(STORAGE_KEYS.LISTINGS, listings);
    return true;
  }

  public incrementListingViews(id: string): void {
    const listings = this.getListings();
    const item = listings.find((l) => l.id === id);
    if (!item) return;
    item.views_count = (item.views_count || 0) + 1;
    setItem(STORAGE_KEYS.LISTINGS, listings);
  }

  // ================= WISHLIST =================
  public getWishlist(userId?: string): WishlistItem[] {
    const items = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    if (userId) {
      return items.filter((w) => w.user_id === userId || !w.user_id);
    }
    return items;
  }

  public addToWishlist(listingId: string, userId?: string): WishlistItem {
    const wishlist = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    const existing = wishlist.find(
      (w) => w.listing_id === listingId && (userId ? w.user_id === userId : true)
    );
    if (existing) return existing;

    const newItem: WishlistItem = {
      id: `wsh_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      listing_id: listingId,
      user_id: userId,
      created_at: new Date().toISOString(),
    };
    wishlist.unshift(newItem);
    setItem(STORAGE_KEYS.WISHLIST, wishlist);
    return newItem;
  }

  public removeFromWishlist(listingId: string, userId?: string): void {
    const wishlist = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    const filtered = wishlist.filter(
      (w) => !(w.listing_id === listingId && (userId ? w.user_id === userId : true))
    );
    setItem(STORAGE_KEYS.WISHLIST, filtered);
  }

  public isInWishlist(listingId: string, userId?: string): boolean {
    const wishlist = this.getWishlist(userId);
    return wishlist.some((w) => w.listing_id === listingId);
  }

  // ================= CART =================
  public getCart(userId?: string): CartItem[] {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    if (userId) {
      return cart.filter((c) => c.user_id === userId || !c.user_id);
    }
    return cart;
  }

  public addToCart(listingId: string, quantity: number, userId?: string): CartItem {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const existing = cart.find(
      (c) => c.listing_id === listingId && (userId ? c.user_id === userId : true)
    );

    const listing = this.getListingById(listingId);
    const maxStock = listing ? listing.stock_quantity : 99;

    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, maxStock);
      setItem(STORAGE_KEYS.CART, cart);
      return existing;
    }

    const newItem: CartItem = {
      id: `crt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      listing_id: listingId,
      quantity: Math.min(Math.max(1, quantity), maxStock),
      added_at: new Date().toISOString(),
      user_id: userId,
    };
    cart.unshift(newItem);
    setItem(STORAGE_KEYS.CART, cart);
    return newItem;
  }

  public updateCartQuantity(cartItemId: string, quantity: number): CartItem | null {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const item = cart.find((c) => c.id === cartItemId);
    if (!item) return null;

    const listing = this.getListingById(item.listing_id);
    const maxStock = listing ? listing.stock_quantity : 99;

    if (quantity <= 0) {
      this.removeFromCart(cartItemId);
      return null;
    }

    item.quantity = Math.min(quantity, maxStock);
    setItem(STORAGE_KEYS.CART, cart);
    return item;
  }

  public removeFromCart(cartItemId: string): void {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const filtered = cart.filter((c) => c.id !== cartItemId);
    setItem(STORAGE_KEYS.CART, filtered);
  }

  public clearCart(userId?: string): void {
    if (!userId) {
      setItem(STORAGE_KEYS.CART, []);
    } else {
      const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
      const filtered = cart.filter((c) => c.user_id !== userId);
      setItem(STORAGE_KEYS.CART, filtered);
    }
  }

  // ================= AUDIT LOGS =================
  public getAuditLogs(): AuditLog[] {
    const logs = getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public addAuditLog(log: AuditLog): void {
    const logs = this.getAuditLogs();
    logs.unshift(log);
    setItem(STORAGE_KEYS.AUDIT_LOGS, logs);
  }

  // ================= ANALYTICS EVENTS =================
  public getAnalyticsEvents(): AnalyticsEvent[] {
    return getItem<AnalyticsEvent[]>(STORAGE_KEYS.ANALYTICS_EVENTS, []);
  }

  public logAnalyticsEvent(event: AnalyticsEvent): void {
    const events = this.getAnalyticsEvents();
    events.push(event);
    if (events.length > 2000) {
      events.splice(0, events.length - 2000);
    }
    setItem(STORAGE_KEYS.ANALYTICS_EVENTS, events);
  }

  // ================= REAL ADMIN KPI METRICS =================
  public getAdminKpis() {
    const users = this.getUsers();
    const sellers = this.getSellers();
    const locations = this.getLocations();
    const categories = this.getCategories();
    const species = this.getSpecies();
    const varieties = this.getVarieties();
    const listings = this.getListings();
    const events = this.getAnalyticsEvents();

    return {
      totalUsers: users.length,
      totalBuyers: users.filter((u) => u.role === 'BUYER').length,
      totalSellers: sellers.length,
      pendingSellers: sellers.filter((s) => s.status === 'PENDING').length,
      approvedSellers: sellers.filter((s) => s.status === 'APPROVED').length,
      rejectedSellers: sellers.filter((s) => s.status === 'REJECTED').length,
      suspendedSellers: sellers.filter((s) => s.status === 'SUSPENDED').length,
      totalLocations: locations.length,
      activeLocations: locations.filter((l) => l.active).length,
      totalCategories: categories.length,
      totalSpecies: species.length,
      totalVarieties: varieties.length,
      totalListings: listings.length,
      approvedListings: listings.filter((l) => l.status === 'APPROVED').length,
      pendingListings: listings.filter((l) => l.status === 'PENDING_REVIEW').length,
      rejectedListings: listings.filter((l) => l.status === 'REJECTED').length,
      outOfStockListings: listings.filter((l) => l.status === 'OUT_OF_STOCK' || l.stock_quantity === 0).length,
      totalLoggedEvents: events.length,
    };
  }

  // Reset database to seed
  public resetToSeed(): void {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.BUYERS);
    localStorage.removeItem(STORAGE_KEYS.SELLERS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.LOCATIONS);
    localStorage.removeItem(STORAGE_KEYS.SPECIES);
    localStorage.removeItem(STORAGE_KEYS.VARIETIES);
    localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
    localStorage.removeItem(STORAGE_KEYS.LISTINGS);
    localStorage.removeItem(STORAGE_KEYS.WISHLIST);
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.ANALYTICS_EVENTS);
    this.initialized = false;
    this.initDatabase();
  }
}

export const dbService = new DatabaseService();
