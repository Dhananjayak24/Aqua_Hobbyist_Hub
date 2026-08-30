import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PurchaseRequest } from '../../types/purchaseRequest';
import { RequestReportReason, REQUEST_REPORT_REASON_LABELS } from '../../types/requestReport';
import { AlertTriangle, X, CheckCircle2 } from 'lucide-react';

interface RequestReportModalProps {
  request: PurchaseRequest;
  onClose: () => void;
}

export const RequestReportModal: React.FC<RequestReportModalProps> = ({ request, onClose }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reason, setReason] = useState<RequestReportReason>('SELLER_UNRESPONSIVE');
  const [description, setDescription] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast({
        type: 'error',
        title: 'Sign In Required',
        message: 'You must be signed in to report a problem.',
      });
      return;
    }

    dbService.createRequestReport({
      purchase_request_id: request.id,
      public_request_id: request.public_request_id,
      listing_id: request.listing_id,
      listing_title: request.product_title,
      seller_id: request.seller_id,
      seller_name: request.seller_name,
      reporter_id: user.id,
      reporter_name: user.name || 'Hobbyist Buyer',
      reporter_phone: user.phone,
      reporter_role: 'BUYER',
      reason,
      description: description.trim() || undefined,
    });

    setIsSubmitted(true);
    showToast({
      type: 'success',
      title: 'Problem Report Submitted',
      message: `Our safety team has received your report regarding Request #${request.public_request_id}.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-md glass-panel-glow border-amber-500/40 rounded-3xl p-5 sm:p-7 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-white bg-ocean-900/60 hover:bg-ocean-800 border border-ocean-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-950/80 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Report a Problem</h3>
                <span className="text-[11px] text-slate-400 font-mono">
                  Request #{request.public_request_id}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Reason for report:
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as RequestReportReason)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              >
                {Object.entries(REQUEST_REPORT_REASON_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Details / Description:
              </label>
              <textarea
                rows={3}
                required
                placeholder="Explain what happened during your interaction with the breeder..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 hover:bg-ocean-850 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all"
              >
                Submit Report
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center space-y-4 py-3">
            <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Report Submitted</h3>
              <p className="text-xs text-slate-300">
                Thank you for helping us maintain trust and quality in the coastal hobbyist network.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 font-semibold text-xs border border-ocean-700"
            >
              Close
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
