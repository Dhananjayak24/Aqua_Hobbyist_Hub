import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Listing, ListingUnitType, UNIT_TYPE_LABELS } from '../../types/listing';
import { ProductCard } from '../../components/common/ProductCard';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Plus,
  Trash2,
  Info,
  Save,
  Upload,
  Loader2,
  Layers,
} from 'lucide-react';

export const ListingFormPage: React.FC = () => {
  const { id: paramId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const id = paramId || searchParams.get('edit') || undefined;
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const seller = user ? dbService.getSellerByUserId(user.id) : undefined;
  const categories = dbService.getCategories();
  const speciesList = dbService.getSpecies();
  const locations = dbService.getActiveLocations();

  const isEditing = Boolean(id);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form State
  const [categoryId, setCategoryId] = useState<string>('cat_fish');
  const [speciesId, setSpeciesId] = useState<string>('sp_01');
  const [varietyId, setVarietyId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [unitType, setUnitType] = useState<ListingUnitType>('PAIR');
  const [sellingPrice, setSellingPrice] = useState<string>('');
  const [originalPrice, setOriginalPrice] = useState<string>('');
  const [stockQuantity, setStockQuantity] = useState<string>('5');
  
  // Media
  const [images, setImages] = useState<string[]>(['/assets/guppy.jpg']);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [customImageUrl, setCustomImageUrl] = useState<string>('');

  // Location & Logistics
  const [locationId, setLocationId] = useState<string>(seller?.location_id || 'loc_dk_01');
  const [pickupAvailable, setPickupAvailable] = useState<boolean>(true);
  const [deliveryAvailable, setDeliveryAvailable] = useState<boolean>(true);

  // Specifics
  const [strain, setStrain] = useState<string>('');
  const [gender, setGender] = useState<string>('Pair');
  const [age, setAge] = useState<string>('3 Months');
  const [size] = useState<string>('Medium');
  const [grade] = useState<string>('Show Grade');
  const [waterType, setWaterType] = useState<string>('FRESHWATER');
  const [temperature, setTemperature] = useState<string>('24°C - 28°C');
  const [ph, setPh] = useState<string>('7.0 - 7.5');
  const [hardness] = useState<string>('6 - 12 dGH');
  const [diet] = useState<string>('Micro Pellets & Live Feeds');

  // Food / Gear / Plants / Services
  const [brand, setBrand] = useState<string>('');
  const [foodType] = useState<string>('Granules');
  const [weight, setWeight] = useState<string>('100g');
  const [proteinPct] = useState<string>('45%');
  const [ingredients] = useState<string>('');
  const [model, setModel] = useState<string>('');
  const [condition, setCondition] = useState<'NEW' | 'USED'>('NEW');
  const [warranty] = useState<string>('6 Months');
  const [difficulty] = useState<'EASY' | 'MODERATE' | 'ADVANCED' | undefined>('EASY');
  const [serviceType, setServiceType] = useState<string>('Tank Cleaning');
  const [serviceRadius, setServiceRadius] = useState<number>(25);

  const [existingListing, setExistingListing] = useState<Listing | null>(null);

  // Load existing listing if editing (with cloud sync fallback)
  useEffect(() => {
    if (!id) return;

    const hydrate = (existing: Listing) => {
      setExistingListing(existing);
      setCategoryId(existing.category_id);
      if (existing.species_id) setSpeciesId(existing.species_id);
      if (existing.variety_id) setVarietyId(existing.variety_id);
      setTitle(existing.title);
      setDescription(existing.description);
      setUnitType(existing.unit_type);
      setSellingPrice(String(existing.selling_price));
      if (existing.original_price) setOriginalPrice(String(existing.original_price));
      setStockQuantity(String(existing.stock_quantity));
      if (existing.images) setImages(existing.images);
      if (existing.video_url) setVideoUrl(existing.video_url);
      setLocationId(existing.location_id);
      setPickupAvailable(existing.pickup_available);
      setDeliveryAvailable(existing.delivery_available);
      if (existing.strain) setStrain(existing.strain);
      if (existing.water_type) setWaterType(existing.water_type);
      if (existing.temperature) setTemperature(existing.temperature);
      if (existing.ph) setPh(existing.ph);
      if (existing.brand) setBrand(existing.brand);
      if (existing.model) setModel(existing.model);
      if (existing.service_type) setServiceType(existing.service_type);
    };

    const existing = dbService.getListingById(id);
    if (existing) {
      hydrate(existing);
    } else {
      dbService.syncWithSupabase().then(() => {
        const synced = dbService.getListingById(id);
        if (synced) hydrate(synced);
      }).catch(() => {});
    }
  }, [id]);

  const selectedLoc = locations.find((l) => l.id === locationId);

  const previewListing: Listing = {
    id: id || 'preview_listing',
    seller_id: user?.id || 'usr_seller_001',
    category_id: categoryId,
    species_id: categoryId === 'cat_fish' ? speciesId : undefined,
    variety_id: varietyId || undefined,
    title: title || 'Title of your product listing',
    description: description || 'Detailed product description will appear here.',
    selling_price: Number(sellingPrice) || 0,
    original_price: originalPrice ? Number(originalPrice) : undefined,
    stock_quantity: Number(stockQuantity) || 0,
    unit_type: unitType,
    images: images.length > 0 ? images : ['/assets/other ornamental fishes.jpg'],
    video_url: videoUrl || undefined,
    location_id: locationId,
    district: selectedLoc?.district || 'Dakshina Kannada',
    taluk: selectedLoc?.taluk || 'Mangalore',
    locality: selectedLoc?.locality || 'Kadri',
    latitude: selectedLoc?.latitude || 12.8752,
    longitude: selectedLoc?.longitude || 74.8560,
    pickup_available: pickupAvailable,
    delivery_available: deliveryAvailable,
    strain: strain || undefined,
    gender: gender || undefined,
    age: age || undefined,
    size: size || undefined,
    grade: grade || undefined,
    water_type: waterType || undefined,
    temperature: temperature || undefined,
    ph: ph || undefined,
    hardness: hardness || undefined,
    diet: diet || undefined,
    brand: brand || undefined,
    food_type: foodType || undefined,
    weight: weight || undefined,
    protein_pct: proteinPct || undefined,
    ingredients: ingredients || undefined,
    model: model || undefined,
    condition: condition || undefined,
    warranty: warranty || undefined,
    difficulty: difficulty || undefined,
    service_type: serviceType || undefined,
    service_radius: serviceRadius || undefined,
    status: 'PENDING_REVIEW',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setIsUploadingImage(true);

    const res = await StorageService.uploadImage(file, {
      bucket: 'listing-media',
      sellerId: user?.id,
      listingId: id,
    });

    setIsUploadingImage(false);

    if (res.success && res.url) {
      setImages((prev) => {
        // If only placeholder was there, replace it
        if (prev.length === 1 && prev[0] === '/assets/other ornamental fishes.jpg') {
          return [res.url!];
        }
        return [...prev, res.url!];
      });
      showToast({
        type: 'success',
        title: 'Photo Uploaded! 📸',
        message: 'Your product image has been optimized (WebP) and uploaded to cloud storage.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: res.error || 'Failed to upload photo. Please check image format.',
      });
    }

    // Reset input
    e.target.value = '';
  };

  const handleAddPresetImage = (url: string) => {
    if (!images.includes(url)) {
      setImages([...images, url]);
    }
  };

  const handleAddCustomImage = () => {
    if (customImageUrl.trim() && !images.includes(customImageUrl.trim())) {
      setImages([...images, customImageUrl.trim()]);
      setCustomImageUrl('');
    }
  };

  const handleRemoveImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated.length > 0 ? updated : ['/assets/other ornamental fishes.jpg']);
  };

  const handleSaveListing = async (submitForReview: boolean = true) => {
    if (isSubmitting) return;

    if (!title.trim()) {
      showToast({ type: 'error', title: 'Title Required', message: 'Please enter a product title.' });
      setCurrentStep(2);
      return;
    }

    if (!description.trim()) {
      showToast({ type: 'error', title: 'Description Required', message: 'Please provide a product description.' });
      setCurrentStep(2);
      return;
    }

    const sPrice = Number(sellingPrice);
    if (!sellingPrice || isNaN(sPrice) || sPrice <= 0) {
      showToast({ type: 'error', title: 'Invalid Selling Price', message: 'Please enter a valid positive selling price.' });
      setCurrentStep(3);
      return;
    }

    if (originalPrice.trim()) {
      const oPrice = Number(originalPrice);
      if (isNaN(oPrice) || oPrice <= 0) {
        showToast({ type: 'error', title: 'Invalid Original Price', message: 'Original price must be a positive number.' });
        setCurrentStep(3);
        return;
      }
      if (oPrice < sPrice) {
        showToast({
          type: 'error',
          title: 'Pricing Conflict',
          message: `Original price (₹${oPrice}) cannot be lower than the selling price (₹${sPrice}).`,
        });
        setCurrentStep(3);
        return;
      }
    }

    const stock = Number(stockQuantity);
    if (stockQuantity.trim() && (isNaN(stock) || stock < 0)) {
      showToast({ type: 'error', title: 'Invalid Stock', message: 'Stock quantity cannot be a negative number.' });
      setCurrentStep(3);
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing && id) {
        const result = await dbService.saveListingWithChangeCheckAsync(id, {
          ...previewListing,
          status: submitForReview ? 'PENDING_REVIEW' : previewListing.status,
        });

        if (!result.success) {
          showToast({
            type: 'error',
            title: 'Cloud Sync Failed',
            message: result.error
              ? `Could not save listing to server: ${result.error}`
              : 'Could not save listing to server. Please check connection and try again.',
          });
          return;
        }

        showToast({
          type: 'success',
          title: result.statusChanged ? 'Submitted for Review' : 'Listing Updated',
          message: result.message,
        });

        navigate('/seller/listings');
        return;
      }

      const listingToSave: Listing = {
        ...previewListing,
        id: `lst_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        seller_id: user?.id || 'usr_seller_001',
        status: submitForReview ? 'PENDING_REVIEW' : 'DRAFT',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const saveRes = await dbService.saveListingAsync(listingToSave);
      if (!saveRes.success) {
        showToast({
          type: 'error',
          title: 'Submission Failed',
          message: saveRes.error
            ? `Could not upload listing to server: ${saveRes.error}`
            : 'Could not upload listing to server. Please check your internet connection and try again.',
        });
        return;
      }

      dbService.addAuditLog({
        id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        admin_id: user?.id || 'usr_seller',
        admin_name: user?.name || 'Seller',
        action: 'LISTING_CREATED',
        target_type: 'LISTING',
        target_id: listingToSave.id,
        target_name: listingToSave.title,
        new_status: listingToSave.status,
        reason: submitForReview ? 'Submitted for Admin Moderation' : 'Saved as Draft',
        timestamp: new Date().toISOString(),
      });

      if (submitForReview) {
        dbService.createNotification({
          recipient_user_id: 'ADMIN',
          type: 'SYSTEM_ALERT',
          title: 'New Product Listing Awaiting Approval',
          message: `${seller?.business_name || user?.name || 'A seller'} submitted "${listingToSave.title}" (₹${listingToSave.selling_price}) for moderation.`,
          related_entity_type: 'LISTING',
          related_entity_id: listingToSave.id,
          action_url: `/admin/listings/review/${listingToSave.id}`,
        });
      }

      showToast({
        type: 'success',
        title: submitForReview ? 'Listing Submitted!' : 'Draft Saved',
        message: submitForReview
          ? 'Your listing has been submitted to the server for admin approval. Once approved, it will be visible across Dakshina Kannada & Udupi.'
          : 'Your listing has been saved as draft.',
      });

      navigate('/seller/listings');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/seller/listings"
              className="p-2 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 border border-ocean-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                {isEditing ? 'Edit Product Listing' : 'Create New Listing'}
              </h1>
              <p className="text-xs text-slate-400">
                Step {currentStep} of 6 • 7-Step Listing Wizard
              </p>
            </div>
          </div>

          {!isEditing && (
            <Link
              to="/seller/listings/bulk"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-aqua-950/90 hover:bg-aqua-900 border border-aqua-500/40 text-cyanGlow text-xs font-bold whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Multiple items? Quick Bulk Add →</span>
            </Link>
          )}
        </div>

        {/* Admin Changes Requested / Rejection Banner */}
        {existingListing?.change_request_notes && (
          <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-500/50 space-y-1 animate-in fade-in">
            <span className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-400" />
              <span>Admin Changes Requested:</span>
            </span>
            <p className="text-xs text-slate-200">{existingListing.change_request_notes}</p>
            <p className="text-[11px] text-amber-300/80 pt-1">
              Please update the requested details below and submit. The listing will be re-evaluated by the moderation team.
            </p>
          </div>
        )}

        {existingListing?.rejection_reason && (
          <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500/50 space-y-1 animate-in fade-in">
            <span className="font-bold text-red-300 text-xs flex items-center gap-1.5">
              <Info className="w-4 h-4 text-red-400" />
              <span>Previous Rejection Reason:</span>
            </span>
            <p className="text-xs text-slate-200">{existingListing.rejection_reason}</p>
            <p className="text-[11px] text-red-300/80 pt-1">
              Correct the stated issues before submitting for re-moderation.
            </p>
          </div>
        )}

        {/* Step Indicator */}
        <div className="grid grid-cols-6 gap-2">
          {[
            { step: 1, label: 'Type' },
            { step: 2, label: 'Details' },
            { step: 3, label: 'Price & Stock' },
            { step: 4, label: 'Media' },
            { step: 5, label: 'Location' },
            { step: 6, label: 'Review' },
          ].map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setCurrentStep(s.step)}
              className={`p-2 rounded-xl text-center text-xs font-bold transition-all border ${
                currentStep === s.step
                  ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/40'
                  : currentStep > s.step
                  ? 'bg-ocean-900 text-cyanGlow border-ocean-700'
                  : 'bg-ocean-950 text-slate-500 border-ocean-850'
              }`}
            >
              <span className="block text-[10px]">0{s.step}</span>
              <span className="truncate hidden sm:block">{s.label}</span>
            </button>
          ))}
        </div>

        {/* STEP 1: CATEGORY SELECTION */}
        {currentStep === 1 && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-heading">
                Select Listing Category
              </h2>
              <p className="text-xs text-slate-400">
                What type of aquatic product or service are you listing?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryId(c.id)}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                    categoryId === c.id
                      ? 'bg-aqua-950/80 border-cyanGlow shadow-glow-cyan/30'
                      : 'bg-ocean-900/60 hover:bg-ocean-850 border-ocean-800'
                  }`}
                >
                  <img
                    src={c.image_url || '/assets/other ornamental fishes.jpg'}
                    alt={c.name}
                    className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-white block">{c.name}</span>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {c.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-6 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan flex items-center gap-1.5"
              >
                <span>Continue to Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CATEGORY SPECIFIC DETAILS */}
        {currentStep === 2 && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-heading">
                Listing Information & Specifications
              </h2>
              <p className="text-xs text-slate-400">
                Provide accurate details to help buyers find your stock
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Product Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Blue Moscow Guppy Show Pair (Kadri Lineage)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Description <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your stock, acclimatization, water habits, lineage and feeding diet..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-xs leading-relaxed"
                />
              </div>

              {/* Fish Specific fields */}
              {categoryId === 'cat_fish' && (
                <div className="p-4 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-4">
                  <h3 className="text-xs font-bold text-cyanGlow uppercase tracking-wider">
                    Fish Specifics
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Species</label>
                      <select
                        value={speciesId}
                        onChange={(e) => setSpeciesId(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        {speciesList.map((sp) => (
                          <option key={sp.id} value={sp.id} className="bg-ocean-900">{sp.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Strain / Morph</label>
                      <input
                        type="text"
                        placeholder="e.g. Blue Moscow, Albino Full Red, Halfmoon"
                        value={strain}
                        onChange={(e) => setStrain(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Gender / Sex</label>
                      <input
                        type="text"
                        placeholder="e.g. Pair (1M + 1F), Male, Female"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Age / Growth Stage</label>
                      <input
                        type="text"
                        placeholder="e.g. 3.5 Months / 4 cm"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Food specific fields */}
              {categoryId === 'cat_food' && (
                <div className="p-4 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-4">
                  <h3 className="text-xs font-bold text-cyanGlow uppercase tracking-wider">
                    Feed Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Brand</label>
                      <input
                        type="text"
                        placeholder="e.g. Hikari, AquaNutrition, Taiyo"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Weight / Net Quantity</label>
                      <input
                        type="text"
                        placeholder="e.g. 100g, 250g, 500ml"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Accessories fields */}
              {categoryId === 'cat_accessories' && (
                <div className="p-4 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-4">
                  <h3 className="text-xs font-bold text-cyanGlow uppercase tracking-wider">
                    Equipment Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Brand & Model</label>
                      <input
                        type="text"
                        placeholder="e.g. SunSun HW-3000, Sobo WP-3880"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Condition</label>
                      <select
                        value={condition}
                        onChange={(e) => setCondition(e.target.value as 'NEW' | 'USED')}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="NEW" className="bg-ocean-900">Brand New (Sealed)</option>
                        <option value="USED" className="bg-ocean-900">Gently Used / Refurbished</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Services fields */}
              {categoryId === 'cat_services' && (
                <div className="p-4 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-4">
                  <h3 className="text-xs font-bold text-cyanGlow uppercase tracking-wider">
                    Service Specifics
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Service Type</label>
                      <input
                        type="text"
                        placeholder="e.g. Aquarium Cleaning, Aquascaping, Algae Treatment"
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Service Radius (km)</label>
                      <input
                        type="number"
                        value={serviceRadius}
                        onChange={(e) => setServiceRadius(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-5 py-2.5 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-6 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan flex items-center gap-1.5"
              >
                <span>Continue to Pricing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PRICE, STOCK & UNIT */}
        {currentStep === 3 && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-heading">
                Pricing & Stock Inventory
              </h2>
              <p className="text-xs text-slate-400">
                Set competitive direct-breeder pricing and accurate stock counts
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Selling Price (₹) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 600"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input font-mono text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Original Price (₹) <span className="text-slate-500">(Optional Strikethrough)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 800"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input font-mono text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Stock Quantity <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 10"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl glass-input font-mono text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Unit Type
                </label>
                <select
                  value={unitType}
                  onChange={(e) => setUnitType(e.target.value as ListingUnitType)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl glass-input"
                >
                  {Object.entries(UNIT_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k} className="bg-ocean-900">
                      {String(label)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Discount Preview */}
            {originalPrice && Number(originalPrice) > Number(sellingPrice) && (
              <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center justify-between">
                <span>Calculated Buyer Discount:</span>
                <span className="font-mono font-bold text-sm text-rose-400">
                  {Math.round(((Number(originalPrice) - Number(sellingPrice)) / Number(originalPrice)) * 100)}% OFF
                </span>
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-5 py-2.5 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-6 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan flex items-center gap-1.5"
              >
                <span>Continue to Media</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: IMAGES & VIDEO UPLOAD */}
        {currentStep === 4 && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-heading">
                Images & Video
              </h2>
              <p className="text-xs text-slate-400">
                Upload clear photos of your live stock, feeds or equipment
              </p>
            </div>

            {/* Current Images List */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Selected Product Photos ({images.length})
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <div key={idx} className="relative rounded-2xl overflow-hidden aspect-video bg-ocean-900 border border-ocean-700 group">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 text-[9px] font-bold bg-aqua-500 text-ocean-950 px-2 py-0.5 rounded shadow">
                        Primary
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-rose-400 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Cloud File Upload Dropzone */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-ocean-900 to-ocean-950 border-2 border-dashed border-cyanGlow/40 hover:border-cyanGlow transition-colors text-center space-y-2">
              <input
                type="file"
                id="listing-image-file-input"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={isUploadingImage}
                className="hidden"
              />
              <label
                htmlFor="listing-image-file-input"
                className={`cursor-pointer inline-flex flex-col items-center justify-center gap-1.5 ${
                  isUploadingImage ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-cyan-950/80 border border-cyanGlow/50 flex items-center justify-center text-cyanGlow shadow-glow-cyan">
                  {isUploadingImage ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>
                <div className="text-xs font-bold text-white">
                  {isUploadingImage ? 'Uploading & Optimizing to Cloud...' : 'Click to Upload Stock Photos from Device'}
                </div>
                <p className="text-[11px] text-slate-400">
                  Auto-compressed to high-resolution WebP • Max 5MB (JPG, PNG, WebP)
                </p>
              </label>
            </div>

            {/* Choose from local catalog presets */}
            <div className="space-y-2 pt-2 border-t border-ocean-800">
              <label className="text-xs font-semibold text-slate-300 block">
                Select from High-Definition Species Presets:
              </label>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {[
                  { name: 'Guppy', url: '/assets/guppy.jpg' },
                  { name: 'Betta', url: '/assets/Betta.jpg' },
                  { name: 'Discus', url: '/assets/Discuss Fish.jpg' },
                  { name: 'Goldfish', url: '/assets/Gold fish.jpg' },
                  { name: 'Shrimp', url: '/assets/Shrimps.jpg' },
                  { name: 'Neon Tetra', url: '/assets/Neon Tetra.jpg' },
                  { name: 'Koi', url: '/assets/koi.jpg' },
                  { name: 'Plants', url: '/assets/aquatic plants.jpg' },
                  { name: 'Gear', url: '/assets/aquarium accessories.jpg' },
                  { name: 'Feeds', url: '/assets/Fish food and nutrition.jpg' },
                  { name: 'Services', url: '/assets/aquarium services.jpg' },
                ].map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleAddPresetImage(item.url)}
                    className="px-3 py-1.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 border border-ocean-700 text-xs text-slate-300 hover:text-cyanGlow flex-shrink-0 flex items-center gap-1.5"
                  >
                    <Plus className="w-3 h-3 text-cyanGlow" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom URL Input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Or paste external image URL (e.g. https://...)"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl glass-input"
              />
              <button
                type="button"
                onClick={handleAddCustomImage}
                className="px-4 py-2 bg-ocean-850 text-cyanGlow border border-ocean-700 rounded-xl text-xs font-bold"
              >
                Add Image
              </button>
            </div>

            {/* Optional Video */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Optional Video Link (e.g. /assets/banner_video.mp4 or YouTube)
              </label>
              <input
                type="text"
                placeholder="/assets/banner_video.mp4"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
              />
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-5 py-2.5 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(5)}
                className="px-6 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan flex items-center gap-1.5"
              >
                <span>Continue to Location</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: LOCATION & LOGISTICS */}
        {currentStep === 5 && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-heading">
                Location & Logistics
              </h2>
              <p className="text-xs text-slate-400">
                Where is this stock located for local pickup and delivery?
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Select Location in Dakshina Kannada or Udupi
                </label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl glass-input"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-ocean-900">
                      {loc.locality}, {loc.town} ({loc.district}) - {loc.pincode}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-3">
                <span className="text-xs font-bold text-slate-300 block">Fulfillment Options</span>
                
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={pickupAvailable}
                    onChange={(e) => setPickupAvailable(e.target.checked)}
                    className="rounded bg-ocean-900 border-ocean-700 text-aqua-500 w-4 h-4"
                  />
                  <span>Allow Direct Buyer Farm / Store Pickup</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={deliveryAvailable}
                    onChange={(e) => setDeliveryAvailable(e.target.checked)}
                    className="rounded bg-ocean-900 border-ocean-700 text-aqua-500 w-4 h-4"
                  />
                  <span>Offer Coastal Local Delivery / Courier across DK & Udupi</span>
                </label>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-5 py-2.5 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(6)}
                className="px-6 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan flex items-center gap-1.5"
              >
                <span>Review & Submit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: REVIEW & SUBMIT */}
        {currentStep === 6 && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-heading">
                Review & Confirm Listing
              </h2>
              <p className="text-xs text-slate-400">
                Preview how your product card and listing will appear in the marketplace
              </p>
            </div>

            {/* Live Product Card Preview */}
            <div className="max-w-xs mx-auto py-2">
              <ProductCard listing={previewListing} sellerName={seller?.business_name || 'My Farm'} />
            </div>

            {/* Submission Checklist */}
            <div className="p-4 rounded-2xl bg-ocean-900/80 border border-ocean-800 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-cyanGlow font-bold">
                <Info className="w-4 h-4" />
                <span>Moderation Guidelines:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                <li>Only genuine ornamental fish and aquarium items from Dakshina Kannada & Udupi are approved.</li>
                <li>Restricted and endangered wildlife species are strictly prohibited.</li>
                <li>Admins usually verify and activate new listings within 1-2 hours.</li>
              </ul>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(5)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Back to Edit
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveListing(false)}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-ocean-850 text-slate-300 border border-ocean-700 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveListing(true)}
                  className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 text-xs font-bold shadow-glow-cyan flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Submit for Admin Approval</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
