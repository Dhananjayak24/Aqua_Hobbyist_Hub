import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { analyticsService } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { useToast } from '../../context/ToastContext';
import { Listing, UNIT_TYPE_LABELS } from '../../types/listing';
import { SellerProfile } from '../../types/seller';
import { PurchaseRequest } from '../../types/purchaseRequest';
import {
  X,
  Send,
  MessageCircle,
  Phone,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

interface PurchaseRequestModalProps {
  listing: Listing;
  seller?: SellerProfile;
  initialQuantity?: number;
  onClose: () => void;
}

export const PurchaseRequestModal: React.FC<PurchaseRequestModalProps> = ({
  listing,
  seller,
  initialQuantity = 1,
  onClose,
}) => {
  const { user } = useAuth();
  const { selectedLocation } = useLocation();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState<number>(initialQuantity);
  const [message, setMessage] = useState<string>(
    `Hi! I found your listing for "${listing.title}" on Aqua Hobbyists Kudla. I'm interested in purchasing ${initialQuantity} ${
      UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type
    }. Are these currently available for pickup or delivery?`
  );
  const [taluk, setTaluk] = useState<string>(
    selectedLocation.taluk && selectedLocation.taluk !== 'ALL' ? selectedLocation.taluk : 'Mangalore'
  );
  const [locality, setLocality] = useState<string>(
    selectedLocation.locality && !selectedLocation.is_all && !selectedLocation.locality.startsWith('All ')
      ? selectedLocation.locality
      : ''
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdRequest, setCreatedRequest] = useState<PurchaseRequest | null>(null);

  const priceAtRequest = listing.selling_price;
  const originalPrice = listing.original_price;
  const maxStock = listing.stock_quantity || 1;
  const estimatedTotal = priceAtRequest * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast({
        type: 'warning',
        title: 'Sign In Required',
        message: 'Please sign in or create an account to send a purchase request to local breeders.',
      });
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (quantity <= 0 || quantity > maxStock) {
      showToast({
        type: 'error',
        title: 'Invalid Quantity',
        message: `Please select a quantity between 1 and ${maxStock}.`,
      });
      return;
    }

    // Revalidate listing status
    const currentListing = dbService.getListingById(listing.id);
    if (!currentListing || currentListing.status !== 'APPROVED' || currentListing.stock_quantity < quantity) {
      showToast({
        type: 'error',
        title: 'Stock Changed',
        message: 'Sorry, this listing is no longer available in the requested quantity.',
      });
      onClose();
      return;
    }

    setIsSubmitting(true);

    try {
      const newReq = dbService.createPurchaseRequest({
        listing_id: listing.id,
        seller_id: listing.seller_id,
        seller_name: seller?.business_name || listing.seller_id,
        seller_phone: seller?.phone,
        buyer_id: user.id,
        buyer_name: user.name || 'Hobbyist Buyer',
        buyer_phone: user.phone,
        buyer_email: user.email,
        product_title: listing.title,
        product_image: listing.images?.[0] || '/assets/other ornamental fishes.jpg',
        category_id: listing.category_id,
        species_id: listing.species_id,
        variety_id: listing.variety_id,
        unit_type: listing.unit_type,
        quantity,
        price_at_request: priceAtRequest,
        original_price_at_request: originalPrice,
        discount_at_request: originalPrice ? Math.round(((originalPrice - priceAtRequest) / originalPrice) * 100) : 0,
        buyer_location_id: selectedLocation.locality,
        buyer_district: selectedLocation.district || 'Dakshina Kannada',
        buyer_taluk: taluk,
        buyer_locality: locality.trim() || undefined,
        buyer_message: message.trim() || undefined,
      });

      // Track purchase request created event
      analyticsService.trackPurchaseRequestCreated({
        purchaseRequestId: newReq.id,
        productId: listing.id,
        sellerId: listing.seller_id,
        categoryId: listing.category_id,
        speciesId: listing.species_id,
        varietyId: listing.variety_id,
        price: priceAtRequest,
        quantity,
        taluk,
      });

      setCreatedRequest(newReq);
      showToast({
        type: 'success',
        title: 'Request Sent! 🐟',
        message: `Your inquiry #${newReq.public_request_id} has been submitted to ${seller?.business_name || 'the breeder'}.`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: 'Unable to send purchase request. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    if (!createdRequest) return;
    const phone = seller?.phone || '9880000002';
    const text = encodeURIComponent(
      `Hi! I found your listing for "${listing.title}" on Aqua Hobbyists Kudla. I submitted purchase request #${createdRequest.public_request_id} for ${quantity} ${
        UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type
      } at ₹${priceAtRequest}/unit. Is it currently available for pickup/delivery?`
    );

    analyticsService.trackWhatsAppClick({
      sellerId: listing.seller_id,
      productId: listing.id,
      purchaseRequestId: createdRequest.id,
      source: 'PURCHASE_REQUEST_MODAL',
    });

    window.open(`https://wa.me/91${phone}?text=${text}`, '_blank');
  };

  const handleCall = () => {
    if (!createdRequest) return;
    const phone = seller?.phone || '9880000002';

    analyticsService.trackSellerPhoneClick({
      sellerId: listing.seller_id,
      productId: listing.id,
      purchaseRequestId: createdRequest.id,
    });

    window.open(`tel:${phone}`, '_self');
  };

  return (
    <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg glass-panel-glow border-ocean-700 rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-white bg-ocean-900/60 hover:bg-ocean-800 border border-ocean-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {!createdRequest ? (
          /* FORM VIEW */
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
                  Direct Breeder Intent
                </span>
                <span className="text-xs text-slate-400 font-mono">Zero Commission</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                Send Purchase Request
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Connect directly with the breeder. No advance payments required on platform.
              </p>
            </div>

            {/* Product Summary Card */}
            <div className="p-3.5 rounded-2xl bg-ocean-900/80 border border-ocean-700/80 flex items-center gap-3">
              <img
                src={listing.images?.[0] || '/assets/other ornamental fishes.jpg'}
                alt=""
                className="w-16 h-16 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-white text-sm truncate">{listing.title}</h4>
                <p className="text-xs text-slate-400">
                  Seller: <strong className="text-slate-200">{seller?.business_name || 'Verified Breeder'}</strong>
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-extrabold text-cyanGlow font-mono">
                    ₹{priceAtRequest.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    / {UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-ocean-800 text-slate-300 ml-auto font-mono">
                    Stock: {maxStock} available
                  </span>
                </div>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-200">
                  Quantity ({UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}):
                </label>
                <span className="font-mono text-cyanGlow font-bold">
                  Total Snapshot: ₹{estimatedTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-xl bg-ocean-900 border border-ocean-700 text-white font-bold text-lg disabled:opacity-40 hover:bg-ocean-850"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxStock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(maxStock, Number(e.target.value) || 1)))}
                  className="w-24 text-center py-2 rounded-xl glass-input text-base font-bold font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  disabled={quantity >= maxStock}
                  className="w-10 h-10 rounded-xl bg-ocean-900 border border-ocean-700 text-white font-bold text-lg disabled:opacity-40 hover:bg-ocean-850"
                >
                  +
                </button>
                <span className="text-xs text-slate-400">
                  Max available: {maxStock}
                </span>
              </div>
            </div>

            {/* Coarse Location Selector */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Taluk:</label>
                <select
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                >
                  <option value="Mangalore">Mangalore</option>
                  <option value="Udupi">Udupi</option>
                  <option value="Puttur">Puttur</option>
                  <option value="Bantwal">Bantwal</option>
                  <option value="Kundapura">Kundapura</option>
                  <option value="Karkala">Karkala</option>
                  <option value="Belthangady">Belthangady</option>
                  <option value="Sullia">Sullia</option>
                  <option value="Moodbidri">Moodbidri</option>
                  <option value="Mulki">Mulki</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Town / Locality:</label>
                <input
                  type="text"
                  placeholder="e.g. Kadri, Manipal, Darbe"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            {/* Optional Note / Message */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Message to Breeder (Optional):
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs placeholder:text-slate-500"
                placeholder="Ask about live health, feeding schedule, collection time..."
              />
            </div>

            {/* Privacy & Safe Commerce Banner */}
            <div className="p-3 rounded-2xl bg-ocean-900/60 border border-ocean-800 text-[11px] text-slate-300 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-cyanGlow flex-shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Privacy Protected:</strong> The breeder only receives your coarse taluk and desired quantities. Never transfer money in advance without inspecting live specimens in person.
              </span>
            </div>

            {/* Submit Action */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-3 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 font-semibold text-xs border border-ocean-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-2/3 py-3 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs sm:text-sm shadow-glow-cyan transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting...' : 'Send Purchase Request'}</span>
              </button>
            </div>
          </form>
        ) : (
          /* CONFIRMATION / CONNECT VIEW */
          <div className="text-center space-y-5 py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-950/50">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-mono text-cyanGlow font-bold">
                Request ID: #{createdRequest.public_request_id}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white font-heading mt-1">
                Request Sent! 🐟
              </h3>
              <p className="text-xs text-slate-300 max-w-sm mx-auto mt-1">
                Your purchase request has been submitted to <strong className="text-white">{seller?.business_name || 'the breeder'}</strong>.
              </p>
            </div>

            {/* Request Summary */}
            <div className="p-4 rounded-2xl bg-ocean-900/90 border border-ocean-700 text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-ocean-800 pb-2">
                <span className="text-slate-400">Item:</span>
                <span className="font-semibold text-white truncate max-w-[200px]">{listing.title}</span>
              </div>
              <div className="flex justify-between border-b border-ocean-800 pb-2">
                <span className="text-slate-400">Quantity:</span>
                <span className="font-mono font-bold text-white">
                  {quantity} {UNIT_TYPE_LABELS[listing.unit_type] || listing.unit_type}
                </span>
              </div>
              <div className="flex justify-between border-b border-ocean-800 pb-2">
                <span className="text-slate-400">Price Snapshot:</span>
                <span className="font-mono font-extrabold text-cyanGlow">
                  ₹{estimatedTotal.toLocaleString('en-IN')} (@ ₹{priceAtRequest}/unit)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Location:</span>
                <span className="text-slate-200">{taluk}, Dakshina Kannada</span>
              </div>
            </div>

            {/* Direct Contact Actions */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>WhatsApp Breeder with Request #{createdRequest.public_request_id}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCall}
                  className="py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-cyanGlow border border-cyanGlow/40 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Breeder</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/account/requests/${createdRequest.id}`);
                  }}
                  className="py-2.5 rounded-xl bg-aqua-500/20 hover:bg-aqua-500/30 text-cyanGlow border border-aqua-500/40 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>View Timeline</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
