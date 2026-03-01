'use client';
import { Issue } from '../../types';
import { StatusBadge, SeverityBadge } from '../ui/StatusBadge';
import { formatDistanceToNow } from 'date-fns';
import { MapPin, MessageSquare, ThumbsUp, Zap } from 'lucide-react';
import Link from 'next/link';

interface Props {
  issue: Issue;
  href?: string;
}

export function IssueCard({ issue, href = '/issues/' + issue.id }: Props) {
  return (
    <Link href={href} className="block bg-white rounded-xl border border-slate-200 hover:border-civic-500 hover:shadow-md transition-all p-4">
      <div className="flex items-start gap-3">
        {issue.media[0] && (
          <img src={issue.media[0].url} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <StatusBadge status={issue.status} />
            <SeverityBadge severity={issue.severity} />
            <span className="text-xs text-slate-500 capitalize">{issue.category}</span>
          </div>
          <h3 className="font-semibold text-slate-900 truncate">{issue.title}</h3>
          <p className="text-sm text-slate-600 line-clamp-2 mt-0.5">{issue.description}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
            {issue.address && <span className="flex items-center gap-1"><MapPin size={12}/>{issue.address}</span>}
            <span className="flex items-center gap-1"><ThumbsUp size={12}/>{issue._count?.votes || 0}</span>
            <span className="flex items-center gap-1"><MessageSquare size={12}/>{issue._count?.comments || 0}</span>
            <span className="flex items-center gap-1"><Zap size={12}/>{Math.round(issue.priorityScore)}</span>
            <span className="ml-auto">{formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
