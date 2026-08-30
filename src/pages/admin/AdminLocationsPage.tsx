import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { LocationItem, DistrictName } from '../../types/location';
import { MapPin, Search, Plus, X } from 'lucide-react';

export const AdminLocationsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Add Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [district, setDistrict] = useState<DistrictName>('Dakshina Kannada');
  const [taluk, setTaluk] = useState('');
  const [town, setTown] = useState('');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');
  const [latitude] = useState<number | ''>(12.87);
  const [longitude] = useState<number | ''>(74.85);

  const loadLocations = () => {
    setLocations(dbService.getLocations());
  };

  useEffect(() => {
    loadLocations();
  }, []);

  const filteredLocations = locations.filter((loc) => {
    const matchDistrict = districtFilter === 'ALL' || loc.district === districtFilter;
    const matchSearch =
      !searchQuery ||
      loc.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.taluk.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.pincode.includes(searchQuery);
    return matchDistrict && matchSearch;
  });

  const handleToggleActive = (loc: LocationItem) => {
    dbService.toggleLocation(loc.id);
    loadLocations();
    showToast({
      type: 'info',
      title: 'Location Status Updated',
      message: `${loc.locality} is now ${!loc.active ? 'Active' : 'Disabled'}.`,
    });
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taluk.trim() || !locality.trim() || !pincode.trim()) return;

    const newLoc: LocationItem = {
      id: `loc_${Date.now()}`,
      district,
      taluk: taluk.trim(),
      town: town.trim() || taluk.trim(),
      locality: locality.trim(),
      pincode: pincode.trim(),
      latitude: typeof latitude === 'number' ? latitude : 12.87,
      longitude: typeof longitude === 'number' ? longitude : 74.85,
      active: true,
    };

    dbService.saveLocation(newLoc);

    if (user) {
      dbService.addAuditLog({
        id: `aud_${Date.now()}`,
        admin_id: user.id,
        admin_name: user.name,
        action: 'LOCATION_ADDED',
        target_type: 'LOCATION',
        target_id: newLoc.id,
        target_name: `${newLoc.locality}, ${newLoc.taluk}`,
        timestamp: new Date().toISOString(),
      });
    }

    showToast({
      type: 'success',
      title: 'Location Added',
      message: `${newLoc.locality}, ${newLoc.taluk} added to the platform directory.`,
    });

    setIsModalOpen(false);
    loadLocations();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
              Geographic Registry
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Dakshina Kannada & Udupi Locations ({locations.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Admin-managed coastal localities, pincodes, and coordinates
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs shadow-glow-cyan"
          >
            <Plus className="w-4 h-4" />
            <span>Add Locality</span>
          </button>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex gap-1.5 p-1 rounded-2xl bg-ocean-900 border border-ocean-800">
            {['ALL', 'Dakshina Kannada', 'Udupi'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDistrictFilter(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  districtFilter === d
                    ? 'bg-aqua-500 text-ocean-950 shadow-glow-cyan/50 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search locality, taluk, PIN (Kadri, Manipal)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Locations Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-ocean-800 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ocean-900/90 text-slate-400 uppercase tracking-wider border-b border-ocean-800">
                <tr>
                  <th className="p-4">Locality / Area</th>
                  <th className="p-4">Taluk</th>
                  <th className="p-4">District</th>
                  <th className="p-4">Pincode</th>
                  <th className="p-4">Coordinates</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60 text-slate-300">
                {filteredLocations.map((loc) => (
                  <tr key={loc.id} className="hover:bg-ocean-900/50 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                      <span>{loc.locality}</span>
                    </td>

                    <td className="p-4 text-slate-200">{loc.taluk}</td>
                    <td className="p-4 text-cyanGlow font-medium">{loc.district}</td>
                    <td className="p-4 font-mono">{loc.pincode}</td>
                    <td className="p-4 font-mono text-[11px] text-slate-400">
                      {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                    </td>

                    <td className="p-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          loc.active
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {loc.active ? 'ACTIVE' : 'DISABLED'}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(loc)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                          loc.active
                            ? 'bg-rose-950/40 text-rose-300 border-rose-500/30'
                            : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {loc.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-md animate-in fade-in">
            <form
              onSubmit={handleAddLocation}
              className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl p-6 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
                <h3 className="text-base font-bold text-white font-heading">
                  Add Coastal Locality
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as DistrictName)}
                  className="w-full px-3 py-2 rounded-xl glass-input"
                >
                  <option value="Dakshina Kannada" className="bg-ocean-900">Dakshina Kannada</option>
                  <option value="Udupi" className="bg-ocean-900">Udupi</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Taluk</label>
                  <input
                    type="text"
                    required
                    value={taluk}
                    onChange={(e) => setTaluk(e.target.value)}
                    placeholder="e.g. Mangalore"
                    className="w-full px-3 py-2 rounded-xl glass-input"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Town / City</label>
                  <input
                    type="text"
                    value={town}
                    onChange={(e) => setTown(e.target.value)}
                    placeholder="e.g. Mangalore"
                    className="w-full px-3 py-2 rounded-xl glass-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Locality</label>
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Kadri Hills"
                    className="w-full px-3 py-2 rounded-xl glass-input"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="575002"
                    className="w-full px-3 py-2 rounded-xl glass-input font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold"
                >
                  Save Locality
                </button>
              </div>
            </form>
          </div>
        )}

      </main>
    </div>
  );
};
