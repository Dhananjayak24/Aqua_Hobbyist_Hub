import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { analyticsService } from '../../services/analyticsService';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
  Store,
} from 'lucide-react';

export const CartPage: React.FC = () => {
  const {
    cartItems,
    cartCount,
    cartTotal,
    sellerGroups,
    updateQuantity,
    removeFromCart,
    clearCart,
    trackCartView,
  } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    trackCartView();
  }, [trackCartView]);

  const handleCheckoutRequest = () => {
    analyticsService.track('BUY_NOW', {
      metadata: {
        total_items: cartCount,
        total_value: cartTotal,
        seller_groups_count: sellerGroups.length,
      },
    });

    showToast({
      type: 'info',
      title: 'Checkout & Purchase Inquiries — Unlocking in Phase 4',
      message: 'Direct automated seller reservation requests and multi-seller checkout workflows are scheduled for Phase 4.',
    });
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-ocean-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aqua-950/80 border border-aqua-500/30 text-cyanGlow text-xs font-bold mb-2">
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Purchase Staging</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
              Shopping Cart
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Review your selections grouped by local farm & seller for convenient pickup or delivery
            </p>
          </div>

          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Cart</span>
            </button>
          )}
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Multi-Seller Grouped Items */}
            <div className="lg:col-span-8 space-y-6">
              {sellerGroups.map((group) => (
                <div
                  key={group.seller.user_id}
                  className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl"
                >
                  {/* Seller Header */}
                  <div className="p-4 sm:px-6 bg-ocean-900/90 border-b border-ocean-800 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-cyanGlow" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/seller/${group.seller.user_id}`}
                            className="font-bold text-sm text-white hover:text-cyanGlow transition-colors"
                          >
                            {group.seller.business_name}
                          </Link>
                          {group.seller.status === 'APPROVED' && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-cyanGlow" />
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          📍 {group.seller.locality}, {group.seller.taluk}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Seller Subtotal</span>
                      <span className="text-sm font-mono font-bold text-cyanGlow">
                        ₹{group.subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Items List for this Seller */}
                  <div className="p-4 sm:p-6 divide-y divide-ocean-800/60">
                    {group.items.map((item) => {
                      const listing = item.listing!;
                      return (
                        <div
                          key={item.id}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-ocean-900 border border-ocean-800 flex-shrink-0">
                              <img
                                src={listing.images?.[0] || '/assets/other ornamental fishes.jpg'}
                                alt={listing.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="space-y-1">
                              <Link
                                to={`/product/${listing.id}`}
                                className="text-xs sm:text-sm font-bold text-white hover:text-cyanGlow line-clamp-1"
                              >
                                {listing.title}
                              </Link>
                              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                <span>{UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}</span>
                                <span>•</span>
                                <span className="text-cyanGlow font-mono font-semibold">
                                  ₹{listing.selling_price} each
                                </span>
                              </div>
                              {listing.stock_quantity <= 3 && (
                                <span className="text-[10px] text-amber-400">
                                  Only {listing.stock_quantity} left in stock
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Quantity and Price */}
                          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                            {/* Quantity Controls */}
                            <div className="flex items-center rounded-xl bg-ocean-900 border border-ocean-700">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="p-1.5 text-slate-400 hover:text-white"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-3 py-1 text-xs font-mono font-bold text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={item.quantity >= listing.stock_quantity}
                                className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Item Subtotal */}
                            <span className="text-sm font-mono font-bold text-white sm:w-20 text-right">
                              ₹{(listing.selling_price * item.quantity).toLocaleString('en-IN')}
                            </span>

                            {/* Remove button */}
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="p-2 rounded-xl bg-ocean-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column: Order Summary Card */}
            <div className="lg:col-span-4 space-y-4">
              <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5 sticky top-24 shadow-2xl">
                <h2 className="text-lg font-bold text-white font-heading">
                  Order Summary
                </h2>

                <div className="space-y-2.5 text-xs text-slate-300 pb-4 border-b border-ocean-800">
                  <div className="flex justify-between">
                    <span>Total Items:</span>
                    <strong className="text-white font-mono">{cartCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Different Sellers:</span>
                    <strong className="text-white font-mono">{sellerGroups.length}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Marketplace Platform Fee:</span>
                    <strong className="text-emerald-400 font-mono">₹0 (Free)</strong>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-sm font-bold text-white">Estimated Total:</span>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-white font-mono">
                      ₹{cartTotal.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-slate-400 block">Direct Breeder Price</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckoutRequest}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm shadow-glow-cyan transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Place Purchase Request</span>
                </button>

                <div className="p-3.5 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-2 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5 text-cyanGlow font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Coastal Hobbyist Guarantee</span>
                  </div>
                  <p>
                    All items are stocked by verified breeders in Dakshina Kannada & Udupi. Arrange direct pickup or coastal delivery with each seller.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Empty Cart State */
          <div className="p-12 rounded-3xl glass-panel border border-ocean-700/80 text-center space-y-4 py-20">
            <div className="w-16 h-16 rounded-3xl bg-ocean-900 border border-ocean-700 flex items-center justify-center mx-auto text-cyanGlow">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white font-heading">
                Your cart is empty
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
                Explore high-grade show fish, tanks, live plants, and feeds from verified breeders near you.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan"
              >
                <span>Browse Marketplace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
