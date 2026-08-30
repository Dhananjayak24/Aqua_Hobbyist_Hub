import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { analyticsService } from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { useToast } from '../../context/ToastContext';
import { Sparkles, X, CheckCircle2 } from 'lucide-react';

interface DemandModalProps {
  initialKeyword?: string;
  initialCategoryId?: string;
  initialSpeciesId?: string;
  onClose: () => void;
}

export const DemandModal: React.FC<DemandModalProps> = ({
  initialKeyword = '',
  initialCategoryId = 'cat_fish',
  initialSpeciesId,
  onClose,
}) => {
  const { user } = useAuth();
  const { selectedLocation } = useLocation();
  const { showToast } = useToast();

  const categories = dbService.getCategories();
  const speciesList = dbService.getSpecies();

  const [productName, setProductName] = useState<string>(initialKeyword);
  const [categoryId, setCategoryId] = useState<string>(initialCategoryId);
  const [speciesId, setSpeciesId] = useState<string>(initialSpeciesId || '');
  const [quantity, setQuantity] = useState<number>(2);
  const [minBudget, setMinBudget] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [taluk, setTaluk] = useState<string>(selectedLocation.taluk || 'Mangalore');
  const [locality, setLocality] = useState<string>(selectedLocation.locality || '');
  const [description, setDescription] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!productName.trim()) {
      showToast({
        type: 'error',
        title: 'Product Name Required',
        message: 'Please tell us what fish, plant, or supply you are looking for.',
      });
      return;
    }

    dbService.createDemandRequest({
      buyer_id: user?.id,
      buyer_name: user?.name,
      buyer_phone: user?.phone,
      buyer_email: user?.email,
      product_name: productName.trim(),
      category_id: categoryId,
      species_id: speciesId || undefined,
      species_name: speciesList.find((s) => s.id === speciesId)?.name,
      quantity_wanted: quantity,
      min_budget: minBudget ? Number(minBudget) : undefined,
      max_budget: maxBudget ? Number(maxBudget) : undefined,
      district: selectedLocation.district || 'Dakshina Kannada',
      taluk,
      locality: locality.trim() || undefined,
      description: description.trim() || undefined,
    });

    analyticsService.trackDemandRequest({
      productName: productName.trim(),
      categoryId,
      speciesId: speciesId || undefined,
      quantity,
      taluk,
      minBudget: minBudget ? Number(minBudget) : undefined,
      maxBudget: maxBudget ? Number(maxBudget) : undefined,
    });

    setIsSubmitted(true);
    showToast({
      type: 'success',
      title: 'Demand Request Broadcasted! 🌟',
      message: `Coastal breeders around ${taluk} will see your interest on the Demand Radar.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg glass-panel-glow border-ocean-700 rounded-3xl p-5 sm:p-7 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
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
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-cyanGlow bg-aqua-950 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
                  Broadcast Unmet Demand
                </span>
                <span className="text-xs text-slate-400 font-mono">Coastal Radar</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1">
                "I Want This" — Request Fish or Supplies
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Can't find a specific strain, live culture, or custom aquarium tank in Kudla? Let local breeders know!
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                What item or strain are you looking for? *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Blue Dragon Guppy, Tissue Culture Monte Carlo, High Grade Red Bee Shrimp"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full p-3 rounded-xl glass-input text-xs sm:text-sm font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category:</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Species (if fish):</label>
                <select
                  value={speciesId}
                  onChange={(e) => setSpeciesId(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                >
                  <option value="">General / Other</option>
                  {speciesList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity:</label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Min Budget (₹):</label>
                <input
                  type="number"
                  placeholder="300"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Max Budget (₹):</label>
                <input
                  type="number"
                  placeholder="800"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs font-mono"
                />
              </div>
            </div>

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
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Town / Locality:</label>
                <input
                  type="text"
                  placeholder="e.g. Manipal, Darbe"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Description / Breeding Preferences (Optional):
              </label>
              <textarea
                rows={2}
                placeholder="Mention desired age, male/female ratio, water parameters, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs sm:text-sm shadow-glow-cyan transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Submit Demand Request</span>
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4 py-3">
            <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Demand Request Logged!</h3>
              <p className="text-xs text-slate-300">
                Your request for <strong className="text-cyanGlow">"{productName}"</strong> has been aggregated for breeders in {taluk}.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 font-semibold text-xs border border-ocean-700"
            >
              Back to Marketplace
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
