import React from 'react';
import { Link } from 'react-router-dom';
import { Listing } from '../../types/listing';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import {
  Heart,
  ShoppingCart,
  MapPin,
  CheckCircle2,
  Sparkles,
  Flame,
} from 'lucide-react';

import { analyticsService } from '../../services/analyticsService';

interface ProductCardProps {
  listing: Listing;
  distanceKm?: number;
  sellerName?: string;
  sellerVerified?: boolean;
  compact?: boolean;
  isSponsored?: boolean;
  promotionId?: string;
  sponsoredPlacement?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  listing,
  distanceKm,
  sellerName = 'Verified Breeder',
  sellerVerified = true,
  compact = false,
  isSponsored = false,
  promotionId,
  sponsoredPlacement = 'MARKETPLACE',
}) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const isLiked = isInWishlist(listing.id);
  const hasDiscount =
    listing.original_price && listing.original_price > listing.selling_price;
  const discountPct = hasDiscount
    ? Math.round(
        ((listing.original_price! - listing.selling_price) /
          listing.original_price!) *
          100
      )
    : 0;

  const isOutOfStock = listing.stock_quantity <= 0;
  const isLowStock = listing.stock_quantity > 0 && listing.stock_quantity <= 3;
  const primaryImage =
    listing.images?.[0] || '/assets/other ornamental fishes.jpg';

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(listing.id);
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock) {
      addToCart(listing.id, 1);
    }
  };

  const handleCardClick = () => {
    if (isSponsored && promotionId) {
      analyticsService.trackPromotionClick(
        promotionId,
        listing.id,
        listing.seller_id,
        sponsoredPlacement
      );
    }
  };

  return (
    <Link
      to={`/product/${listing.id}`}
      onClick={handleCardClick}
      className={`group relative rounded-2xl sm:rounded-3xl glass-panel ${
        isSponsored
          ? 'border-amber-500/50 hover:border-amber-400 bg-ocean-950/90 shadow-glow-amber/20'
          : 'border-ocean-700/80 hover:border-cyanGlow/60'
      } transition-all duration-300 transform hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-cyan-950/40 select-none ${
        compact ? 'p-0' : ''
      }`}
    >
      {/* Product Image Box */}
      <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full bg-ocean-900 overflow-hidden">
        <img
          src={primaryImage}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/90 via-ocean-950/20 to-transparent" />

        {/* Top Badges (Sponsored / Boosted / Discount / Stock) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {isSponsored && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-ocean-950 shadow-md border border-amber-300/40 backdrop-blur-md">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>Sponsored</span>
            </span>
          )}

          {listing.is_boosted && !isSponsored && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/90 text-ocean-950 shadow-md backdrop-blur-md">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>Boosted</span>
            </span>
          )}

          {hasDiscount && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-600 text-white shadow-md backdrop-blur-md">
              <Flame className="w-3 h-3 fill-current" />
              <span>{discountPct}% OFF</span>
            </span>
          )}

          {isOutOfStock ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-600 backdrop-blur-md">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950/90 text-amber-300 border border-amber-500/50 backdrop-blur-md animate-pulse">
              Only {listing.stock_quantity} left
            </span>
          ) : null}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all z-10 ${
            isLiked
              ? 'bg-rose-500 text-white shadow-glow-rose'
              : 'bg-ocean-950/70 hover:bg-ocean-900 text-slate-300 hover:text-rose-400 border border-ocean-700/80'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        {/* Distance Pill if available */}
        {distanceKm !== undefined && (
          <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-ocean-950/85 border border-ocean-700/80 text-[10px] font-semibold text-cyanGlow flex items-center gap-1 backdrop-blur-md">
            <MapPin className="w-3 h-3 text-cyanGlow" />
            <span>{distanceKm} km away</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Seller & Verification */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 gap-1">
            <div className="flex items-center gap-1 truncate">
              <span className="truncate font-medium hover:text-white">
                {sellerName}
              </span>
              {sellerVerified && (
                <span title="Verified Seller" className="inline-flex">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-500 flex-shrink-0">
              {listing.locality || listing.taluk || 'DK / Udupi'}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyanGlow transition-colors font-heading line-clamp-2 leading-snug">
            {listing.title}
          </h3>

          {/* Strain / Unit description */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {listing.strain && (
              <span className="text-[10px] bg-ocean-900 text-cyanGlow/90 px-1.5 py-0.2 rounded border border-aqua-500/20 font-medium">
                {listing.strain}
              </span>
            )}
            <span className="text-[10px] text-slate-400">
              {UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}
            </span>
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="pt-2 border-t border-ocean-800/80 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-extrabold text-white font-mono">
                ₹{listing.selling_price.toLocaleString('en-IN')}
              </span>
              {hasDiscount && (
                <span className="text-[11px] text-slate-500 line-through font-mono">
                  ₹{listing.original_price?.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <span className="text-[9px] text-slate-400 block -mt-0.5">
              Direct Breeder Price
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCartClick}
            disabled={isOutOfStock}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md ${
              isOutOfStock
                ? 'bg-ocean-850 text-slate-500 border border-ocean-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 shadow-glow-cyan/40 hover:scale-105'
            }`}
            title="Add to Cart"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Add</span>
          </button>
        </div>
      </div>
    </Link>
  );
};
