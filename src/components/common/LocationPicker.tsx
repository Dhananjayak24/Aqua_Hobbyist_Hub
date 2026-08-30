import React, { useState, useMemo } from 'react';
import { useLocation } from '../../context/LocationContext';
import { useToast } from '../../context/ToastContext';
import { DistrictName, LocationItem } from '../../types/location';
import { MapPin, Navigation, Search, X, Check, Compass, AlertTriangle, ChevronDown } from 'lucide-react';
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
    selectedLocation.district || 'Dakshina Kannada'
  );
  const [selectedTaluk, setSelectedTaluk] = useState<string>(selectedLocation.taluk || '');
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
      const matchTaluk = !selectedTaluk || loc.taluk === selectedTaluk;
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

  const handleSelectLocality = (loc: LocationItem) => {
    setLocation({
      district: loc.district,
      taluk: loc.taluk,
      locality: loc.locality,
      pincode: loc.pincode,
      latitude: loc.latitude,
      longitude: loc.longitude,
      is_gps: false,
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
    const locId = e.target.value;
    if (!locId) return;
    const found = activeLocations.find((l) => l.id === locId);
    if (found) {
      handleSelectLocality(found);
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
        'You are currently outside our service area (Dakshina Kannada & Udupi). Please select a location from the dropdown menu below.'
      );
      showToast({
        type: 'warning',
        title: 'Outside Service Area',
        message: 'You are currently outside Dakshina Kannada & Udupi.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-ocean-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl shadow-cyan-950/80 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-ocean-700/60 flex items-center justify-between bg-ocean-850">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-aqua-500/20 text-aqua-400 border border-aqua-500/30">
              <MapPin className="w-5 h-5 text-cyanGlow" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-heading">Choose Your Location</h3>
              <p className="text-xs text-slate-400">Discover fish breeders & aquarium shops near you</p>
            </div>
          </div>
          <button
            onClick={closePicker}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-ocean-700/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Quick Action Button */}
        <div className="p-4 border-b border-ocean-700/40 bg-gradient-to-r from-ocean-800/60 to-ocean-850/80 space-y-3">
          <button
            type="button"
            onClick={handleGpsClick}
            disabled={isDetectingGps}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm transition-all shadow-md shadow-cyan-500/20 active:scale-[0.99] disabled:opacity-60"
          >
            {isDetectingGps ? (
              <>
                <Compass className="w-4 h-4 animate-spin" />
                <span>Detecting GPS Location...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4" />
                <span>Use My Current Location (GPS)</span>
              </>
            )}
          </button>

          {/* Outside Area Notice Banner */}
          {outsideNotice && (
            <div className="p-3.5 rounded-2xl bg-amber-950/90 border border-amber-500/50 text-amber-200 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-amber-300 text-xs">
                  You are currently outside our service area
                </p>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Aqua Hobbyists Hub operates across <strong>Dakshina Kannada & Udupi</strong>. Please select your town from the dropdown menu below:
                </p>
              </div>
            </div>
          )}

          {/* Master Town Dropdown Menu */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Select Town from Dropdown</span>
              <span className="text-[10px] text-cyanGlow font-normal">Dakshina Kannada & Udupi</span>
            </label>
            <div className="relative">
              <select
                onChange={handleDropdownChange}
                defaultValue=""
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-medium text-slate-100 bg-ocean-950 appearance-none pr-9 border-aqua-500/40 focus:border-cyanGlow cursor-pointer"
              >
                <option value="" disabled className="bg-ocean-950 text-slate-400">
                  -- Select a town or locality --
                </option>

                <optgroup label="📍 Dakshina Kannada (Mangalore, Ullal, Bantwal, Puttur, Sullia, Mulki, Moodbidri, Belthangady)" className="bg-ocean-950 text-cyanGlow font-bold">
                  {dkLocations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-ocean-900 text-slate-200 font-normal">
                      {loc.locality} — {loc.taluk} (PIN {loc.pincode})
                    </option>
                  ))}
                </optgroup>

                <optgroup label="📍 Udupi (Manipal, Malpe, Kundapura, Karkala, Kaup, Brahmavara)" className="bg-ocean-950 text-emerald-400 font-bold">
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
        <div className="px-5 pt-3 pb-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
            Or Browse by District & Taluk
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
        <div className="px-5 py-2 space-y-2.5">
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
                All Taluks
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
              placeholder={`Search locality (Kadri, Manipal, Surathkal, BC Road)...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Localities List */}
        <div className="flex-1 overflow-y-auto px-5 py-2 space-y-1 min-h-[140px]">
          {filteredLocalities.length === 0 ? (
            <div className="py-6 text-center text-slate-400 text-xs">
              No localities match your search in {selectedDistrict}.
            </div>
          ) : (
            filteredLocalities.map((loc) => {
              const isSelected =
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
        <div className="p-3 bg-ocean-850 border-t border-ocean-700/40 text-center flex items-center justify-between px-5">
          <p className="text-[11px] text-slate-400">
            Selected: <span className="text-cyanGlow font-semibold">{selectedLocation.locality || 'Mangalore'}</span>, {selectedLocation.taluk || 'Mangalore'}
          </p>
          <button
            type="button"
            onClick={() => {
              closePicker();
              navigate('/fish');
            }}
            className="text-xs text-aqua-400 hover:text-cyanGlow font-semibold underline"
          >
            Explore Fish Here →
          </button>
        </div>
      </div>
    </div>
  );
};
