import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { analyticsService } from '../services/analyticsService';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { UNIT_TYPE_LABELS } from '../types/listing';
import { ProductCard } from '../components/common/ProductCard';
import { ReportModal } from '../components/common/ReportModal';
import { PurchaseRequestModal } from '../components/common/PurchaseRequestModal';
import { AvailabilityModal } from '../components/common/AvailabilityModal';
import { SEO } from '../components/common/SEO';
import {
  Heart,
  ShoppingCart,
  Zap,
  MapPin,
  CheckCircle2,
  Share2,
  Truck,
  Store,
  Droplet,
  Flame,
  MessageCircle,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  Shield,
  Bell,
  Phone,
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState<boolean>(false);
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState<boolean>(false);
  const [syncVersion, setSyncVersion] = useState<number>(0);

  useEffect(() => {
    const unsub = dbService.subscribe(() => setSyncVersion((v) => v + 1));
    dbService.syncWithSupabase().catch(() => {});
    return unsub;
  }, [id]);

  const listing = useMemo(() => {
    return id ? dbService.getListingById(id) : undefined;
  }, [id, syncVersion]);

  const seller = useMemo(() => {
    return listing ? dbService.getSellerByUserId(listing.seller_id) : undefined;
  }, [listing, syncVersion]);

  const category = useMemo(() => {
    return listing ? dbService.getCategories().find((c) => c.id === listing.category_id) : undefined;
  }, [listing]);

  const species = useMemo(() => {
    return listing?.species_id ? dbService.getSpeciesById(listing.species_id) : undefined;
  }, [listing]);

  // Log product view event and increment view counter
  useEffect(() => {
    if (listing) {
      dbService.incrementListingViews(listing.id);
      analyticsService.trackProductView(listing.id, {
        sellerId: listing.seller_id,
        categoryId: listing.category_id,
        speciesId: listing.species_id,
        varietyId: listing.variety_id,
        price: listing.selling_price,
        taluk: seller?.taluk,
        locality: seller?.locality,
        inStock: listing.stock_quantity > 0,
      });
    }
  }, [listing, seller]);

  if (!listing) {
    return (
      <div className="min-h-screen bg-ocean-950 flex items-center justify-center p-4">
        <div className="glass-panel p-8 rounded-3xl border border-ocean-700 max-w-md text-center space-y-4">
          <div className="text-4xl">🐟</div>
          <h2 className="text-xl font-bold text-white">Listing Not Found</h2>
          <p className="text-xs text-slate-400">
            This product listing may have been moved, sold out, or removed by the seller.
          </p>
          <Link
            to="/search"
            className="inline-block px-5 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
          >
            Browse Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const isLiked = isInWishlist(listing.id);
  const isOutOfStock = listing.stock_quantity <= 0;
  const isLowStock = listing.stock_quantity > 0 && listing.stock_quantity <= 3;
  const hasDiscount =
    listing.original_price && listing.original_price > listing.selling_price;
  const discountPct = hasDiscount
    ? Math.round(
        ((listing.original_price! - listing.selling_price) / listing.original_price!) * 100
      )
    : 0;

  const images =
    listing.images && listing.images.length > 0
      ? listing.images
      : ['/assets/other ornamental fishes.jpg'];

  const otherSellerListings = dbService
    .getApprovedPublicListings()
    .filter((l) => l.seller_id === listing.seller_id && l.id !== listing.id)
    .slice(0, 4);

  const similarCategoryListings = dbService
    .getApprovedPublicListings()
    .filter((l) => l.category_id === listing.category_id && l.id !== listing.id && l.seller_id !== listing.seller_id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(listing.id, quantity);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(listing.id, quantity);

    analyticsService.trackBuyNowClick({
      productId: listing.id,
      sellerId: listing.seller_id,
      categoryId: listing.category_id,
      speciesId: listing.species_id,
      varietyId: listing.variety_id,
      price: listing.selling_price,
      quantity,
      taluk: seller?.taluk,
    });

    analyticsService.trackPurchaseRequestStarted({
      productId: listing.id,
      sellerId: listing.seller_id,
      categoryId: listing.category_id,
      price: listing.selling_price,
    });

    setIsPurchaseModalOpen(true);
  };

  const handleContactSeller = () => {
    analyticsService.trackWhatsAppClick({
      productId: listing.id,
      sellerId: listing.seller_id,
      categoryId: listing.category_id,
      speciesId: listing.species_id,
      price: listing.selling_price,
      taluk: seller?.taluk,
      source: 'PRODUCT_DETAIL',
    });

    const phone = seller?.phone || seller?.whatsapp || '9845112233';
    const message = encodeURIComponent(
      `Hello! I saw your listing for "${listing.title}" (₹${listing.selling_price}) on Aqua Hobbyists Kudla. Is this specimen currently available?`
    );
    window.open(`https://wa.me/91${phone}?text=${message}`, '_blank');
  };

  const handleCallSeller = () => {
    analyticsService.trackSellerPhoneClick({
      productId: listing.id,
      sellerId: listing.seller_id,
      source: 'PRODUCT_DETAIL',
    });

    const phone = seller?.phone || '9845112233';
    window.open(`tel:${phone}`, '_self');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Check out ${listing.title} on Aqua Hobbyists Hub!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast({
        type: 'success',
        title: 'Link Copied',
        message: 'Product link copied to clipboard.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-6 sm:py-10 px-3 sm:px-6 lg:px-8">
      <SEO
        title={`${listing.title} — ₹${listing.selling_price}`}
        description={`${listing.title} available from verified breeder ${seller?.business_name || 'in Coastal Karnataka'}. ${listing.description?.slice(0, 150) || ''}`}
        ogImage={images[0]}
        ogType="product"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: listing.title,
          description: listing.description,
          image: images,
          offers: {
            '@type': 'Offer',
            price: listing.selling_price,
            priceCurrency: 'INR',
            availability: listing.stock_quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            seller: {
              '@type': 'Organization',
              name: seller?.business_name || 'Verified Coastal Breeder',
            },
          },
        }}
      />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 overflow-x-auto pb-1">
          <Link to="/" className="hover:text-cyanGlow transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-slate-600" />
          <Link to="/search" className="hover:text-cyanGlow transition-colors">Marketplace</Link>
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-slate-600" />
          {category && (
            <>
              <Link to={`/${category.slug}`} className="hover:text-cyanGlow transition-colors">
                {category.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-slate-600" />
            </>
          )}
          <span className="text-slate-200 truncate font-medium">{listing.title}</span>
        </nav>

        {/* MAIN PRODUCT DETAIL GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Image Gallery & Video */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative rounded-3xl overflow-hidden glass-panel border border-ocean-700 aspect-[4/3] bg-ocean-900 shadow-2xl">
              <img
                src={images[activeImageIndex] || images[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />

              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                {listing.is_boosted && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500 text-ocean-950 shadow-md">
                    <Sparkles className="w-3.5 h-3.5 fill-current" />
                    <span>Boosted Listing</span>
                  </span>
                )}
                {hasDiscount && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-600 text-white shadow-md">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span>{discountPct}% DISCOUNT</span>
                  </span>
                )}
              </div>

              {/* Share & Wishlist overlay buttons */}
              <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                <button
                  type="button"
                  onClick={handleShare}
                  className="p-2.5 rounded-full bg-ocean-950/80 hover:bg-ocean-900 border border-ocean-700 text-slate-300 hover:text-white backdrop-blur-md transition-all shadow-md"
                  title="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(listing.id)}
                  className={`p-2.5 rounded-full backdrop-blur-md border transition-all shadow-md ${
                    isLiked
                      ? 'bg-rose-500 text-white border-rose-400 shadow-glow-rose'
                      : 'bg-ocean-950/80 hover:bg-ocean-900 text-slate-300 hover:text-rose-400 border-ocean-700'
                  }`}
                  title="Save to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                      activeImageIndex === idx
                        ? 'border-cyanGlow shadow-glow-cyan'
                        : 'border-ocean-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Video Player if available */}
            {listing.video_url && (
              <div className="glass-panel p-4 rounded-3xl border border-ocean-700 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-cyanGlow">
                  <Sparkles className="w-4 h-4" />
                  <span>Live Video Demonstration</span>
                </div>
                <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-ocean-800">
                  <video
                    src={listing.video_url}
                    controls
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Pricing, Specs, Seller Card, CTA */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
                {species && (
                  <span className="px-2.5 py-0.5 rounded-full bg-ocean-900 border border-ocean-700 text-cyanGlow font-medium">
                    {species.name}
                  </span>
                )}
                {listing.strain && (
                  <span className="px-2.5 py-0.5 rounded-full bg-ocean-900 border border-ocean-700 text-slate-300">
                    {listing.strain}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-ocean-900 border border-ocean-700 text-slate-300">
                  {UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-heading leading-tight">
                {listing.title}
              </h1>

              {/* Price Row */}
              <div className="pt-2 flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  ₹{listing.selling_price.toLocaleString('en-IN')}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base sm:text-lg text-slate-500 line-through font-mono">
                      ₹{listing.original_price?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-bold text-rose-400 px-2 py-0.5 rounded bg-rose-950 border border-rose-800">
                      Save ₹{((listing.original_price || 0) - listing.selling_price).toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-cyanGlow/90">
                Direct breeder price • No marketplace markup
              </p>
            </div>

            {/* Stock status & Quantity Selector */}
            <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Availability:</span>
                {isOutOfStock ? (
                  <span className="font-bold text-rose-400">Out of Stock</span>
                ) : isLowStock ? (
                  <span className="font-bold text-amber-400 animate-pulse">
                    Low Stock: Only {listing.stock_quantity} remaining
                  </span>
                ) : (
                  <span className="font-bold text-emerald-400">
                    In Stock ({listing.stock_quantity} available)
                  </span>
                )}
              </div>

              {!isOutOfStock && (
                <div className="flex items-center justify-between pt-2 border-t border-ocean-800">
                  <span className="text-xs font-semibold text-slate-300">Quantity:</span>
                  <div className="flex items-center rounded-xl bg-ocean-900 border border-ocean-700">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1.5 text-slate-400 hover:text-white font-bold"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-xs font-mono font-bold text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(listing.stock_quantity, quantity + 1))}
                      className="px-3 py-1.5 text-slate-400 hover:text-white font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {isOutOfStock ? (
                <div className="pt-3 space-y-2">
                  <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-300 text-center">
                    This item is currently out of stock. Subscribe below to be notified when local breeders restock.
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAvailabilityModalOpen(true)}
                    className="w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-ocean-950 shadow-md transition-all"
                  >
                    <Bell className="w-4 h-4 fill-current" />
                    <span>Notify Me When Available</span>
                  </button>
                </div>
              ) : (
                <div className="pt-3 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md bg-ocean-850 hover:bg-ocean-800 text-cyanGlow border border-cyanGlow/40 hover:border-cyanGlow shadow-glow-cyan/20"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 shadow-glow-cyan"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Buy Now</span>
                  </button>
                </div>
              )}
            </div>

            {/* Seller Profile Summary Card */}
            {seller && (
              <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-cyanGlow bg-aqua-950 px-2 py-0.5 rounded border border-aqua-500/30">
                      Verified Coastal Breeder
                    </span>
                    <h3 className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
                      <span>{seller.business_name}</span>
                      <CheckCircle2 className="w-4 h-4 text-cyanGlow flex-shrink-0" />
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
                      <span>{seller.locality}, {seller.taluk}, {seller.district}</span>
                    </p>
                  </div>

                  <Link
                    to={`/seller/${seller.user_id}`}
                    className="text-xs font-semibold text-cyanGlow hover:underline flex items-center gap-1"
                  >
                    <span>Farm Profile</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 pt-2 border-t border-ocean-800">
                  <div className="flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{listing.pickup_available ? 'Pickup Available' : 'No Store Pickup'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{listing.delivery_available ? 'Coastal Delivery' : 'Direct Pickup Only'}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleContactSeller}
                    className="w-full py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>WhatsApp Breeder</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCallSeller}
                    className="w-full py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-cyanGlow border border-cyanGlow/40 text-xs font-bold flex items-center justify-center gap-2 transition-all"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Breeder</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-ocean-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>Verified listing</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(true)}
                    className="text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Report Listing</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Report Modal */}
        {isReportModalOpen && (
          <ReportModal
            targetType="LISTING"
            targetId={listing.id}
            targetName={listing.title}
            sellerId={seller?.user_id}
            sellerName={seller?.business_name}
            onClose={() => setIsReportModalOpen(false)}
          />
        )}

        {/* DESCRIPTION & TECHNICAL SPECIFICATIONS */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-ocean-700/80 space-y-6 shadow-xl">
          <div className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-white font-heading">
              Product Overview
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Water & Aquatic Parameters if Fish */}
          {(listing.water_type || listing.temperature || listing.ph || listing.hardness) && (
            <div className="pt-4 border-t border-ocean-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-cyanGlow" />
                <span>Water & Habitat Parameters</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {listing.water_type && (
                  <div className="p-3 rounded-2xl bg-ocean-900/80 border border-ocean-800 text-xs">
                    <span className="text-slate-400 block text-[10px]">Water Type</span>
                    <strong className="text-white font-medium">{listing.water_type}</strong>
                  </div>
                )}
                {listing.temperature && (
                  <div className="p-3 rounded-2xl bg-ocean-900/80 border border-ocean-800 text-xs">
                    <span className="text-slate-400 block text-[10px]">Temperature</span>
                    <strong className="text-white font-medium">{listing.temperature}</strong>
                  </div>
                )}
                {listing.ph && (
                  <div className="p-3 rounded-2xl bg-ocean-900/80 border border-ocean-800 text-xs">
                    <span className="text-slate-400 block text-[10px]">pH Range</span>
                    <strong className="text-white font-medium">{listing.ph}</strong>
                  </div>
                )}
                {listing.hardness && (
                  <div className="p-3 rounded-2xl bg-ocean-900/80 border border-ocean-800 text-xs">
                    <span className="text-slate-400 block text-[10px]">Water Hardness</span>
                    <strong className="text-white font-medium">{listing.hardness}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Food & Nutrition Specs if Food */}
          {(listing.protein_pct || listing.ingredients || listing.weight || listing.food_type) && (
            <div className="pt-4 border-t border-ocean-800 space-y-3">
              <h3 className="text-sm font-bold text-white">Nutritional Specifications</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {listing.food_type && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Feed Format</span>
                    <strong className="text-white">{listing.food_type}</strong>
                  </div>
                )}
                {listing.weight && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Net Weight</span>
                    <strong className="text-white">{listing.weight}</strong>
                  </div>
                )}
                {listing.protein_pct && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Crude Protein</span>
                    <strong className="text-white font-mono">{listing.protein_pct}</strong>
                  </div>
                )}
                {listing.ingredients && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800 sm:col-span-4">
                    <span className="text-slate-400 block text-[10px]">Key Ingredients</span>
                    <p className="text-slate-200 text-xs mt-0.5">{listing.ingredients}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Accessory Specs */}
          {(listing.brand || listing.model || listing.condition || listing.warranty) && (
            <div className="pt-4 border-t border-ocean-800 space-y-3">
              <h3 className="text-sm font-bold text-white">Hardware Specifications</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {listing.brand && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Brand</span>
                    <strong className="text-white">{listing.brand}</strong>
                  </div>
                )}
                {listing.model && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Model</span>
                    <strong className="text-white">{listing.model}</strong>
                  </div>
                )}
                {listing.condition && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Condition</span>
                    <strong className="text-white">{listing.condition}</strong>
                  </div>
                )}
                {listing.warranty && (
                  <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                    <span className="text-slate-400 block text-[10px]">Warranty</span>
                    <strong className="text-white">{listing.warranty}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Service Specs */}
          {listing.service_type && (
            <div className="pt-4 border-t border-ocean-800 space-y-3">
              <h3 className="text-sm font-bold text-white">Service Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">Working Days</span>
                  <strong className="text-white">{listing.working_days || 'Mon - Sat'}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">Coverage Radius</span>
                  <strong className="text-white">{listing.service_radius || 25} km</strong>
                </div>
                <div className="p-3 rounded-2xl bg-ocean-900 border border-ocean-800">
                  <span className="text-slate-400 block text-[10px]">On-Site Visit</span>
                  <strong className="text-white">{listing.home_visit ? 'Yes, Available' : 'At Facility Only'}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MORE FROM THIS SELLER */}
        {otherSellerListings.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-ocean-800">
            <div className="flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-bold text-white font-heading">
                More from {seller?.business_name || 'this Breeder'}
              </h3>
              {seller && (
                <Link
                  to={`/seller/${seller.user_id}`}
                  className="text-xs font-semibold text-cyanGlow hover:underline"
                >
                  View all items
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {otherSellerListings.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          </div>
        )}

        {/* SIMILAR CATEGORY LISTINGS */}
        {similarCategoryListings.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-ocean-800">
            <h3 className="text-lg sm:text-xl font-bold text-white font-heading">
              Similar Aquatic Listings in Dakshina Kannada & Udupi
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {similarCategoryListings.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          </div>
        )}

        {/* MODALS */}
        {isReportModalOpen && (
          <ReportModal
            targetType="LISTING"
            targetId={listing.id}
            targetName={listing.title}
            sellerId={listing.seller_id}
            sellerName={seller?.business_name}
            onClose={() => setIsReportModalOpen(false)}
          />
        )}

        {isPurchaseModalOpen && (
          <PurchaseRequestModal
            listing={listing}
            seller={seller}
            initialQuantity={quantity}
            onClose={() => setIsPurchaseModalOpen(false)}
          />
        )}

        {isAvailabilityModalOpen && (
          <AvailabilityModal
            listing={listing}
            onClose={() => setIsAvailabilityModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
};
