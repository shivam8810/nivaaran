'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { MapPin, MessageSquare, ThumbsUp, Clock } from 'lucide-react'
import { Issue, CATEGORIES } from '../types'
import { StatusBadge, SeverityBadge, Avatar } from './ui'
import { clsx } from 'clsx'

interface IssueCardProps {
  issue: Issue
  href?: string
  compact?: boolean
}

export function IssueCard({ issue, href, compact = false }: IssueCardProps) {
  const catMeta = CATEGORIES[issue.category]
  const voteCount = issue._count?.votes ?? issue.votes?.length ?? 0
  const commentCount = issue._count?.comments ?? issue.comments?.length ?? 0

  const content = (
    <div
      className={clsx(
        'bg-white rounded-2xl border border-gray-100 hover:border-civic-200 hover:shadow-md',
        'transition-all duration-200 overflow-hidden group'
      )}
    >
      {/* Top image strip if media exists */}
      {!compact && issue.media?.[0]?.type === 'IMAGE' && (
        <div className="h-40 overflow-hidden">
          <img
            src={issue.media[0].url}
            alt={issue.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className={clsx('p-4', compact ? 'p-3' : 'p-5')}>
        {/* Category + status row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{catMeta.icon}</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              {catMeta.label}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <SeverityBadge severity={issue.severity} />
            <StatusBadge status={issue.status} />
          </div>
        </div>

        {/* Title */}
        <h3 className={clsx(
          'font-semibold text-gray-900 leading-snug mb-2 group-hover:text-civic-700 transition-colors line-clamp-2',
          compact ? 'text-sm' : 'text-base'
        )}>
          {issue.title}
        </h3>

        {/* Description */}
        {!compact && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-4">{issue.description}</p>
        )}

        {/* Location */}
        {issue.address && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{issue.address}</span>
          </div>
        )}

        {/* Priority bar */}
        {!compact && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
              <span>Priority</span>
              <span>{Math.round(issue.priorityScore)}/100</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={clsx(
                  'h-full rounded-full transition-all',
                  issue.priorityScore >= 80 ? 'bg-red-500' :
                    issue.priorityScore >= 60 ? 'bg-orange-500' :
                      issue.priorityScore >= 40 ? 'bg-yellow-500' : 'bg-green-500'
                )}
                style={{ width: `${Math.min(100, issue.priorityScore)}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3 w-3" />
              {voteCount}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {commentCount}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
            </span>
          </div>
          {!compact && issue.createdBy && (
            <div className="flex items-center gap-1.5">
              <Avatar name={issue.createdBy.name} src={issue.createdBy.avatar} size="sm" />
              <span className="text-xs text-gray-400">{issue.createdBy.name}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }
  return content
}
