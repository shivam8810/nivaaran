import { IssueStatus, IssueSeverity } from '../../types';
import { clsx } from 'clsx';

const STATUS_STYLES: Record<IssueStatus, string> = {
  OPEN: 'bg-amber-100 text-amber-800 border-amber-200',
  UNDER_REVIEW: 'bg-blue-100 text-blue-800 border-blue-200',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  RESOLVED: 'bg-green-100 text-green-800 border-green-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
  REJECTED: 'bg-red-100 text-red-800 border-red-200',
  DUPLICATE: 'bg-slate-100 text-slate-600 border-slate-200',
};

const SEVERITY_STYLES: Record<IssueSeverity, string> = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border', STATUS_STYLES[status])}>
      {status.replace('_', ' ')}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: IssueSeverity }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold', SEVERITY_STYLES[severity])}>
      {severity}
    </span>
  );
}
