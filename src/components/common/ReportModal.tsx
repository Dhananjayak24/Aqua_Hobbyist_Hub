import React, { useState } from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ReportReason, REPORT_REASON_LABELS } from '../../types/report';
import { AlertTriangle, XCircle, CheckCircle, Shield } from 'lucide-react';

interface ReportModalProps {
  targetType: 'LISTING' | 'SELLER';
  targetId: string;
  targetName: string;
  sellerId?: string;
  sellerName?: string;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  targetType,
  targetId,
  targetName,
  sellerId,
  sellerName,
  onClose,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reason, setReason] = useState<ReportReason>('INCORRECT_INFO');
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    dbService.createReport({
      target_type: targetType,
      target_id: targetId,
      target_name: targetName,
      seller_id: sellerId,
      seller_name: sellerName,
      reporter_id: user?.id,
      reporter_name: user?.name,
      reporter_contact: user?.phone,
      reason,
      description: description.trim(),
    });

    setIsSubmitted(true);
    showToast({
      type: 'success',
      title: 'Report Submitted',
      message: 'Thank you. Our moderation team has received your report for review.',
    });

    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-panel-glow border-amber-500/40 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-950 text-amber-400 flex items-center justify-center border border-amber-500/40 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Report {targetType === 'LISTING' ? 'Listing' : 'Seller'}
              </h3>
              <p className="text-xs text-slate-400 truncate max-w-[240px]">{targetName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-ocean-900"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="p-6 text-center space-y-2 bg-emerald-950/30 rounded-2xl border border-emerald-500/30">
            <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="font-bold text-white text-sm">Report Received</h4>
            <p className="text-xs text-slate-300">
              Our safety team investigates every report to maintain trust in our local marketplace.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="block font-semibold text-slate-300">Reason for report:</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              >
                {Object.entries(REPORT_REASON_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-slate-300">
                Additional Details (Optional):
              </label>
              <textarea
                rows={3}
                placeholder="Describe what is misleading, incorrect, or suspicious..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-ocean-900/60 text-[11px] text-slate-400 border border-ocean-800">
              <Shield className="w-4 h-4 text-cyanGlow flex-shrink-0" />
              <span>
                Your report is anonymous to the seller and reviewed directly by Kudla Hub moderators.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-ocean-950 text-xs font-bold shadow-sm hover:brightness-110"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
