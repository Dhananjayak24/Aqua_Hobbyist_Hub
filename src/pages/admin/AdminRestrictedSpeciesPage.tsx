import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { AdminNav } from '../../components/admin/AdminNav';
import { useToast } from '../../context/ToastContext';
import { Species, SpeciesRestrictionLevel } from '../../types/catalog';
import {
  ShieldAlert,
  Search,
  Info,
  Plus,
} from 'lucide-react';

export const AdminRestrictedSpeciesPage: React.FC = () => {
  const { showToast } = useToast();

  const [speciesList, setSpeciesList] = useState<Species[]>(dbService.getSpecies());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');

  const [editingSpecies, setEditingSpecies] = useState<Species | null>(null);
  const [editLevel, setEditLevel] = useState<SpeciesRestrictionLevel>('NORMAL');
  const [editNotes, setEditNotes] = useState<string>('');

  const listings = dbService.getListings();

  const refreshSpecies = () => {
    setSpeciesList(dbService.getSpecies());
  };

  const filteredSpecies = speciesList.filter((sp) => {
    const level = sp.restriction_level || (sp.is_restricted ? 'RESTRICTED' : 'NORMAL');
    const matchFilter = filterLevel === 'ALL' || level === filterLevel;
    const matchQuery =
      !searchQuery ||
      sp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sp.scientific_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchQuery;
  });

  const handleOpenEdit = (sp: Species) => {
    setEditingSpecies(sp);
    setEditLevel(sp.restriction_level || (sp.is_restricted ? 'RESTRICTED' : 'NORMAL'));
    setEditNotes(sp.restriction_notes || '');
  };

  const handleSaveRestriction = () => {
    if (!editingSpecies) return;

    dbService.updateSpeciesRestriction(editingSpecies.id, editLevel, editNotes);
    showToast({
      type: 'success',
      title: 'Restriction Updated',
      message: `${editingSpecies.name} is now set to ${editLevel}.`,
    });

    setEditingSpecies(null);
    refreshSpecies();
  };

  const handleCreateTestRestrictedSpecies = () => {
    const testSpecies: Species = {
      id: `sp_test_${Date.now().toString().slice(-4)}`,
      name: 'Exotic Amazonian Cichlid (Demo Restricted)',
      scientific_name: 'Cichlidae spp. (Captive Strain)',
      category_id: 'cat_fish',
      water_type: 'FRESHWATER',
      temperament: 'SEMI_AGGRESSIVE',
      care_level: 'ADVANCED',
      is_restricted: true,
      restriction_level: 'REQUIRES_DOCUMENTATION',
      restriction_notes: 'Requires documentation of captive breeding origin and valid quarantine health certification.',
      active: true,
      image_url: '/assets/other ornamental fishes.jpg',
      description: 'High-value demonstration cichlid subject to permit inspection.',
    };

    dbService.saveSpecies(testSpecies);
    showToast({
      type: 'success',
      title: 'Test Species Created',
      message: 'Added "Exotic Amazonian Cichlid" with REQUIRES_DOCUMENTATION restriction level.',
    });
    refreshSpecies();
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-rose-400 bg-rose-950/80 px-2.5 py-0.5 rounded-full border border-rose-500/30 flex items-center gap-1.5 w-fit">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Regulatory Compliance</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Restricted Species & Wildlife Safety
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Control permit requirements, trade restrictions, and documentation rules for ornamental species
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateTestRestrictedSpecies}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 text-xs font-bold shadow-glow-cyan/30 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Test Restricted Species</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 bg-ocean-900/80 p-1 rounded-2xl border border-ocean-800">
            {[
              { key: 'ALL', label: 'All Species' },
              { key: 'NORMAL', label: 'Normal (Unrestricted)' },
              { key: 'RESTRICTED', label: 'Restricted' },
              { key: 'REQUIRES_DOCUMENTATION', label: 'Requires Documentation' },
              { key: 'NOT_ALLOWED', label: 'Not Allowed / Banned' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilterLevel(f.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterLevel === f.key
                    ? 'bg-aqua-500 text-ocean-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search species name, scientific name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Species Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSpecies.map((sp) => {
            const level = sp.restriction_level || (sp.is_restricted ? 'RESTRICTED' : 'NORMAL');
            const stockCount = listings.filter((l) => l.species_id === sp.id).length;

            return (
              <div
                key={sp.id}
                className={`p-5 rounded-3xl glass-panel border transition-all space-y-3 ${
                  level === 'REQUIRES_DOCUMENTATION'
                    ? 'border-amber-500/50 bg-amber-950/15'
                    : level === 'NOT_ALLOWED'
                    ? 'border-rose-500/50 bg-rose-950/15'
                    : level === 'RESTRICTED'
                    ? 'border-cyan-500/40'
                    : 'border-ocean-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={sp.image_url || '/assets/other ornamental fishes.jpg'}
                      alt={sp.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-ocean-700 flex-shrink-0"
                    />
                    <div>
                      <h3 className="font-bold text-white text-sm">{sp.name}</h3>
                      <p className="text-[11px] text-slate-400 italic">{sp.scientific_name}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                      level === 'REQUIRES_DOCUMENTATION'
                        ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                        : level === 'NOT_ALLOWED'
                        ? 'bg-rose-950 text-rose-300 border-rose-500/40'
                        : level === 'RESTRICTED'
                        ? 'bg-cyan-950 text-cyanGlow border-cyanGlow/40'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {level}
                  </span>
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {sp.description || 'No detailed description.'}
                  </p>
                  {sp.restriction_notes && (
                    <div className="p-2 rounded-xl bg-ocean-900/60 border border-ocean-800 text-[11px] text-amber-300 flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-400" />
                      <span>{sp.restriction_notes}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-ocean-800 text-xs">
                  <span className="text-slate-400 font-mono text-[11px]">
                    {stockCount} Active Listing{stockCount !== 1 ? 's' : ''}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(sp)}
                    className="px-3 py-1 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-cyanGlow hover:text-white font-semibold text-xs border border-ocean-700"
                  >
                    Edit Restriction
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </main>

      {/* Edit Restriction Modal */}
      {editingSpecies && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel-glow border-aqua-500/50 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-cyanGlow" />
              <span>Configure Restriction: {editingSpecies.name}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-300">Restriction Level:</label>
                <select
                  value={editLevel}
                  onChange={(e) => setEditLevel(e.target.value as SpeciesRestrictionLevel)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                >
                  <option value="NORMAL">NORMAL (No special permit required)</option>
                  <option value="RESTRICTED">RESTRICTED (Flagged for admin inspection)</option>
                  <option value="REQUIRES_DOCUMENTATION">
                    REQUIRES_DOCUMENTATION (Seller must upload proof/permit)
                  </option>
                  <option value="NOT_ALLOWED">NOT_ALLOWED (Banned from marketplace)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-300">
                  Regulatory Notes / Seller Instructions:
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Requires captive breeding certificate and quarantine authorization."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-ocean-800">
              <button
                type="button"
                onClick={() => setEditingSpecies(null)}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveRestriction}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 text-xs font-bold shadow-glow-cyan"
              >
                Save Restriction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
