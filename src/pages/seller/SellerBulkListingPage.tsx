import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Listing, ListingUnitType, UNIT_TYPE_LABELS } from '../../types/listing';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Fish,
  Layers,
  Leaf,
  Loader2,
  MapPin,
  Plus,
  Save,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Utensils,
  AlertTriangle,
  Wrench,
  X,
} from 'lucide-react';

interface BulkItemRow {
  rowId: string;
  category_id: string;
  species_id: string;
  title: string;
  selling_price: string;
  original_price: string;
  stock_quantity: string;
  unit_type: ListingUnitType;
  description: string;
  strain: string;
  brand: string;
  model: string;
  weight: string;
  image: string;
  hasCustomImage: boolean;
  isUploadingImage?: boolean;
  showMore?: boolean;
  error?: string;
}

const DEFAULT_UNIT_BY_CATEGORY: Record<string, ListingUnitType> = {
  cat_fish: 'PAIR',
  cat_accessories: 'SINGLE',
  cat_food: 'PACK',
  cat_plants: 'PACK',
  cat_services: 'SINGLE',
};

const SHORT_UNIT_LABELS: Record<ListingUnitType, string> = {
  SINGLE: 'Single',
  MALE: 'Male',
  FEMALE: 'Female',
  PAIR: 'Pair (1M+1F)',
  TRIO: 'Trio',
  '1M_2F': '1M + 2F',
  GROUP: 'Group',
  PACK: 'Pack',
  SET: 'Set',
};

const QUICK_ADD_PRESETS = [
  { id: 'cat_fish', label: '+ Fish', icon: Fish, color: 'text-cyanGlow border-aqua-500/40 bg-aqua-950/60' },
  { id: 'cat_accessories', label: '+ Tool / Gear', icon: SlidersHorizontal, color: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/50' },
  { id: 'cat_food', label: '+ Food', icon: Utensils, color: 'text-amber-300 border-amber-500/40 bg-amber-950/50' },
  { id: 'cat_plants', label: '+ Plant', icon: Leaf, color: 'text-lime-300 border-lime-500/40 bg-lime-950/50' },
  { id: 'cat_services', label: '+ Service', icon: Wrench, color: 'text-purple-300 border-purple-500/40 bg-purple-950/50' },
];

function createEmptyRow(
  categoryId: string,
  defaultSpeciesId: string,
  fallbackImage: string
): BulkItemRow {
  return {
    rowId: `row_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    category_id: categoryId,
    species_id: categoryId === 'cat_fish' ? defaultSpeciesId : '',
    title: '',
    selling_price: '',
    original_price: '',
    stock_quantity: '5',
    unit_type: DEFAULT_UNIT_BY_CATEGORY[categoryId] || 'SINGLE',
    description: '',
    strain: '',
    brand: '',
    model: '',
    weight: '',
    image: fallbackImage,
    hasCustomImage: false,
    isUploadingImage: false,
    showMore: false,
  };
}

export const SellerBulkListingPage: React.FC = () => {
  const { user, sellerProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const seller = sellerProfile || (user ? dbService.getSellerByUserId(user.id) : null);
  const categories = useMemo(() => dbService.getCategories(), []);
  const speciesList = useMemo(() => dbService.getSpecies().filter((s) => s.active !== false), []);
  const locations = useMemo(() => dbService.getActiveLocations(), []);

  const defaultSpeciesId = speciesList[0]?.id || 'sp_01';
  const draftStorageKey = user ? `ahh_bulk_draft_${user.id}` : 'ahh_bulk_draft_guest';

  const getFallbackImage = (categoryId: string, speciesId?: string): string => {
    if (categoryId === 'cat_fish' && speciesId) {
      const sp = speciesList.find((s) => s.id === speciesId);
      if (sp?.image_url) return sp.image_url;
    }
    const cat = categories.find((c) => c.id === categoryId);
    if (cat?.image_url) return cat.image_url;
    return '/assets/other ornamental fishes.jpg';
  };

  // Match seller's default location from profile
  const initialLocationId = useMemo(() => {
    if (seller?.location_id && locations.some((l) => l.id === seller.location_id)) {
      return seller.location_id;
    }
    if (seller?.locality) {
      const match = locations.find(
        (l) =>
          l.locality.toLowerCase() === seller.locality.toLowerCase() ||
          l.taluk.toLowerCase() === seller.taluk.toLowerCase()
      );
      if (match) return match.id;
    }
    return locations[0]?.id || 'loc_dk_01';
  }, [seller, locations]);

  // Shared Shop Defaults (applied to every row)
  const [locationId, setLocationId] = useState<string>(initialLocationId);
  const [pickupAvailable, setPickupAvailable] = useState<boolean>(seller?.pickup_available ?? true);
  const [deliveryAvailable, setDeliveryAvailable] = useState<boolean>(seller?.delivery_available ?? true);
  const [showDefaults, setShowDefaults] = useState<boolean>(false);

  // Bulk Item Rows (restored from localStorage draft if present)
  const [rows, setRows] = useState<BulkItemRow[]>(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((r: BulkItemRow) => ({ ...r, isUploadingImage: false, error: undefined }));
        }
      }
    } catch {
      // ignore corrupted draft
    }
    return [createEmptyRow('cat_fish', defaultSpeciesId, getFallbackImage('cat_fish', defaultSpeciesId))];
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitProgress, setSubmitProgress] = useState<{ current: number; total: number } | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const scrollToRow = (rowId: string) => {
    const el = rowRefs.current[rowId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Sync default location once seller profile hydrates
  useEffect(() => {
    if (initialLocationId && !locationId) {
      setLocationId(initialLocationId);
    }
  }, [initialLocationId, locationId]);

  // Auto-save in-progress rows so mobile browser tab reloads never lose work
  useEffect(() => {
    try {
      const serializable = rows.map(({ isUploadingImage: _u, error: _e, ...rest }) => rest);
      localStorage.setItem(draftStorageKey, JSON.stringify(serializable));
    } catch {
      // ignore quota errors
    }
  }, [rows, draftStorageKey]);

  const selectedLoc = useMemo(
    () => locations.find((l) => l.id === locationId) || locations[0],
    [locations, locationId]
  );

  const validateRow = (row: BulkItemRow): { valid: boolean; reason?: string } => {
    if (!row.title.trim()) return { valid: false, reason: 'Enter item title' };
    const price = Number(row.selling_price);
    if (!row.selling_price.trim() || Number.isNaN(price) || price <= 0) {
      return { valid: false, reason: 'Enter valid price (₹)' };
    }
    if (row.original_price.trim()) {
      const orig = Number(row.original_price);
      if (Number.isNaN(orig) || orig < price) {
        return { valid: false, reason: 'MRP cannot be lower than price' };
      }
    }
    const stock = Number(row.stock_quantity);
    if (row.stock_quantity.trim() !== '' && (Number.isNaN(stock) || stock < 0)) {
      return { valid: false, reason: 'Stock must be 0 or more' };
    }
    if (row.category_id === 'cat_fish' && row.species_id) {
      const sp = speciesList.find((s) => s.id === row.species_id);
      if (sp?.restriction_level === 'NOT_ALLOWED') {
        return { valid: false, reason: `${sp.name} is restricted and cannot be listed` };
      }
    }
    return { valid: true };
  };

  const rowStatuses = useMemo(() => rows.map((r) => validateRow(r)), [rows, speciesList]);
  const validRowsCount = useMemo(() => rowStatuses.filter((s) => s.valid).length, [rowStatuses]);
  const anyUploading = useMemo(() => rows.some((r) => r.isUploadingImage), [rows]);

  const invalidTouchedRows = useMemo(() => {
    const list: Array<{ rowId: string; itemNumber: number; reason: string }> = [];
    rows.forEach((r, idx) => {
      const isTouched = r.title.trim() !== '' || r.selling_price.trim() !== '' || r.hasCustomImage;
      if (!isTouched) return;
      const check = rowStatuses[idx];
      if (!check.valid) {
        list.push({
          rowId: r.rowId,
          itemNumber: idx + 1,
          reason: check.reason || 'Incomplete item',
        });
      }
    });
    return list;
  }, [rows, rowStatuses]);

  const updateRow = (rowId: string, patch: Partial<BulkItemRow>) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.rowId !== rowId) return r;
        const next = { ...r, ...patch, error: undefined };
        // Auto-update fallback image when category or species changes (unless user uploaded a custom photo)
        if (!next.hasCustomImage && (patch.category_id !== undefined || patch.species_id !== undefined)) {
          next.image = getFallbackImage(next.category_id, next.species_id);
        }
        return next;
      })
    );
  };

  const handleCategoryChange = (rowId: string, newCatId: string) => {
    const newSpeciesId = newCatId === 'cat_fish' ? defaultSpeciesId : '';
    const defaultUnit = DEFAULT_UNIT_BY_CATEGORY[newCatId] || 'SINGLE';
    updateRow(rowId, {
      category_id: newCatId,
      species_id: newSpeciesId,
      unit_type: defaultUnit,
    });
  };

  const handleAddRow = (categoryId?: string) => {
    const cat = categoryId || rows[rows.length - 1]?.category_id || 'cat_fish';
    const spId = cat === 'cat_fish' ? rows[rows.length - 1]?.species_id || defaultSpeciesId : '';
    const newRow = createEmptyRow(cat, spId, getFallbackImage(cat, spId));
    setRows((prev) => [...prev, newRow]);
    setTimeout(() => {
      scrollToRow(newRow.rowId);
    }, 60);
  };

  const handleDuplicateRow = (sourceRow: BulkItemRow) => {
    const cloned: BulkItemRow = {
      ...sourceRow,
      rowId: `row_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: sourceRow.title ? `${sourceRow.title} (Copy)` : '',
      isUploadingImage: false,
      error: undefined,
    };
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.rowId === sourceRow.rowId);
      if (idx < 0) return [...prev, cloned];
      const next = [...prev];
      next.splice(idx + 1, 0, cloned);
      return next;
    });
    showToast({
      type: 'info',
      title: 'Item Duplicated',
      message: 'Copied settings — just update the title, price, or photo.',
    });
  };

  const handleRemoveRow = (rowId: string) => {
    setRows((prev) => {
      if (prev.length === 1) {
        return [createEmptyRow('cat_fish', defaultSpeciesId, getFallbackImage('cat_fish', defaultSpeciesId))];
      }
      return prev.filter((r) => r.rowId !== rowId);
    });
  };

  const handleClearAll = () => {
    if (rows.length > 1 || rows[0]?.title.trim()) {
      if (!window.confirm('Clear all unsaved items in this bulk form?')) return;
    }
    localStorage.removeItem(draftStorageKey);
    setRows([createEmptyRow('cat_fish', defaultSpeciesId, getFallbackImage('cat_fish', defaultSpeciesId))]);
  };

  const handleRowPhotoUpload = async (rowId: string, file: File | undefined) => {
    if (!file) return;
    updateRow(rowId, { isUploadingImage: true });

    const res = await StorageService.uploadImage(file, {
      bucket: 'listing-media',
      sellerId: user?.id,
    });

    if (res.success && res.url) {
      setRows((prev) =>
        prev.map((r) =>
          r.rowId === rowId
            ? { ...r, image: res.url!, hasCustomImage: true, isUploadingImage: false, error: undefined }
            : r
        )
      );
      showToast({
        type: 'success',
        title: 'Photo Uploaded',
        message: 'Compressed & saved to cloud storage.',
      });
    } else {
      updateRow(rowId, { isUploadingImage: false });
      showToast({
        type: 'error',
        title: 'Photo Upload Failed',
        message: res.error || 'Could not upload photo. Please try again.',
      });
    }
  };

  const buildAutoDescription = (row: BulkItemRow): string => {
    if (row.description.trim()) return row.description.trim();
    const catName = categories.find((c) => c.id === row.category_id)?.name || 'Aquarium Item';
    const spName =
      row.category_id === 'cat_fish'
        ? speciesList.find((s) => s.id === row.species_id)?.name
        : undefined;
    const parts: string[] = [row.title.trim()];
    if (spName) parts.push(`Species: ${spName}`);
    else parts.push(`Category: ${catName}`);
    if (row.strain.trim()) parts.push(`Strain: ${row.strain.trim()}`);
    if (row.brand.trim()) parts.push(`Brand: ${row.brand.trim()}`);
    if (row.model.trim()) parts.push(`Model: ${row.model.trim()}`);
    if (row.weight.trim()) parts.push(`Weight: ${row.weight.trim()}`);
    parts.push(`Sold as: ${UNIT_TYPE_LABELS[row.unit_type] || row.unit_type}`);
    const locLabel = selectedLoc ? `${selectedLoc.locality}, ${selectedLoc.taluk}` : seller?.taluk || 'Dakshina Kannada';
    parts.push(`Available from ${seller?.business_name || user?.name || 'Local Seller'} (${locLabel}).`);
    return parts.join(' • ');
  };

  const handleBulkSubmit = async (submitForReview: boolean) => {
    if (isSubmitting || anyUploading || !user) return;

    if (seller?.status === 'SUSPENDED') {
      showToast({
        type: 'error',
        title: 'Account Suspended',
        message: 'Suspended seller accounts cannot submit new listings.',
      });
      return;
    }

    // Ignore completely untouched empty rows if there is at least one filled row
    const nonEmptyRows = rows.filter(
      (r) => r.title.trim() !== '' || r.selling_price.trim() !== '' || r.hasCustomImage
    );

    if (nonEmptyRows.length === 0) {
      showToast({
        type: 'warning',
        title: 'Nothing to Submit',
        message: 'Add at least one item with a title and price first.',
      });
      return;
    }

    // Validate all non-empty rows and highlight any incomplete row
    const invalidFound: Array<{ rowId: string; itemNumber: number; reason: string }> = [];
    const validatedRows = rows.map((r, idx) => {
      const isTouched = r.title.trim() !== '' || r.selling_price.trim() !== '' || r.hasCustomImage;
      if (!isTouched) return r;
      const check = validateRow(r);
      if (!check.valid) {
        const reason = check.reason || 'Incomplete item';
        invalidFound.push({ rowId: r.rowId, itemNumber: idx + 1, reason });
        return { ...r, error: reason };
      }
      return { ...r, error: undefined };
    });

    if (invalidFound.length > 0) {
      setRows(validatedRows);
      const summary = invalidFound
        .slice(0, 3)
        .map((item) => `#${item.itemNumber}: ${item.reason}`)
        .join(' • ');
      const extra = invalidFound.length > 3 ? ` (+${invalidFound.length - 3} more)` : '';
      showToast({
        type: 'warning',
        title: `Fix ${invalidFound.length} Highlighted Item${invalidFound.length === 1 ? '' : 's'}`,
        message: `${summary}${extra}`,
      });
      setTimeout(() => {
        scrollToRow(invalidFound[0].rowId);
      }, 60);
      return;
    }

    setIsSubmitting(true);
    setSubmitProgress({ current: 0, total: nonEmptyRows.length });

    const succeededIds = new Set<string>();
    const failedMessages = new Map<string, string>();
    const createdListings: Listing[] = [];

    try {
      for (let i = 0; i < nonEmptyRows.length; i++) {
        const row = nonEmptyRows[i];
        setSubmitProgress({ current: i + 1, total: nonEmptyRows.length });

        const now = new Date().toISOString();
        const isFish = row.category_id === 'cat_fish';
        const isFood = row.category_id === 'cat_food';
        const isGear = row.category_id === 'cat_accessories';
        const isPlant = row.category_id === 'cat_plants';
        const isService = row.category_id === 'cat_services';

        const listing: Listing = {
          id: `lst_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`,
          seller_id: user.id,
          category_id: row.category_id,
          species_id: isFish ? row.species_id || defaultSpeciesId : undefined,
          title: row.title.trim(),
          description: buildAutoDescription(row),
          selling_price: Number(row.selling_price),
          original_price: row.original_price.trim() ? Number(row.original_price) : undefined,
          stock_quantity: row.stock_quantity.trim() !== '' ? Number(row.stock_quantity) : 1,
          unit_type: row.unit_type,
          images: [row.image || getFallbackImage(row.category_id, row.species_id)],
          location_id: selectedLoc?.id || locationId || 'loc_dk_01',
          district: selectedLoc?.district || seller?.district || 'Dakshina Kannada',
          taluk: selectedLoc?.taluk || seller?.taluk || 'Mangalore',
          locality: selectedLoc?.locality || seller?.locality || 'Kadri',
          latitude: selectedLoc?.latitude || seller?.latitude || 12.8752,
          longitude: selectedLoc?.longitude || seller?.longitude || 74.856,
          pickup_available: pickupAvailable,
          delivery_available: deliveryAvailable,
          strain: isFish && row.strain.trim() ? row.strain.trim() : undefined,
          water_type: isFish ? 'FRESHWATER' : undefined,
          brand: (isGear || isFood) && row.brand.trim() ? row.brand.trim() : undefined,
          model: isGear && row.model.trim() ? row.model.trim() : undefined,
          condition: isGear ? 'NEW' : undefined,
          weight: isFood && row.weight.trim() ? row.weight.trim() : undefined,
          difficulty: isPlant ? 'EASY' : undefined,
          service_type: isService ? row.title.trim() : undefined,
          service_radius: isService ? seller?.service_radius || 20 : undefined,
          status: submitForReview ? 'PENDING_REVIEW' : 'DRAFT',
          created_at: now,
          updated_at: now,
        };

        const res = await dbService.saveListingAsync(listing);
        if (res.success) {
          succeededIds.add(row.rowId);
          createdListings.push(listing);

          dbService.addAuditLog({
            id: `aud_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`,
            admin_id: user.id,
            admin_name: user.name,
            action: 'LISTING_CREATED',
            target_type: 'LISTING',
            target_id: listing.id,
            target_name: listing.title,
            new_status: listing.status,
            reason: submitForReview ? 'Bulk submitted for Admin Moderation' : 'Bulk saved as Draft',
            timestamp: now,
          });
        } else {
          failedMessages.set(row.rowId, res.error || 'Upload failed');
        }
      }

      // Single consolidated admin notification for the whole batch
      if (submitForReview && createdListings.length > 0) {
        const sellerLabel = seller?.business_name || user.name;
        dbService.createNotification({
          recipient_user_id: 'ADMIN',
          type: 'SYSTEM_ALERT',
          title:
            createdListings.length === 1
              ? 'New Product Listing Awaiting Approval'
              : `${createdListings.length} Bulk Listings Awaiting Approval`,
          message:
            createdListings.length === 1
              ? `${sellerLabel} submitted "${createdListings[0].title}" (₹${createdListings[0].selling_price}) for moderation.`
              : `${sellerLabel} bulk-submitted ${createdListings.length} new listings (starting with "${createdListings[0].title}") for moderation.`,
          related_entity_type: 'LISTING',
          related_entity_id: createdListings[0].id,
          action_url: createdListings.length === 1 ? `/admin/listings/review/${createdListings[0].id}` : '/admin/moderation',
        });
      }

      if (failedMessages.size === 0) {
        localStorage.removeItem(draftStorageKey);
        showToast({
          type: 'success',
          title: submitForReview
            ? `${createdListings.length} Listing${createdListings.length === 1 ? '' : 's'} Submitted!`
            : `${createdListings.length} Draft${createdListings.length === 1 ? '' : 's'} Saved!`,
          message: submitForReview
            ? 'All items have been uploaded to the server for admin approval.'
            : 'Saved to your Drafts tab — you can edit or submit them anytime.',
        });
        navigate(submitForReview ? '/seller/listings?tab=PENDING_REVIEW' : '/seller/listings?tab=DRAFT');
      } else {
        // Keep only the failed rows so the seller can retry them without losing work
        setRows((prev) =>
          prev
            .filter((r) => !succeededIds.has(r.rowId))
            .map((r) => ({
              ...r,
              error: failedMessages.get(r.rowId),
            }))
        );
        showToast({
          type: 'warning',
          title: `Uploaded ${succeededIds.size} of ${nonEmptyRows.length}`,
          message: `${failedMessages.size} item(s) failed to upload. Please check connection and tap Submit again.`,
        });
      }
    } finally {
      setIsSubmitting(false);
      setSubmitProgress(null);
    }
  };

  if (seller?.status === 'SUSPENDED') {
    return (
      <div className="min-h-[75vh] bg-ocean-950 text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-6 rounded-3xl bg-rose-950/70 border border-rose-500/50 text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Seller Account Suspended</h2>
          <p className="text-xs text-slate-300">
            Bulk listing upload is disabled while your seller account is suspended.
          </p>
          <Link
            to="/seller/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-900 text-cyanGlow text-xs font-bold border border-ocean-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pt-5 pb-36 md:pb-28 px-3 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-ocean-800/80">
          <div className="flex items-start gap-2.5 min-w-0">
            <Link
              to="/seller/listings"
              className="mt-0.5 p-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-slate-300 border border-ocean-700 flex-shrink-0"
              aria-label="Back to listings"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-cyanGlow bg-aqua-950/90 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
                  <Layers className="w-3 h-3" />
                  <span>Quick Bulk Add</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                  {validRowsCount}/{rows.length} Ready
                </span>
                {invalidTouchedRows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToRow(invalidTouchedRows[0].rowId)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 bg-rose-950/80 hover:bg-rose-900/80 px-2 py-0.5 rounded-full border border-rose-500/50 transition-colors"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>
                      Fix #{invalidTouchedRows[0].itemNumber}
                      {invalidTouchedRows.length > 1 ? ` (+${invalidTouchedRows.length - 1})` : ''}
                    </span>
                  </button>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-extrabold text-white font-heading mt-1 leading-tight">
                Add Multiple Fish &amp; Tools Fast
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Tap a photo, type title &amp; price, duplicate similar items, and submit everything in one go.
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                📷 Photos: JPG, PNG, WebP, AVIF, or iOS HEIC up to 20 MB raw (auto-compressed to WebP).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleClearAll}
              disabled={isSubmitting}
              className="px-2.5 py-1.5 rounded-xl bg-ocean-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-ocean-800 text-[11px] font-semibold"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Shared Shop Defaults (Collapsible on Mobile) */}
        <div className="rounded-2xl glass-panel border border-ocean-700/80 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDefaults((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-ocean-900/50 transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-cyanGlow flex-shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">
                  Shared Defaults (Applied to All Items)
                </span>
                <span className="text-xs font-semibold text-white truncate block">
                  {selectedLoc ? `${selectedLoc.locality}, ${selectedLoc.taluk}` : 'Select Location'}
                  {' • '}
                  {pickupAvailable && deliveryAvailable
                    ? 'Pickup & Delivery'
                    : pickupAvailable
                    ? 'Pickup Only'
                    : deliveryAvailable
                    ? 'Delivery Only'
                    : 'No Logistics Selected'}
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-cyanGlow flex items-center gap-1 flex-shrink-0">
              <span>{showDefaults ? 'Hide' : 'Change'}</span>
              {showDefaults ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          </button>

          {showDefaults && (
            <div className="px-4 pb-4 pt-2 border-t border-ocean-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                  Shop / Farm Location
                </label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-ocean-900">
                      {loc.locality}, {loc.taluk} ({loc.district})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col justify-end gap-2">
                <label className="block text-[11px] text-slate-400 font-semibold">Fulfillment Options</label>
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-ocean-900/70 border border-ocean-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pickupAvailable}
                      onChange={(e) => setPickupAvailable(e.target.checked)}
                      className="rounded border-aqua-500/40 text-aqua-500"
                    />
                    <span className="text-slate-200 font-medium">Shop Pickup</span>
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-ocean-900/70 border border-ocean-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deliveryAvailable}
                      onChange={(e) => setDeliveryAvailable(e.target.checked)}
                      className="rounded border-aqua-500/40 text-aqua-500"
                    />
                    <span className="text-slate-200 font-medium">Local Delivery</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 1-Tap Quick Add Category Presets (Scrollable horizontally on small phones) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {QUICK_ADD_PRESETS.map((preset) => {
            const Icon = preset.icon;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAddRow(preset.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap transition-transform active:scale-95 flex-shrink-0 ${preset.color}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bulk Item Cards List (Mobile-First, Zero Horizontal Scroll) */}
        <div className="space-y-3.5">
          {rows.map((row, index) => {
            const statusCheck = rowStatuses[index];
            const isFish = row.category_id === 'cat_fish';
            const isFood = row.category_id === 'cat_food';
            const isGear = row.category_id === 'cat_accessories';

            return (
              <div
                key={row.rowId}
                ref={(el) => {
                  rowRefs.current[row.rowId] = el;
                }}
                className={`rounded-2xl glass-panel border transition-all p-3.5 sm:p-4 space-y-3 shadow-lg ${
                  row.error
                    ? 'border-rose-500 ring-1 ring-rose-500/60 bg-rose-950/25'
                    : statusCheck.valid
                    ? 'border-emerald-500/40'
                    : 'border-ocean-700/80'
                }`}
              >
                {/* Card Top Strip: Index + Status + Duplicate / Delete */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-ocean-800/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-ocean-900 border border-ocean-700 text-[11px] font-mono font-bold text-cyanGlow flex items-center justify-center flex-shrink-0">
                      {index + 1}
                    </span>
                    {statusCheck.valid ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Ready</span>
                      </span>
                    ) : (
                      <span
                        className={`text-[11px] truncate ${
                          row.error ? 'text-rose-300 font-semibold flex items-center gap-1' : 'text-slate-400'
                        }`}
                      >
                        {row.error && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />}
                        <span className="truncate">{row.error || statusCheck.reason}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDuplicateRow(row)}
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-ocean-900 hover:bg-ocean-800 text-cyanGlow border border-ocean-700 text-[11px] font-semibold active:scale-95"
                      title="Duplicate this row"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Clone</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.rowId)}
                      disabled={isSubmitting}
                      className="p-1.5 rounded-lg bg-ocean-900 hover:bg-rose-950/70 text-slate-400 hover:text-rose-400 border border-ocean-700 active:scale-95"
                      aria-label={`Remove item ${index + 1}`}
                      title="Remove row"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Primary Row: Photo Upload Square + Title + Category/Species */}
                <div className="flex items-start gap-3">
                  {/* Tappable Photo Square (Opens Phone Camera or Gallery) */}
                  <div className="relative flex-shrink-0">
                    <label
                      className={`block w-[76px] h-[76px] sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 cursor-pointer relative group ${
                        row.hasCustomImage
                          ? 'border-emerald-500/60'
                          : 'border-dashed border-aqua-500/50 hover:border-cyanGlow'
                      }`}
                    >
                      <img
                        src={row.image || getFallbackImage(row.category_id, row.species_id)}
                        alt={row.title || 'Item preview'}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-ocean-950/45 flex flex-col items-center justify-center text-white text-[10px] font-bold gap-0.5">
                        {row.isUploadingImage ? (
                          <Loader2 className="w-5 h-5 animate-spin text-cyanGlow" />
                        ) : (
                          <>
                            <Camera className="w-4 h-4 text-cyanGlow" />
                            <span>{row.hasCustomImage ? 'Change' : 'Photo'}</span>
                          </>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,image/*"
                        disabled={isSubmitting || row.isUploadingImage}
                        onChange={(e) => {
                          handleRowPhotoUpload(row.rowId, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                    {row.hasCustomImage && (
                      <button
                        type="button"
                        onClick={() =>
                          updateRow(row.rowId, {
                            hasCustomImage: false,
                            image: getFallbackImage(row.category_id, row.species_id),
                          })
                        }
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-ocean-950 border border-ocean-600 text-slate-300 hover:text-rose-400 flex items-center justify-center shadow"
                        title="Reset to default image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Title + Category / Species Selects */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      type="text"
                      value={row.title}
                      onChange={(e) => updateRow(row.rowId, { title: e.target.value })}
                      placeholder={
                        isFish
                          ? 'Item title (e.g. Blue Moscow Guppy Pair)'
                          : isGear
                          ? 'Item title (e.g. Sobo 15W Internal Filter)'
                          : isFood
                          ? 'Item title (e.g. Optimum Micro Pellets 100g)'
                          : 'Item title (e.g. Anubias Nana on Driftwood)'
                      }
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold text-white placeholder:text-slate-500"
                    />

                    <div className={`grid gap-2 ${isFish ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      <select
                        value={row.category_id}
                        onChange={(e) => handleCategoryChange(row.rowId, e.target.value)}
                        aria-label="Category"
                        className="w-full px-2.5 py-2 rounded-xl glass-input text-xs font-medium"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id} className="bg-ocean-900">
                            {cat.name}
                          </option>
                        ))}
                      </select>

                      {isFish && (
                        <select
                          value={row.species_id}
                          onChange={(e) => updateRow(row.rowId, { species_id: e.target.value })}
                          aria-label="Fish species"
                          className="w-full px-2.5 py-2 rounded-xl glass-input text-xs font-medium"
                        >
                          {speciesList.map((sp) => (
                            <option key={sp.id} value={sp.id} className="bg-ocean-900">
                              {sp.name}
                              {sp.restriction_level === 'NOT_ALLOWED' ? ' (Restricted)' : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Numeric Row: Price (₹) | Stock | Unit Type */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="1"
                      step="any"
                      value={row.selling_price}
                      onChange={(e) => updateRow(row.rowId, { selling_price: e.target.value })}
                      placeholder="250"
                      className="w-full px-2.5 py-2 rounded-xl glass-input text-sm font-mono font-bold text-cyanGlow placeholder:text-slate-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      value={row.stock_quantity}
                      onChange={(e) => updateRow(row.rowId, { stock_quantity: e.target.value })}
                      placeholder="5"
                      className="w-full px-2.5 py-2 rounded-xl glass-input text-sm font-mono font-bold text-white placeholder:text-slate-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                      Sold As
                    </label>
                    <select
                      value={row.unit_type}
                      onChange={(e) => updateRow(row.rowId, { unit_type: e.target.value as ListingUnitType })}
                      aria-label="Unit type"
                      className="w-full px-2 py-2.5 rounded-xl glass-input text-xs font-medium"
                    >
                      {(Object.keys(SHORT_UNIT_LABELS) as ListingUnitType[]).map((u) => (
                        <option key={u} value={u} className="bg-ocean-900">
                          {SHORT_UNIT_LABELS[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Optional Details Expander */}
                <div>
                  <button
                    type="button"
                    onClick={() => updateRow(row.rowId, { showMore: !row.showMore })}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-cyanGlow transition-colors"
                  >
                    <Sparkles className="w-3 h-3 text-cyanGlow" />
                    <span>
                      {row.showMore
                        ? 'Hide extra details'
                        : 'Optional: MRP, Strain / Brand, Short Note'}
                    </span>
                    {row.showMore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {row.showMore && (
                    <div className="mt-2.5 pt-2.5 border-t border-ocean-800/70 space-y-2.5 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">
                            Original MRP (₹, optional)
                          </label>
                          <input
                            type="number"
                            inputMode="decimal"
                            min="1"
                            value={row.original_price}
                            onChange={(e) => updateRow(row.rowId, { original_price: e.target.value })}
                            placeholder="e.g. 350"
                            className="w-full px-2.5 py-2 rounded-xl glass-input text-xs font-mono"
                          />
                        </div>

                        {isFish && (
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">
                              Strain / Color Morph
                            </label>
                            <input
                              type="text"
                              value={row.strain}
                              onChange={(e) => updateRow(row.rowId, { strain: e.target.value })}
                              placeholder="e.g. Full Red Albino"
                              className="w-full px-2.5 py-2 rounded-xl glass-input text-xs"
                            />
                          </div>
                        )}

                        {isGear && (
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">
                              Brand / Model
                            </label>
                            <input
                              type="text"
                              value={row.brand}
                              onChange={(e) => updateRow(row.rowId, { brand: e.target.value })}
                              placeholder="e.g. Sobo WP-1000F"
                              className="w-full px-2.5 py-2 rounded-xl glass-input text-xs"
                            />
                          </div>
                        )}

                        {isFood && (
                          <div>
                            <label className="block text-[10px] text-slate-400 mb-1">
                              Pack Weight / Brand
                            </label>
                            <input
                              type="text"
                              value={row.weight}
                              onChange={(e) => updateRow(row.rowId, { weight: e.target.value })}
                              placeholder="e.g. 100g Optimum"
                              className="w-full px-2.5 py-2 rounded-xl glass-input text-xs"
                            />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          Short Description (Auto-filled if left blank)
                        </label>
                        <textarea
                          rows={2}
                          value={row.description}
                          onChange={(e) => updateRow(row.rowId, { description: e.target.value })}
                          placeholder="Optional note on size, health, age, warranty, or tank conditioning..."
                          className="w-full px-2.5 py-2 rounded-xl glass-input text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Inline Add Another Row Button */}
        <button
          type="button"
          onClick={() => handleAddRow()}
          disabled={isSubmitting}
          className="w-full py-3.5 rounded-2xl border-2 border-dashed border-aqua-500/40 hover:border-cyanGlow bg-ocean-900/40 hover:bg-ocean-900/70 text-cyanGlow text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Another Item Row</span>
        </button>
      </div>

      {/* Sticky Bottom Action Bar (Always Thumb-Reachable Above MobileNav) */}
      <div className="fixed bottom-14 md:bottom-0 left-0 right-0 z-40 bg-ocean-950/95 backdrop-blur-xl border-t border-ocean-700/80 px-3 py-2.5 sm:px-6 shadow-2xl">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => handleAddRow()}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-cyanGlow text-xs font-bold flex-shrink-0 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline">Add Row</span>
            </button>

            {invalidTouchedRows.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToRow(invalidTouchedRows[0].rowId)}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 text-xs font-bold flex-shrink-0 active:scale-95"
                title={`Jump to incomplete item #${invalidTouchedRows[0].itemNumber}`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span>
                  Fix #{invalidTouchedRows[0].itemNumber}
                  {invalidTouchedRows.length > 1 ? ` (+${invalidTouchedRows.length - 1})` : ''}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            <button
              type="button"
              onClick={() => handleBulkSubmit(false)}
              disabled={isSubmitting || anyUploading || validRowsCount === 0}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-200 text-xs font-semibold disabled:opacity-40 active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Drafts</span>
            </button>

            <button
              type="button"
              onClick={() => handleBulkSubmit(true)}
              disabled={isSubmitting || anyUploading || validRowsCount === 0}
              className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 text-xs font-extrabold shadow-glow-emerald disabled:opacity-40 active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {submitProgress
                      ? `Saving ${submitProgress.current}/${submitProgress.total}...`
                      : 'Submitting...'}
                  </span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    Submit {validRowsCount > 0 ? `(${validRowsCount})` : 'All'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
