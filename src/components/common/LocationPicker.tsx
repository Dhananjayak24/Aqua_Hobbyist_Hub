import React, { useState, useMemo } from 'react';
import { useLocation, ALL_COASTAL_LOCATION } from '../../context/LocationContext';
import { useToast } from '../../context/ToastContext';
import { DistrictName, LocationItem, UserSelectedLocation } from '../../types/location';
import { MapPin, Navigation, Search, X, Check, Compass, AlertTriangle, ChevronDown, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LocationPicker: React.FC = () => {
  const {
    isPickerOpen,
    closePicker,
    selectedLocation,
    setLocation,
    activeLocations,
    detectGpsLocation,
    isDetectingGps,
  } = useLocation();

  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName>(
    selectedLocation.district === 'Udupi' ? 'Udupi' : 'Dakshina Kannada'
  );
  const [selectedTaluk, setSelectedTaluk] = useState<string>(
    selectedLocation.taluk && selectedLocation.taluk !== 'ALL' ? selectedLocation.taluk : ''
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [outsideNotice, setOutsideNotice] = useState<string | null>(null);

  // Grouped towns for the master dropdown menu
  const dkLocations = useMemo(
    () => activeLocations.filter((l) => l.district === 'Dakshina Kannada'),
    [activeLocations]
  );
  const udupiLocations = useMemo(
    () => activeLocations.filter((l) => l.district === 'Udupi'),
    [activeLocations]
  );

  // Extract taluks for selected district
  const availableTaluks = useMemo(() => {
    const talukSet = new Set<string>();
    activeLocations
      .filter((loc) => loc.district === selectedDistrict)
      .forEach((loc) => talukSet.add(loc.taluk));
    return Array.from(talukSet).sort();
  }, [activeLocations, selectedDistrict]);

  // Filter localities based on search, district, and taluk
  const filteredLocalities = useMemo(() => {
    return activeLocations.filter((loc) => {
      const matchDistrict = loc.district === selectedDistrict;
      const matchTaluk = !selectedTaluk || loc.taluk.toLowerCase() === selectedTaluk.toLowerCase();
      const matchSearch =
        !searchQuery ||
        loc.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.town.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.taluk.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.pincode.includes(searchQuery);
      return matchDistrict && matchTaluk && matchSearch;
    });
  }, [activeLocations, selectedDistrict, selectedTaluk, searchQuery]);

  if (!isPickerOpen) return null;

  const handleSelectAllCoastal = () => {
    setLocation(ALL_COASTAL_LOCATION);
    setOutsideNotice(null);
    showToast({
      type: 'success',
      title: 'Location Set: Everywhere 🌊',
      message: 'Searching across all taluks & towns in Dakshina Kannada & Udupi',
    });
    closePicker();
  };

  const handleSelectDistrictWide = (district: DistrictName) => {
    const newLoc: UserSelectedLocation = {
      district,
      taluk: 'ALL',
      locality: `All ${district}`,
      is_all: false,
    };
    setLocation(newLoc);
    setOutsideNotice(null);
    showToast({
      type: 'success',
      title: `${district} (All Taluks)`,
      message: `Searching across all taluks & towns in ${district}`,
    });
    closePicker();
  };

  const handleSelectTalukWide = (taluk: string, district: DistrictName) => {
    const newLoc: UserSelectedLocation = {
      district,
      taluk,
      locality: `All ${taluk}`,
      is_all: false,
    };
    setLocation(newLoc);
    setOutsideNotice(null);
    showToast({
      type: 'success',
      title: `${taluk} Taluk`,
      message: `Searching across all localities in ${taluk}, ${district}`,
    });
    closePicker();
  };

  const handleSelectLocality = (loc: LocationItem) => {
    setLocation({
      district: loc.district,
      taluk: loc.taluk,
      locality: loc.locality,
      pincode: loc.pincode,
      latitude: loc.latitude,
      longitude: loc.longitude,
      is_gps: false,
      is_all: false,
    });
    setOutsideNotice(null);
    showToast({
      type: 'success',
      title: 'Location Set',
      message: `Set to ${loc.locality}, ${loc.taluk} (${loc.district})`,
    });
    closePicker();
  };

  const handleDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) return;
    if (val === 'ALL') {
      handleSelectAllCoastal();
    } else if (val === 'ALL_DK') {
      handleSelectDistrictWide('Dakshina Kannada');
    } else if (val === 'ALL_UDUPI') {
      handleSelectDistrictWide('Udupi');
    } else {
      const found = activeLocations.find((l) => l.id === val);
      if (found) {
        handleSelectLocality(found);
      }
    }
  };

  const handleGpsClick = async () => {
    setOutsideNotice(null);
    const res = await detectGpsLocation();
    if (res.success) {
      showToast({
        type: 'success',
        title: 'Location Detected',
        message: res.message,
      });
      closePicker();
    } else {
      setOutsideNotice(
        'You are currently outside our service area (Dakshina Kannada & Udupi). Please select All Coastal Karnataka or choose your town below.'
      );
      showToast({
        type: 'warning',
        title: 'Outside Service Area',
        message: 'You are currently outside Dakshina Kannada & Udupi.',
      });
    }
  };

  const isAllSelected = Boolean(selectedLocation.is_all || (selectedLocation.taluk === 'ALL' && (!selectedLocation.district || selectedLocation.district === 'ALL')));

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-4 bg-ocean-950/85 backdrop-blur-md animate-in fade-in duration-200 w-full max-w-full box-border">
      <div className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl shadow-cyan-950/80 flex flex-col max-h-[92vh] box-border">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-ocean-700/60 flex items-center justify-between bg-ocean-850">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-aqua-500/20 text-aqua-400 border border-aqua-500/30">
              <MapPin className="w-5 h-5 text-cyanGlow" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-heading">Choose Your Location</h3>
              <p className="text-xs text-slate-400">Discover fish breeders & aquarium shops in coastal hubs</p>
            </div>
          </div>
          <button
            onClick={closePicker}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-ocean-700/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TOP QUICK ACTION 1: ALL COASTAL KARNATAKA (SEARCH EVERYWHERE) */}
        <div className="p-3.5 sm:p-4 border-b border-ocean-700/60 bg-gradient-to-r from-ocean-850 to-aqua-950/40 space-y-2.5">
          <button
            type="button"
            onClick={handleSelectAllCoastal}
            className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all ${
              isAllSelected
                ? 'bg-gradient-to-r from-aqua-500/30 to-cyanGlow/20 border-cyanGlow text-white shadow-glow-cyan/20 ring-1 ring-cyanGlow/40'
                : 'bg-ocean-800/80 border-aqua-500/30 hover:border-cyanGlow hover:bg-ocean-800 text-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyanGlow flex-shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm text-white flex items-center gap-2">
                  <span>All Coastal Karnataka (All Taluks)</span>
                  {isAllSelected && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyanGlow/20 text-cyanGlow border border-cyanGlow/40 font-mono">
                      Active Default
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300">
                  Search everywhere across all towns in Dakshina Kannada & Udupi
                </p>
              </div>
            </div>
            {isAllSelected && <Check className="w-5 h-5 text-cyanGlow flex-shrink-0 ml-2" />}
          </button>

          {/* GPS Quick Action Button */}
          <button
            type="button"
            onClick={handleGpsClick}
            disabled={isDetectingGps}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-cyanGlow font-semibold text-xs border border-ocean-700 hover:border-cyanGlow/40 transition-all disabled:opacity-60"
          >
            {isDetectingGps ? (
              <>
                <Compass className="w-3.5 h-3.5 animate-spin" />
                <span>Detecting GPS Location...</span>
              </>
            ) : (
              <>
                <Navigation className="w-3.5 h-3.5 text-cyanGlow" />
                <span>Use My Exact GPS Location</span>
              </>
            )}
          </button>

          {/* Outside Area Notice Banner */}
          {outsideNotice && (
            <div className="p-3 rounded-2xl bg-amber-950/90 border border-amber-500/50 text-amber-200 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-amber-300 text-xs">
                  Outside Coastal Service Area
                </p>
                <p className="text-[11px] text-slate-300">
                  Select <strong>All Coastal Karnataka</strong> or pick a town from the menu below.
                </p>
              </div>
            </div>
          )}

          {/* Master Town Dropdown Menu */}
          <div className="space-y-1 pt-1">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Or Quick Dropdown Selection</span>
              <span className="text-[10px] text-cyanGlow font-normal">All Hubs</span>
            </label>
            <div className="relative">
              <select
                onChange={handleDropdownChange}
                value={isAllSelected ? 'ALL' : (selectedLocation.locality || '')}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs font-medium text-slate-100 bg-ocean-950 appearance-none pr-9 border-aqua-500/40 focus:border-cyanGlow cursor-pointer"
              >
                <option value="ALL" className="bg-ocean-950 text-cyanGlow font-bold">
                  🌊 All Coastal Karnataka (Entire Region — All Taluks & Towns)
                </option>
                <option value="ALL_DK" className="bg-ocean-950 text-sky-400 font-bold">
                  📍 All Dakshina Kannada (Mangalore, Puttur, Bantwal, Belthangady, Sullia...)
                </option>
                <option value="ALL_UDUPI" className="bg-ocean-950 text-emerald-400 font-bold">
                  📍 All Udupi District (Udupi, Manipal, Kundapura, Karkala, Kaup...)
                </option>

                <optgroup label="📍 Dakshina Kannada Towns" className="bg-ocean-950 text-cyanGlow font-bold">
                  {dkLocations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-ocean-900 text-slate-200 font-normal">
                      {loc.locality} — {loc.taluk} (PIN {loc.pincode})
                    </option>
                  ))}
                </optgroup>

                <optgroup label="📍 Udupi Towns" className="bg-ocean-950 text-emerald-400 font-bold">
                  {udupiLocations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-ocean-900 text-slate-200 font-normal">
                      {loc.locality} — {loc.taluk} (PIN {loc.pincode})
                    </option>
                  ))}
                </optgroup>
              </select>
              <ChevronDown className="w-4 h-4 text-cyanGlow absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* District Selector Tabs */}
        <div className="px-4 sm:px-5 pt-3 pb-1">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
            Browse by District & Taluk
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['Dakshina Kannada', 'Udupi'] as DistrictName[]).map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => {
                  setSelectedDistrict(dist);
                  setSelectedTaluk('');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                  selectedDistrict === dist
                    ? 'bg-aqua-500/20 border-aqua-400 text-cyanGlow shadow-glow-cyan/20'
                    : 'bg-ocean-800/60 border-ocean-700 text-slate-300 hover:bg-ocean-750'
                }`}
              >
                {dist}
              </button>
            ))}
          </div>
        </div>

        {/* Taluk Chips & Search */}
        <div className="px-4 sm:px-5 py-2 space-y-2">
          {/* Entire District Shortcut Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectDistrictWide(selectedDistrict)}
              className="w-full py-1.5 px-3 rounded-xl bg-ocean-800 hover:bg-ocean-750 border border-aqua-500/30 text-cyanGlow text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Select All Taluks in {selectedDistrict}</span>
            </button>
          </div>

          <div>
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setSelectedTaluk('')}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                  !selectedTaluk
                    ? 'bg-aqua-400 text-ocean-950 font-bold border-aqua-400'
                    : 'bg-ocean-800/70 border-ocean-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                All {selectedDistrict} Taluks
              </button>
              {availableTaluks.map((taluk) => (
                <button
                  key={taluk}
                  type="button"
                  onClick={() => setSelectedTaluk(taluk)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                    selectedTaluk === taluk
                      ? 'bg-aqua-400 text-ocean-950 font-bold border-aqua-400'
                      : 'bg-ocean-800/70 border-ocean-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {taluk}
                </button>
              ))}
            </div>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Search locality in ${selectedDistrict} (Kadri, Manipal, Surathkal)...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Localities List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-2 space-y-1 min-h-[120px]">
          {selectedTaluk && (
            <button
              type="button"
              onClick={() => handleSelectTalukWide(selectedTaluk, selectedDistrict)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl border border-dashed border-cyanGlow/60 bg-cyan-950/30 text-left transition-all hover:bg-cyan-950/50 mb-1"
            >
              <div>
                <div className="font-bold text-xs text-cyanGlow flex items-center gap-1.5">
                  <span>All Towns in {selectedTaluk} Taluk</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  Search across all breeders & stores in {selectedTaluk}
                </div>
              </div>
              <Check className="w-4 h-4 text-cyanGlow flex-shrink-0" />
            </button>
          )}

          {filteredLocalities.length === 0 ? (
            <div className="py-4 text-center text-slate-400 text-xs">
              No localities match your search in {selectedDistrict}.
            </div>
          ) : (
            filteredLocalities.map((loc) => {
              const isSelected =
                !selectedLocation.is_all &&
                selectedLocation.locality === loc.locality &&
                selectedLocation.district === loc.district;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => handleSelectLocality(loc)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-aqua-500/20 border-cyanGlow text-white shadow-glow-cyan/20'
                      : 'bg-ocean-800/40 border-ocean-700/50 hover:bg-ocean-750 hover:border-aqua-500/30 text-slate-200'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-xs flex items-center gap-1.5">
                      <span>{loc.locality}</span>
                      {isSelected && <span className="text-[10px] bg-cyanGlow/20 text-cyanGlow px-1.5 py-0.2 rounded">Current</span>}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {loc.taluk} Taluk • PIN {loc.pincode}
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-cyanGlow flex-shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-ocean-850 border-t border-ocean-700/40 text-center flex items-center justify-between px-4 sm:px-5">
          <p className="text-[11px] text-slate-400">
            Selected:{' '}
            <span className="text-cyanGlow font-semibold">
              {selectedLocation.is_all
                ? 'All Coastal Karnataka'
                : selectedLocation.locality || selectedLocation.taluk || 'All Coastal Karnataka'}
            </span>
          </p>
          <button
            type="button"
            onClick={() => {
              closePicker();
              navigate('/fish');
            }}
            className="text-xs text-aqua-400 hover:text-cyanGlow font-semibold underline"
          >
            Explore Listings →
          </button>
        </div>
      </div>
    </div>
  );
};
