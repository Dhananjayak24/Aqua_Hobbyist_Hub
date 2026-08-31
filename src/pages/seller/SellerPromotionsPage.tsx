import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { monetizationService } from '../../services/monetizationService';
import { PromotionPackage, PromotionRecord } from '../../types/monetization';
import { Listing } from '../../types/listing';
import {
  Sparkles,
  PlusCircle,
  Clock,
  TrendingUp,
  Eye,
  MousePointer,
  ShoppingBag,
  CheckCircle2,
  X,
  Star,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const SellerPromotionsPage: React.FC = () => {
  const { user } = useAuth();
  const [packages, setPackages] = useState<PromotionPackage[]>([]);
  const [sellerPromotions, setSellerPromotions] = useState<PromotionRecord[]>([]);
  const [sellerListings, setSellerListings] = useState<Listing[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedbackModalPromo, setFeedbackModalPromo] = useState<PromotionRecord | null>(null);

  // Form states
  const [selectedListingId, setSelectedListingId] = useState<string>('');
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const [sellerNote, setSellerNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Feedback form state
  const [satisfactionScore, setSatisfactionScore] = useState<number>(5);
  const [wasUseful, setWasUseful] = useState<boolean>(true);
  const [feedbackNote, setFeedbackNote] = useState<string>('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  useEffect(() => {
    setPackages(dbService.getPromotionPackages().filter((p) => p.is_active));
    if (user) {
      setSellerPromotions(dbService.getPromotionsBySeller(user.id));
      const listings = dbService.getListingsBySeller(user.id);
      setSellerListings(listings.filter((l) => l.status === 'APPROVED'));
    }
  }, [user]);

  const activePromotions = sellerPromotions.filter((p) => p.status === 'ACTIVE');
  const pendingPromotions = sellerPromotions.filter(
    (p) => p.status === 'REQUESTED' || p.status === 'UNDER_REVIEW'
  );
  const pastPromotions = sellerPromotions.filter(
    (p) => p.status === 'EXPIRED' || p.status === 'CANCELLED' || p.status === 'REJECTED'
  );

  const selectedPkg = packages.find((p) => p.id === selectedPackageId);

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedPackageId) return;

    // Check if listing is required for this package
    const isProfileOnly = selectedPkg?.promotion_type === 'FEATURED_SELLER';
    if (!isProfileOnly && !selectedListingId) {
      alert('Please select an approved listing to promote.');
      return;
    }

    setIsSubmitting(true);

    try {
      const newPromo = dbService.createPromotionRequest({
        seller_id: user.id,
        listing_id: isProfileOnly ? undefined : selectedListingId,
        promotion_type: selectedPkg!.promotion_type,
        placement: selectedPkg!.placement,
        duration_days: selectedPkg!.duration_days,
        requested_amount_inr: selectedPkg!.base_price_inr,
        seller_note: sellerNote.trim() || undefined,
      });

      setSellerPromotions(dbService.getPromotionsBySeller(user.id));
      setIsModalOpen(false);
      setSelectedListingId('');
      setSelectedPackageId('');
      setSellerNote('');
      setSuccessMessage(
        `Promotion request submitted successfully (ID: ${newPromo.id})! Admin will review shortly.`
      );
      setTimeout(() => setSuccessMessage(null), 8000);
    } catch (err: any) {
      alert('Error creating promotion request: ' + err?.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackModalPromo || !user) return;

    dbService.savePromotionFeedback({
      promotion_id: feedbackModalPromo.id,
      seller_id: user.id,
      was_useful: wasUseful,
      satisfaction_score: satisfactionScore,
      feedback_note: feedbackNote.trim() || undefined,
    });

    setFeedbackSubmitted(true);
    setTimeout(() => {
      setFeedbackModalPromo(null);
      setFeedbackSubmitted(false);
      setFeedbackNote('');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                Seller Promotion Hub
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                Optional Visibility Boosts
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Promote Your Fish & Farm
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Highlight your rare strains in search results, category showcases, and the Kudla homepage.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-ocean-950 text-xs font-bold transition-all shadow-glow-amber/30 transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Request Promotion</span>
            </button>
          </div>
        </div>

        {/* Free Listing Policy Banner */}
        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-700/80 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white">Aqua Kudla Free Marketplace Commitment</span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Standard fish listings, buyer contacts, and purchase requests are completely <strong>FREE</strong> forever. Paid promotions are 100% optional for breeders desiring additional spotlight exposure.
              </p>
            </div>
          </div>
          <Link
            to="/legal/promotion-terms"
            className="text-[11px] text-cyanGlow hover:underline whitespace-nowrap"
          >
            Promotion Terms &rarr;
          </Link>
        </div>

        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500 text-emerald-200 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Active Campaigns Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyanGlow" />
            <span>Active Promotion Campaigns ({activePromotions.length})</span>
          </h2>

          {activePromotions.length === 0 ? (
            <div className="p-8 rounded-3xl glass-panel border border-ocean-800 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">You currently have no active paid promotions running.</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-cyanGlow text-xs font-semibold border border-ocean-700 transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Explore Promotion Options</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePromotions.map((p) => {
                const perf = monetizationService.getCampaignPerformance(p.id);
                return (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl glass-panel-glow border border-amber-500/40 bg-ocean-950/90 space-y-4 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-ocean-950">
                            {p.promotion_type}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            ID: {p.id}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white mt-1">
                          {p.listing_title || 'Breeder Profile Spotlight'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          Placement: <strong className="text-slate-200">{p.placement}</strong> • Priority Tier: #{p.priority}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-500/30">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        ACTIVE
                      </span>
                    </div>

                    {/* Performance Metrics Grid */}
                    <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-ocean-900/60 border border-ocean-800 text-center">
                      <div>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                          <Eye className="w-3 h-3 text-cyanGlow" /> Views
                        </p>
                        <p className="text-sm font-bold text-white font-mono mt-0.5">{perf.impressions}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                          <MousePointer className="w-3 h-3 text-emerald-400" /> Clicks
                        </p>
                        <p className="text-sm font-bold text-white font-mono mt-0.5">{perf.clicks}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">CTR</p>
                        <p className="text-sm font-bold text-cyanGlow font-mono mt-0.5">{perf.ctr}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                          <ShoppingBag className="w-3 h-3 text-amber-400" /> Inquiries
                        </p>
                        <p className="text-sm font-bold text-amber-400 font-mono mt-0.5">
                          {perf.purchase_requests + perf.whatsapp_clicks}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-ocean-800">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        Ends: {p.end_at ? new Date(p.end_at).toLocaleDateString() : 'Active'}
                      </span>
                      <button
                        onClick={() => setFeedbackModalPromo(p)}
                        className="text-cyanGlow hover:underline"
                      >
                        Give Campaign Feedback &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Promotion Packages Catalogue */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">
              Available Promotion Packages
            </h2>
            <p className="text-xs text-slate-400">
              Select a visibility package to elevate your stock in coastal searches and categories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-5 rounded-2xl glass-panel border border-ocean-750 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-4 bg-ocean-900/30 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-ocean-800 text-cyanGlow border border-ocean-700">
                      {pkg.duration_days} Days Campaign
                    </span>
                    <span className="text-lg font-extrabold text-amber-400 font-mono">
                      ₹{pkg.base_price_inr}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                      {pkg.name}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {pkg.description}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-2 border-t border-ocean-800">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setSelectedPackageId(pkg.id);
                    setIsModalOpen(true);
                  }}
                  className="w-full py-2 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-100 text-xs font-semibold border border-ocean-700 hover:border-amber-500/30 transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Select Package</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Pending & Past History */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-ocean-800">
          {/* Pending Requests */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Pending Review ({pendingPromotions.length})</span>
            </h3>
            {pendingPromotions.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No pending requests awaiting approval.</p>
            ) : (
              <div className="space-y-2">
                {pendingPromotions.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-ocean-900/50 border border-ocean-800 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{p.listing_title || p.promotion_type}</span>
                      <span className="text-[10px] text-amber-300 font-semibold bg-amber-950/80 px-2 py-0.5 rounded">
                        {p.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Requested: ₹{p.requested_amount_inr} • Duration: {p.duration_days} Days
                    </p>
                    {p.status === 'UNDER_REVIEW' && (
                      <p className="text-[11px] text-cyanGlow pt-1">
                        Admin approved! Coordinate offline payment with admin contact (+91 98451 12233) to activate.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Campaigns */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Past Campaigns ({pastPromotions.length})</span>
            </h3>
            {pastPromotions.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No past campaigns recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {pastPromotions.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-ocean-900/30 border border-ocean-800/80 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-300">{p.listing_title || p.promotion_type}</p>
                      <p className="text-[10px] text-slate-500">
                        {p.promotion_type} • ₹{p.approved_amount_inr} • {p.duration_days}d
                      </p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-ocean-950 text-slate-400 border border-ocean-800">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Promotion Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl glass-panel-glow border border-ocean-700 bg-ocean-900 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white font-heading">Request Listing Promotion</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
              {/* Package Selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Visibility Package *</label>
                <select
                  value={selectedPackageId}
                  onChange={(e) => setSelectedPackageId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="">-- Choose a package --</option>
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} — ₹{pkg.base_price_inr} ({pkg.duration_days} Days)
                    </option>
                  ))}
                </select>
              </div>

              {/* Listing Selector (if not featured seller) */}
              {selectedPkg?.promotion_type !== 'FEATURED_SELLER' && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Select Approved Listing *</label>
                  <select
                    value={selectedListingId}
                    onChange={(e) => setSelectedListingId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">-- Choose an approved fish listing --</option>
                    {sellerListings.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title} (₹{l.selling_price}) — Stock: {l.stock_quantity}
                      </option>
                    ))}
                  </select>
                  {sellerListings.length === 0 && (
                    <p className="text-[11px] text-amber-400 mt-1">
                      You need at least one APPROVED listing to promote.
                    </p>
                  )}
                </div>
              )}

              {/* Note / Goal */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Seller Notes / Special Requests</label>
                <textarea
                  value={sellerNote}
                  onChange={(e) => setSellerNote(e.target.value)}
                  rows={3}
                  placeholder="e.g. Please feature during the weekend breeding clearance batch."
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Offline Payment Advisory */}
              <div className="p-3 rounded-xl bg-ocean-950 border border-ocean-800 text-[11px] text-slate-400 space-y-1">
                <p className="font-semibold text-slate-300">Offline Pilot Payment Flow:</p>
                <p>
                  1. Submit your request &rarr; 2. Admin reviews &rarr; 3. Once approved, pay via UPI/Cash to Admin contact &rarr; 4. Campaign goes live immediately.
                </p>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-ocean-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !selectedPackageId}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 font-bold transition-all shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackModalPromo && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl glass-panel-glow border border-ocean-700 bg-ocean-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
              <h3 className="text-base font-bold text-white font-heading">Promotion Feedback</h3>
              <button
                onClick={() => setFeedbackModalPromo(null)}
                className="p-1 rounded-lg hover:bg-ocean-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedbackSubmitted ? (
              <div className="p-6 text-center text-emerald-400 text-sm space-y-2">
                <CheckCircle2 className="w-8 h-8 mx-auto" />
                <p className="font-bold">Thank you for your feedback!</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Did this promotion help you find buyers?
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        checked={wasUseful === true}
                        onChange={() => setWasUseful(true)}
                        className="accent-emerald-400"
                      />
                      <span>Yes, generated inquiries</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        checked={wasUseful === false}
                        onChange={() => setWasUseful(false)}
                        className="accent-rose-400"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Overall Satisfaction Score (1 to 5 Stars)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSatisfactionScore(s)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          satisfactionScore >= s
                            ? 'text-amber-400 border-amber-500/50 bg-amber-950/40'
                            : 'text-slate-600 border-ocean-800 bg-ocean-950'
                        }`}
                      >
                        <Star className="w-5 h-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Feedback / Suggestions</label>
                  <textarea
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    rows={3}
                    placeholder="Tell us what you liked or how we can improve promotions for you..."
                    className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white placeholder-slate-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-ocean-800">
                  <button
                    type="button"
                    onClick={() => setFeedbackModalPromo(null)}
                    className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-300 font-semibold"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                  >
                    Submit Feedback
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
