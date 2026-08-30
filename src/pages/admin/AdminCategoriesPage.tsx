import React, { useState, useEffect } from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { Category } from '../../types/catalog';
import { Layers, Plus, X, Edit } from 'lucide-react';

export const AdminCategoriesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);

  const loadCategories = () => {
    setCategories(dbService.getCategories());
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenAddModal = (cat?: Category) => {
    if (cat) {
      setEditingCat(cat);
      setName(cat.name);
      setSlug(cat.slug);
      setDescription(cat.description);
      setDisplayOrder(cat.display_order);
    } else {
      setEditingCat(null);
      setName('');
      setSlug('');
      setDescription('');
      setDisplayOrder(categories.length + 1);
    }
    setIsModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const catId = editingCat ? editingCat.id : `cat_${Date.now()}`;
    const newCat: Category = {
      id: catId,
      name: name.trim(),
      slug: slug.trim().toLowerCase() || name.toLowerCase().replace(/\s+/g, '-'),
      icon: editingCat?.icon || 'Fish',
      description: description.trim(),
      display_order: displayOrder,
      active: true,
    };

    dbService.saveCategory(newCat);

    // Audit log
    if (user) {
      dbService.addAuditLog({
        id: `aud_${Date.now()}`,
        admin_id: user.id,
        admin_name: user.name,
        action: 'CATEGORY_UPDATED',
        target_type: 'CATEGORY',
        target_id: catId,
        target_name: newCat.name,
        timestamp: new Date().toISOString(),
      });
    }

    showToast({
      type: 'success',
      title: 'Category Saved',
      message: `${newCat.name} updated successfully.`,
    });

    setIsModalOpen(false);
    loadCategories();
  };

  const toggleCategoryActive = (cat: Category) => {
    const updated = { ...cat, active: !cat.active };
    dbService.saveCategory(updated);
    loadCategories();
    showToast({
      type: 'info',
      title: 'Category Status Toggled',
      message: `${cat.name} is now ${updated.active ? 'Active' : 'Inactive'}.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
              Taxonomy Management
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Marketplace Categories ({categories.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Top-level departments and navigational categories
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAddModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-xs shadow-glow-cyan"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="p-5 rounded-2xl glass-panel border border-ocean-800 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-ocean-900 text-cyanGlow border border-ocean-700">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">{cat.name}</h3>
                      <span className="text-[11px] font-mono text-cyanGlow">/{cat.slug}</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      cat.active
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {cat.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{cat.description}</p>
              </div>

              <div className="pt-3 border-t border-ocean-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Order: #{cat.display_order}</span>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenAddModal(cat)}
                    className="p-1.5 rounded-lg bg-ocean-800 hover:bg-ocean-750 text-slate-300 hover:text-white transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCategoryActive(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                      cat.active
                        ? 'bg-rose-950/40 text-rose-300 border-rose-500/30'
                        : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {cat.active ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-950/80 backdrop-blur-md animate-in fade-in">
            <form
              onSubmit={handleSaveCategory}
              className="bg-ocean-900 border border-aqua-400/30 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl p-6 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
                <h3 className="text-base font-bold text-white font-heading">
                  {editingCat ? 'Edit Category' : 'Add New Category'}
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
                <label className="text-slate-300 font-semibold block mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aquatic Plants"
                  className="w-full px-3 py-2.5 rounded-xl glass-input"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. plants"
                  className="w-full px-3 py-2.5 rounded-xl glass-input"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Category description..."
                  className="w-full px-3 py-2.5 rounded-xl glass-input"
                />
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        )}

      </main>
    </div>
  );
};
