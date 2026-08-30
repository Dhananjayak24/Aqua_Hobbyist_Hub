import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { ProductCard } from '../../components/common/ProductCard';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (listingId: string) => {
    addToCart(listingId, 1);
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-ocean-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-bold mb-2">
              <Heart className="w-3.5 h-3.5 fill-current text-rose-500" />
              <span>Saved Items</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
              My Wishlist
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Keep track of live batches, rare fish and gear you want to buy
            </p>
          </div>

          <span className="text-xs font-mono font-bold text-cyanGlow px-3 py-1.5 rounded-xl bg-ocean-900 border border-ocean-700">
            {wishlistItems.length} Saved Product{wishlistItems.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Wishlist Items Grid */}
        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {wishlistItems.map((item) => {
              if (!item.listing) return null;
              return (
                <div key={item.id} className="relative group">
                  <ProductCard listing={item.listing} />
                  
                  {/* Overlay Action Bar for Move to Cart & Remove */}
                  <div className="mt-2 flex items-center justify-between gap-2 px-1">
                    <button
                      type="button"
                      onClick={() => handleMoveToCart(item.listing_id)}
                      disabled={item.listing.stock_quantity <= 0}
                      className="flex-1 py-1.5 rounded-xl bg-aqua-500/20 hover:bg-aqua-500/30 text-cyanGlow border border-aqua-500/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Move to Cart</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.listing_id)}
                      className="p-1.5 rounded-xl bg-ocean-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-ocean-800 transition-all"
                      title="Remove from Wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-700/80 text-center space-y-4 py-20">
            <div className="w-16 h-16 rounded-3xl bg-ocean-900 border border-ocean-700 flex items-center justify-center mx-auto text-rose-400">
              <Heart className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white font-heading">
                Your wishlist is empty
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
                Browse our local marketplace and tap the heart icon on any fish, food, or accessory to save it here.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan"
              >
                <span>Explore Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
