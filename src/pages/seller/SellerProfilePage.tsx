import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { SELLER_TYPE_LABELS, SellerType } from '../../types/seller';
import { DistrictName } from '../../types/location';
import {
  Save,
  ArrowLeft,
  Upload,
} from 'lucide-react';

export const SellerProfilePage: React.FC = () => {
  const { user, sellerProfile, refreshProfiles } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const currentSeller = sellerProfile || (user ? dbService.getSellerByUserId(user.id) : null);

  const [businessName, setBusinessName] = useState(currentSeller?.business_name || '');
  const [sellerType, setSellerType] = useState<SellerType>(currentSeller?.seller_type || 'FISH_BREEDER');
  const [description, setDescription] = useState(currentSeller?.description || '');
  const [district, setDistrict] = useState<DistrictName>(currentSeller?.district || 'Dakshina Kannada');
  const [taluk, setTaluk] = useState(currentSeller?.taluk || 'Mangalore');
  const [town, setTown] = useState(currentSeller?.town || 'Mangalore');
  const [locality, setLocality] = useState(currentSeller?.locality || '');
  const [address, setAddress] = useState(currentSeller?.address || '');
  const [whatsapp, setWhatsapp] = useState(currentSeller?.whatsapp || '');
  const [instagram, setInstagram] = useState(currentSeller?.instagram || '');
  const [website, setWebsite] = useState(currentSeller?.website || '');
  const [pickupAvailable, setPickupAvailable] = useState(currentSeller?.pickup_available ?? true);
  const [deliveryAvailable, setDeliveryAvailable] = useState(currentSeller?.delivery_available ?? true);
  const [deliveryRadius, setDeliveryRadius] = useState<number | ''>(currentSeller?.delivery_radius || 15);
  const [serviceRadius, setServiceRadius] = useState<number | ''>(currentSeller?.service_radius || 10);
  const [businessImage, setBusinessImage] = useState(currentSeller?.business_image || '');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentSeller) {
      setBusinessName(currentSeller.business_name);
      setSellerType(currentSeller.seller_type);
      setDescription(currentSeller.description);
      setDistrict(currentSeller.district);
      setTaluk(currentSeller.taluk);
      setTown(currentSeller.town);
      setLocality(currentSeller.locality);
      setAddress(currentSeller.address);
      setWhatsapp(currentSeller.whatsapp || '');
      setInstagram(currentSeller.instagram || '');
      setWebsite(currentSeller.website || '');
      setPickupAvailable(currentSeller.pickup_available);
      setDeliveryAvailable(currentSeller.delivery_available);
      setDeliveryRadius(currentSeller.delivery_radius || 15);
      setServiceRadius(currentSeller.service_radius || 10);
      setBusinessImage(currentSeller.business_image || '');
    }
  }, [currentSeller]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const res = await StorageService.uploadImage(file);
    setIsUploading(false);

    if (res.success && res.url) {
      setBusinessImage(res.url);
      showToast({
        type: 'success',
        title: 'Farm Photo Updated',
        message: 'Image preview attached.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: res.error || 'Failed to process photo.',
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSeller || !user) return;

    setIsSaving(true);
    const isResubmitting = currentSeller.status === 'REJECTED' || currentSeller.status === 'UNDER_REVIEW';
    const updated = {
      ...currentSeller,
      business_name: businessName.trim(),
      seller_type: sellerType,
      description: description.trim(),
      district,
      taluk: taluk.trim(),
      town: town.trim(),
      locality: locality.trim(),
      address: address.trim(),
      whatsapp: whatsapp.trim() || undefined,
      instagram: instagram.trim() || undefined,
      website: website.trim() || undefined,
      pickup_available: pickupAvailable,
      delivery_available: deliveryAvailable,
      delivery_radius: typeof deliveryRadius === 'number' ? deliveryRadius : 15,
      service_radius: typeof serviceRadius === 'number' ? serviceRadius : 10,
      business_image: businessImage,
      status: isResubmitting ? ('PENDING' as const) : currentSeller.status,
      updated_at: new Date().toISOString(),
    };

    const saveRes = await dbService.saveSellerAsync(updated);
    setIsSaving(false);

    if (!saveRes.success) {
      showToast({
        type: 'error',
        title: 'Save Failed',
        message: saveRes.error
          ? `Could not sync profile to server: ${saveRes.error}`
          : 'Could not sync profile to server. Please try again.',
      });
      return;
    }

    if (isResubmitting) {
      dbService.createNotification({
        recipient_user_id: 'ADMIN',
        type: 'SYSTEM_ALERT',
        title: 'Seller Profile Resubmitted for Review',
        message: `${updated.business_name} updated their verification details and resubmitted for approval.`,
        related_entity_type: 'SELLER',
        related_entity_id: user.id,
        action_url: `/admin/sellers/${user.id}`,
      });
    }

    refreshProfiles();

    showToast({
      type: 'success',
      title: isResubmitting ? 'Application Resubmitted' : 'Profile Updated',
      message: isResubmitting
        ? 'Your updated seller profile has been resubmitted for admin review.'
        : 'Your seller details have been saved.',
    });

    navigate('/seller/dashboard');
  };

  if (!currentSeller) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <p className="text-slate-400">No seller profile associated with this account.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-ocean-800">
          <button
            type="button"
            onClick={() => navigate('/seller/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyanGlow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Seller Dashboard</span>
          </button>

          <span className="text-xs text-slate-400">
            Status: <strong className="text-cyanGlow">{currentSeller.status}</strong>
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white font-heading">
              Edit Farm / Shop Profile
            </h2>
            <p className="text-xs text-slate-400">
              Update your business info, location, contact lines, and logistics settings
            </p>
          </div>

          {/* Photo */}
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
              Business / Farm Image
            </label>
            <div className="flex items-center gap-4">
              <img
                src={businessImage || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=300&auto=format&fit=crop&q=80'}
                alt="Farm"
                className="w-20 h-20 rounded-2xl object-cover border border-ocean-700"
              />
              <div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-cyanGlow text-xs font-semibold cursor-pointer border border-aqua-500/30">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Uploading...' : 'Change Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-[10px] text-slate-400 mt-1">Recommended: 1200x800 high res photo</p>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Business / Farm Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Seller Type
              </label>
              <select
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value as SellerType)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
              >
                {Object.entries(SELLER_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k} className="bg-ocean-900">{v}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
              Description & Specialization
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          {/* Location */}
          <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-700/60 space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              Physical Location
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as DistrictName)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                >
                  <option value="Dakshina Kannada" className="bg-ocean-900">Dakshina Kannada</option>
                  <option value="Udupi" className="bg-ocean-900">Udupi</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Taluk</label>
                <input
                  type="text"
                  required
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Locality / Area</label>
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>
          </div>

          {/* Socials & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="9845112233"
                className="w-full px-3 py-2 rounded-xl glass-input text-xs font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Instagram Handle</label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@kudla_fish_farm"
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Website URL</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          {/* Logistics Options */}
          <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-700/60 space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              Logistics & Pickup Options
            </span>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={pickupAvailable}
                  onChange={(e) => setPickupAvailable(e.target.checked)}
                  className="rounded border-aqua-500/40 text-aqua-500 focus:ring-0"
                />
                <span>Farm / Store Pickup Available</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={deliveryAvailable}
                  onChange={(e) => setDeliveryAvailable(e.target.checked)}
                  className="rounded border-aqua-500/40 text-aqua-500 focus:ring-0"
                />
                <span>Delivery Available ({deliveryRadius} km radius)</span>
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-ocean-800">
            <button
              type="button"
              onClick={() => navigate('/seller/dashboard')}
              className="px-5 py-2.5 rounded-xl bg-ocean-800 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 font-bold text-xs shadow-glow-emerald flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
