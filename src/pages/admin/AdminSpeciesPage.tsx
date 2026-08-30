import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { Species, Variety, WaterType, CareLevel, Temperament } from '../../types/catalog';
import {
  Fish,
  Search,
  Plus,
  ShieldAlert,
  Tag,
  AlertTriangle,
  X,
  Edit,
} from 'lucide-react';

export const AdminSpeciesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [varieties, setVarieties] = useState<Variety[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterWater, setFilterWater] = useState<string>('ALL');

  // Species Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSpecies, setEditingSpecies] = useState<Species | null>(null);
  const [name, setName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [waterType, setWaterType] = useState<WaterType>('FRESHWATER');
  const [temperament, setTemperament] = useState<Temperament>('COMMUNITY');
  const [careLevel, setCareLevel] = useState<CareLevel>('EASY');
  const [isRestricted, setIsRestricted] = useState(false);
  const [description, setDescription] = useState('');

  // Variety Inspector Modal
  const [viewingSpecies, setViewingSpecies] = useState<Species | null>(null);
  const [newVarietyName, setNewVarietyName] = useState('');
  const [newMorphInput, setNewMorphInput] = useState('');

  const loadData = () => {
    setSpeciesList(dbService.getSpecies());
    setVarieties(dbService.getVarieties());
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredSpecies = speciesList.filter((sp) => {
    const matchWater = filterWater === 'ALL' || sp.water_type === filterWater;
    const matchSearch =
      !searchQuery ||
      sp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sp.scientific_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchWater && matchSearch;
  });

  const handleOpenAdd = (sp?: Species) => {
    if (sp) {
      setEditingSpecies(sp);
      setName(sp.name);
      setScientificName(sp.scientific_name);
      setWaterType(sp.water_type);
      setTemperament(sp.temperament);
      setCareLevel(sp.care_level);
      setIsRestricted(sp.is_restricted);
      setDescription(sp.description || '');
    } else {
      setEditingSpecies(null);
      setName('');
      setScientificName('');
      setWaterType('FRESHWATER');
      setTemperament('COMMUNITY');
      setCareLevel('EASY');
      setIsRestricted(false);
      setDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSaveSpecies = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const spId = editingSpecies ? editingSpecies.id : `sp_${Date.now()}`;
    const newSp: Species = {
      id: spId,
      name: name.trim(),
      scientific_name: scientificName.trim(),
      category_id: 'cat_fish',
      water_type: waterType,
      temperament,
      care_level: careLevel,
      is_restricted: isRestricted,
      active: true,
      description: description.trim(),
    };

    dbService.saveSpecies(newSp);

    // Audit log
    if (user) {
      dbService.addAuditLog({
        id: `aud_${Date.now()}`,
        admin_id: user.id,
        admin_name: user.name,
        action: 'SPECIES_ADDED',
        target_type: 'SPECIES',
        target_id: spId,
        target_name: newSp.name,
        timestamp: new Date().toISOString(),
      });
    }

    showToast({
      type: 'success',
      title: 'Species Saved',
      message: `${newSp.name} added to the species database.`,
    });

    setIsModalOpen(false);
    loadData();
  };

  const handleToggleRestricted = (sp: Species) => {
    dbService.toggleSpeciesRestricted(sp.id);
    loadData();
    showToast({
      type: 'warning',
      title: 'Restriction Status Updated',
      message: `${sp.name} restriction marked as ${!sp.is_restricted ? 'RESTRICTED' : 'STANDARD'}.`,
    });
  };

  const handleToggleActive = (sp: Species) => {
    dbService.toggleSpeciesActive(sp.id);
    loadData();
  };

  const handleAddVariety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingSpecies || !newVarietyName.trim()) return;

    const morphsList = newMorphInput
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    const newVar: Variety = {
      id: `var_${Date.now()}`,
      species_id: viewingSpecies.id,
      name: newVarietyName.trim(),
      morphs: morphsList.length > 0 ? morphsList : [newVarietyName.trim()],
      active: true,
    };

    dbService.saveVariety(newVar);
    setNewVarietyName('');
    setNewMorphInput('');
    loadData();

    showToast({
      type: 'success',
      title: 'Variety Added',
      message: `${newVar.name} recorded under ${viewingSpecies.name}.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
              Biological Catalog
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Species & Varieties Database ({speciesList.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage ornamental fish species, breeding strains, color morphs, and restricted list
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAdd()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs shadow-glow-cyan"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Species</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex gap-1.5 p-1 rounded-2xl bg-ocean-900 border border-ocean-800">
            {['ALL', 'FRESHWATER', 'BRACKISH', 'SALTWATER'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterWater(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filterWater === type
                    ? 'bg-aqua-500 text-ocean-950 shadow-glow-cyan/50 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search species (Guppy, Betta, Discus)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl glass-input placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Species Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-ocean-800 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ocean-900/90 text-slate-400 uppercase tracking-wider border-b border-ocean-800">
                <tr>
                  <th className="p-4">Species Common Name</th>
                  <th className="p-4">Scientific Name</th>
                  <th className="p-4">Water & Care</th>
                  <th className="p-4">Temperament</th>
                  <th className="p-4">Known Varieties</th>
                  <th className="p-4">Restricted?</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-800/60 text-slate-300">
                {filteredSpecies.map((sp) => {
                  const spVarieties = varieties.filter((v) => v.species_id === sp.id);

                  return (
                    <tr key={sp.id} className="hover:bg-ocean-900/50 transition-colors">
                      <td className="p-4 font-bold text-white flex items-center gap-2">
                        <Fish className="w-4 h-4 text-cyanGlow flex-shrink-0" />
                        <span>{sp.name}</span>
                      </td>

                      <td className="p-4 italic text-slate-400">{sp.scientific_name}</td>

                      <td className="p-4">
                        <span className="text-[11px] font-semibold text-cyanGlow">{sp.water_type}</span>
                        <span className="text-[10px] text-slate-400 block">{sp.care_level} Care</span>
                      </td>

                      <td className="p-4 font-medium text-slate-300">{sp.temperament}</td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => setViewingSpecies(sp)}
                          className="inline-flex items-center gap-1 text-[11px] bg-ocean-800 hover:bg-ocean-750 px-2 py-0.5 rounded border border-ocean-700 text-aqua-400 hover:text-cyanGlow"
                        >
                          <Tag className="w-3 h-3" />
                          <span>{spVarieties.length} Varieties</span>
                        </button>
                      </td>

                      <td className="p-4">
                        {sp.is_restricted ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-500/40">
                            <AlertTriangle className="w-3 h-3" />
                            <span>RESTRICTED</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-medium">Standard</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            sp.active
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : 'bg-slate-900 text-slate-400'
                          }`}
                        >
                          {sp.active ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>

                      <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleRestricted(sp)}
                          className="p-1.5 rounded-lg bg-ocean-800 hover:bg-ocean-750 text-slate-300 hover:text-rose-400 transition-colors"
                          title="Toggle Legal / Wildlife Restriction"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenAdd(sp)}
                          className="p-1.5 rounded-lg bg-ocean-800 hover:bg-ocean-750 text-slate-300 hover:text-white transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(sp)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            sp.active
                              ? 'bg-rose-950/40 text-rose-300 border-rose-500/30'
                              : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {sp.active ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Variety Inspector / Add Modal */}
        {viewingSpecies && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-md animate-in fade-in">
            <div className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
                <div>
                  <h3 className="text-base font-bold text-white font-heading">
                    Varieties & Morphs: {viewingSpecies.name}
                  </h3>
                  <p className="text-xs text-slate-400 italic">{viewingSpecies.scientific_name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingSpecies(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Existing varieties list */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {varieties
                  .filter((v) => v.species_id === viewingSpecies.id)
                  .map((v) => (
                    <div
                      key={v.id}
                      className="p-3 rounded-xl bg-ocean-950/70 border border-ocean-800 space-y-1.5"
                    >
                      <span className="font-bold text-white block text-sm">{v.name}</span>
                      <div className="flex flex-wrap gap-1">
                        {v.morphs.map((m) => (
                          <span
                            key={m}
                            className="bg-aqua-950 text-cyanGlow text-[10px] px-2 py-0.5 rounded border border-aqua-500/30"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                {varieties.filter((v) => v.species_id === viewingSpecies.id).length === 0 && (
                  <p className="text-slate-400 text-center py-4">No specific varieties listed yet.</p>
                )}
              </div>

              {/* Add Variety Form */}
              <form onSubmit={handleAddVariety} className="pt-3 border-t border-ocean-800 space-y-2">
                <span className="font-bold text-white block">Add New Strain / Variety</span>
                <input
                  type="text"
                  required
                  value={newVarietyName}
                  onChange={(e) => setNewVarietyName(e.target.value)}
                  placeholder="Variety Name (e.g. Halfmoon, Moscow, Ranchu)"
                  className="w-full px-3 py-2 rounded-xl glass-input"
                />
                <input
                  type="text"
                  value={newMorphInput}
                  onChange={(e) => setNewMorphInput(e.target.value)}
                  placeholder="Color morphs separated by commas (e.g. Blue, Black, Red)"
                  className="w-full px-3 py-2 rounded-xl glass-input"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold"
                >
                  Save Variety
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Add/Edit Species Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-md animate-in fade-in">
            <form
              onSubmit={handleSaveSpecies}
              className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
                <h3 className="text-base font-bold text-white font-heading">
                  {editingSpecies ? 'Edit Species' : 'Add New Ornamental Species'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Common Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Cardinal Tetra"
                    className="w-full px-3 py-2.5 rounded-xl glass-input"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Scientific Name</label>
                  <input
                    type="text"
                    value={scientificName}
                    onChange={(e) => setScientificName(e.target.value)}
                    placeholder="e.g. Paracheirodon axelrodi"
                    className="w-full px-3 py-2.5 rounded-xl glass-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Water Type</label>
                  <select
                    value={waterType}
                    onChange={(e) => setWaterType(e.target.value as WaterType)}
                    className="w-full px-3 py-2 rounded-xl glass-input"
                  >
                    <option value="FRESHWATER" className="bg-ocean-900">FRESHWATER</option>
                    <option value="BRACKISH" className="bg-ocean-900">BRACKISH</option>
                    <option value="SALTWATER" className="bg-ocean-900">SALTWATER</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Care Level</label>
                  <select
                    value={careLevel}
                    onChange={(e) => setCareLevel(e.target.value as CareLevel)}
                    className="w-full px-3 py-2 rounded-xl glass-input"
                  >
                    <option value="EASY" className="bg-ocean-900">EASY</option>
                    <option value="MODERATE" className="bg-ocean-900">MODERATE</option>
                    <option value="ADVANCED" className="bg-ocean-900">ADVANCED</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Temperament</label>
                  <select
                    value={temperament}
                    onChange={(e) => setTemperament(e.target.value as Temperament)}
                    className="w-full px-3 py-2 rounded-xl glass-input"
                  >
                    <option value="COMMUNITY" className="bg-ocean-900">COMMUNITY</option>
                    <option value="SEMI_AGGRESSIVE" className="bg-ocean-900">SEMI_AGGRESSIVE</option>
                    <option value="AGGRESSIVE" className="bg-ocean-900">AGGRESSIVE</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Species Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Overview, tank size recommendations, feeding habits..."
                  className="w-full px-3 py-2.5 rounded-xl glass-input"
                />
              </div>

              <div className="p-3 rounded-xl bg-ocean-950 border border-ocean-800">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={isRestricted}
                    onChange={(e) => setIsRestricted(e.target.checked)}
                    className="rounded border-rose-500/40 text-rose-500 focus:ring-0"
                  />
                  <span>Mark as Wildlife / Legally Restricted Species</span>
                </label>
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
                  Save Species
                </button>
              </div>
            </form>
          </div>
        )}

      </main>
    </div>
  );
};
