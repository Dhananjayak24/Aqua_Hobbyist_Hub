import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { analyticsService } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { useToast } from '../../context/ToastContext';
import { Listing } from '../../types/listing';
import { Bell, X, CheckCircle2 } from 'lucide-react';

interface AvailabilityModalProps {
  listing: Listing;
  onClose: () => void;
}

export const AvailabilityModal: React.FC<AvailabilityModalProps> = ({ listing, onClose }) => {
  const { user } = useAuth();
  const { selectedLocation } = useLocation();
  const { showToast } = useToast();

  const [quantity, setQuantity] = useState<number>(1);
  const [maxBudget, setMaxBudget] = useState<string>(String(listing.selling_price || ''));
  const [taluk, setTaluk] = useState<string>(selectedLocation.taluk || 'Mangalore');
  const [locality, setLocality] = useState<string>(selectedLocation.locality || '');
  const [note, setNote] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    dbService.createAvailabilityRequest({
      buyer_id: user?.id,
      buyer_name: user?.name,
      buyer_phone: user?.phone,
      buyer_email: user?.email,
      listing_id: listing.id,
      product_title: listing.title,
      species_id: listing.species_id,
      variety_id: listing.variety_id,
      category_id: listing.category_id,
      district: selectedLocation.district || 'Dakshina Kannada',
      taluk,
      locality,
      quantity_wanted: quantity,
      max_budget: maxBudget ? Number(maxBudget) : undefined,
      note: note.trim() || undefined,
    });

    analyticsService.trackAvailabilityRequest({
      productId: listing.id,
      productTitle: listing.title,
      speciesId: listing.species_id,
      quantity,
      taluk,
      maxBudget: maxBudget ? Number(maxBudget) : undefined,
    });

    setIsSubmitted(true);
    showToast({
      type: 'success',
      title: 'Restock Alert Subscribed! 🔔',
      message: `We'll alert you when "${listing.title}" is restocked in ${taluk}.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-md glass-panel-glow border-ocean-700 rounded-3xl p-5 sm:p-7 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-white bg-ocean-900/60 hover:bg-ocean-800 border border-ocean-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-amber-400 bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                  Stock Alert
                </span>
              </div>
              <h2 className="text-xl font-bold text-white font-heading mt-1">
                Notify Me When Available
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Subscribe to be notified as soon as local breeders restock this item.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-1">
              <strong className="text-xs text-white block truncate">{listing.title}</strong>
              <span className="text-[11px] text-slate-400 font-mono">
                Listed Price: ₹{listing.selling_price} / {listing.unit_type}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity Wanted:</label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Max Budget (₹/unit):</label>
                <input
                  type="number"
                  placeholder="e.g. 600"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Taluk:</label>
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
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Locality:</label>
                <input
                  type="text"
                  placeholder="e.g. Kadri"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Note (Optional):</label>
              <textarea
                rows={2}
                placeholder="Specific size, grade, or collection preferences..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-ocean-950 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Bell className="w-4 h-4 fill-current" />
              <span>Notify Me When Restocked</span>
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4 py-3">
            <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Subscribed to Stock Alerts!</h3>
              <p className="text-xs text-slate-300">
                You will be notified in your Notification Center once this specimen is restocked in {taluk}.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 font-semibold text-xs border border-ocean-700"
            >
              Close
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
