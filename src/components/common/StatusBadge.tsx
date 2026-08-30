import React from 'react';
import { SellerStatus } from '../../types/seller';
import { ListingStatus } from '../../types/listing';
import { CheckCircle2, Clock, XCircle, AlertOctagon, RefreshCw } from 'lucide-react';

interface StatusBadgeProps {
  status: SellerStatus | ListingStatus | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  let badgeStyle = 'bg-slate-800/80 text-slate-300 border-slate-700';
  let label = status;
  let icon = <Clock className="w-3.5 h-3.5" />;

  switch (status) {
    case 'APPROVED':
      badgeStyle = 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-950';
      label = 'Approved / Verified';
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      break;
    case 'PENDING':
    case 'PENDING_REVIEW':
      badgeStyle = 'bg-amber-950/80 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-950';
      label = 'Pending Review';
      icon = <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />;
      break;
    case 'UNDER_REVIEW':
      badgeStyle = 'bg-blue-950/80 text-blue-300 border-blue-500/40';
      label = 'Under Review';
      icon = <RefreshCw className="w-3.5 h-3.5 text-blue-400 animate-spin" />;
      break;
    case 'REJECTED':
      badgeStyle = 'bg-rose-950/80 text-rose-300 border-rose-500/40';
      label = 'Application Rejected';
      icon = <XCircle className="w-3.5 h-3.5 text-rose-400" />;
      break;
    case 'SUSPENDED':
      badgeStyle = 'bg-red-950/90 text-red-300 border-red-500/50';
      label = 'Suspended';
      icon = <AlertOctagon className="w-3.5 h-3.5 text-red-400" />;
      break;
    case 'DRAFT':
      badgeStyle = 'bg-slate-900/80 text-slate-400 border-slate-700';
      label = 'Draft';
      break;
    case 'OUT_OF_STOCK':
      badgeStyle = 'bg-gray-900/80 text-gray-400 border-gray-700';
      label = 'Out of Stock';
      break;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-medium',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border backdrop-blur-md font-medium tracking-wide ${badgeStyle} ${sizeClasses}`}
    >
      {showIcon && icon}
      <span>{label}</span>
    </span>
  );
};
