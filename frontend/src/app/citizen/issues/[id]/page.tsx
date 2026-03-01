'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import { formatDistanceToNow, format } from 'date-fns'
import { ThumbsUp, MessageSquare, MapPin, Send, Clock, User, Building2, ArrowLeft } from 'lucide-react'
import { Issue } from '../../../../types'
import { StatusBadge, SeverityBadge, Avatar, Button, Card, Spinner, Badge } from '../../../../components/ui'
import { CATEGORIES } from '../../../../types'
import { useAuthStore } from '../../../../store/auth'
import { issuesApi, votesApi, commentsApi } from '../../../../lib/api'
import toast from 'react-hot-toast'
import Link from 'next/link'

export default function CitizenIssueDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [commenting, setCommenting] = useState(false)
  const [voting, setVoting] = useState(false)
  const commentsEndRef = useRef<HTMLDivElement>(null)

  const fetchIssue = () => {
    issuesApi.get(id)
      .then(res => setIssue(res.data))
      .catch(() => toast.error('Failed to load issue'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchIssue()
  }, [id])

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [issue?.comments])

  const handleVote = async () => {
    if (!user) return toast.error('Sign in to vote')
    setVoting(true)
    try {
      await votesApi.toggle(id, 'UPVOTE')
      fetchIssue()
      toast.success('Vote recorded!')
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to vote')
    } finally {
      setVoting(false)
    }
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || !user) return
    setCommenting(true)
    try {
      await commentsApi.create(id, commentText.trim())
      fetchIssue()
      setCommentText('')
    } catch {
      toast.error('Failed to post comment')
    } finally {
      setCommenting(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner size="lg" />
    </div>
  )

  if (!issue) return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <Link href="/citizen" className="text-blue-600 hover:underline flex items-center gap-2 justify-center mb-4">
        <ArrowLeft size={16} /> Back to Home
      </Link>
      <p className="text-gray-500 font-medium text-lg">Issue not found.</p>
    </div>
  )

  const catMeta = CATEGORIES[issue.category] || { label: 'Other', icon: '❓' }
  const userVoted = issue.votes?.some(v => v.userId === user?.id)
  const voteCount = issue._count?.votes ?? issue.votes?.length ?? 0

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="mb-6">
        <Link href="/citizen" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold transition-all text-sm group">
          <div className="p-2 rounded-full group-hover:bg-slate-100 transition-colors">
            <ArrowLeft size={18} />
          </div>
          Back to Nivaaran
        </Link>
      </div>

      <div className="space-y-6">
        {/* Issue Post (Twitter-style) */}
        <Card className="p-5 sm:p-7 border-slate-200/70 shadow-sm overflow-hidden border-none ring-1 ring-slate-200/60 bg-white">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <Avatar name={issue.createdBy.name} src={issue.createdBy.avatar} className="w-12 h-12 sm:w-14 sm:h-14 ring-4 ring-slate-50 border border-slate-100" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                  <span className="text-[17px] font-extrabold text-slate-900 leading-tight">{issue.createdBy.name}</span>
                  <span className="text-[14px] text-slate-500 font-medium">@{issue.createdBy.name.toLowerCase().replace(/\s+/g, '')}</span>
                  <span className="hidden sm:inline text-slate-300">·</span>
                  <span className="text-[13px] text-slate-400 font-medium">
                    {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <StatusBadge status={issue.status} className="shadow-none rounded-full px-3 py-1 text-[11px] font-bold" />
              </div>

              <div className="mb-5 mt-2">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl" title={catMeta.label}>{catMeta.icon}</span>
                  <div className="flex flex-wrap gap-1.5">
                    <SeverityBadge severity={issue.severity} className="text-[9px] px-2 h-5 font-black uppercase tracking-widest" />
                    <Badge className="bg-slate-100 text-slate-600 border-none font-black text-[9px] uppercase tracking-widest px-2 h-5 shadow-none">
                      {catMeta.label}
                    </Badge>
                  </div>
                </div>
                <h1 className="text-[22px] sm:text-[24px] font-[900] text-slate-900 mb-3 leading-[1.2] tracking-tight">{issue.title}</h1>
                <p className="text-[16px] text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">{issue.description}</p>
              </div>

              {/* Location Badge */}
              {issue.address && (
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-5 bg-slate-50/80 p-3 rounded-2xl border border-slate-100 w-full sm:w-fit group cursor-default">
                  <MapPin className="h-4 w-4 text-blue-500 transition-transform group-hover:scale-110" />
                  <span className="truncate max-w-full sm:max-w-sm text-xs font-semibold">{issue.address}</span>
                </div>
              )}

              {/* Media Grid */}
              {issue.media && issue.media.length > 0 && (
                <div className={`mt-5 grid gap-2.5 overflow-hidden rounded-3xl border border-slate-200/50 shadow-inner bg-slate-50 ${issue.media.length === 1 ? 'grid-cols-1' :
                    issue.media.length === 2 ? 'grid-cols-2 aspect-[16/9]' :
                      issue.media.length === 3 ? 'grid-cols-2 aspect-[4/3]' :
                        'grid-cols-2 aspect-square'
                  }`}>
                  {issue.media.slice(0, 4).map((m, i) => {
                    const isThreeGridFirst = issue.media.length === 3 && i === 0;
                    return (
                      <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer"
                        className={`relative block w-full h-full hover:brightness-95 transition-all outline-none focus:ring-4 focus:ring-blue-500/30 ${isThreeGridFirst ? 'row-span-2' : ''
                          }`}>
                        <img src={m.url} alt="Issue media" className="absolute inset-0 w-full h-full object-cover" />
                        {i === 3 && issue.media.length > 4 && (
                          <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center backdrop-blur-[2px]">
                            <span className="text-white text-3xl font-black drop-shadow-md">+{issue.media.length - 4}</span>
                          </div>
                        )}
                      </a>
                    );
                  })}
                </div>
              )}

              {/* Action Bar */}
              <div className="flex items-center justify-between mt-8 pt-5 border-t border-slate-100/80">
                <div className="flex items-center gap-8 sm:gap-12">
                  <button
                    onClick={handleVote}
                    disabled={voting}
                    className={`group flex items-center gap-2 text-sm font-bold transition-all hover:-translate-y-0.5 active:scale-95 ${userVoted ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'
                      }`}
                  >
                    <div className={`p-2.5 rounded-full group-hover:bg-blue-50 transition-colors ${userVoted ? 'bg-blue-100/50 shadow-inner' : ''}`}>
                      <ThumbsUp className={`h-5 w-5 ${userVoted ? 'fill-blue-600' : ''}`} />
                    </div>
                    <span className="tabular-nums">{voteCount}</span>
                  </button>
                  <button className="group flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-all hover:-translate-y-0.5 active:scale-95">
                    <div className="p-2.5 rounded-full group-hover:bg-indigo-50 transition-colors">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <span className="tabular-nums">{issue.comments?.length ?? 0}</span>
                  </button>
                </div>
                <div className="hidden sm:block">
                  <div className="px-4 py-1.5 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-[0.1em] shadow-lg shadow-slate-900/20 ring-4 ring-slate-100">
                    Priority Score: {Math.round(issue.priorityScore)}/100
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Detailed Stats & Progress */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 p-6 sm:p-8 border-none ring-1 ring-slate-200/60 bg-white">
            <h3 className="font-black text-[18px] text-slate-900 mb-8 flex items-center gap-2 uppercase tracking-wide">
              <Clock className="h-5 w-5 text-blue-600" /> Activity Log
            </h3>
            <div className="relative pl-6">
              <div className="absolute left-[7px] top-4 bottom-4 w-[2px] bg-slate-100" />
              <div className="space-y-10">
                {issue.timeline?.map((entry, idx) => (
                  <div key={entry.id} className="relative">
                    <div className={`absolute -left-[23px] top-1 w-4 h-4 rounded-full border-[3px] shadow-sm z-10 transition-colors ${idx === (issue.timeline.length - 1) ? 'border-white bg-blue-600 ring-4 ring-blue-50' : 'border-white bg-slate-300'
                      }`} />
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <StatusBadge status={entry.status} className="text-[10px] h-6 font-black uppercase" />
                        <span className="text-[11px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded-full">
                          {format(new Date(entry.timestamp), 'MMM d, yyyy · HH:mm')}
                        </span>
                      </div>
                      {entry.note && <p className="text-[14px] text-slate-600 leading-normal pr-4 font-medium">{entry.note}</p>}
                      {entry.officer && (
                        <div className="mt-2 flex items-center gap-2 p-2 bg-blue-50/50 rounded-xl border border-blue-100/50 w-fit">
                          <Avatar name={entry.officer.name} size="xs" className="ring-2 ring-white" />
                          <span className="text-[11px] text-blue-700 font-bold">{entry.officer.name} · Verified Official</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6 border-none ring-1 ring-slate-200/60 bg-white shadow-sm flex flex-col items-center">
            <h3 className="font-black text-[15px] text-slate-900 mb-8 uppercase tracking-widest w-full text-center">Handling Dept</h3>
            {issue.assignedTo ? (
              <div className="flex flex-col items-center text-center w-full">
                <Avatar name={issue.assignedTo.name} src={issue.assignedTo.avatar} size="xl" className="mb-5 shadow-2xl ring-4 ring-offset-4 ring-blue-50" />
                <p className="font-black text-slate-900 text-lg">{issue.assignedTo.name}</p>
                {issue.department && (
                  <p className="text-[11px] text-indigo-700 font-black bg-indigo-50 px-3 py-1.5 rounded-full mt-2 uppercase tracking-wider">
                    {issue.department.name}
                  </p>
                )}
                <div className="mt-8 w-full pt-8 border-t border-slate-100">
                  <div className="flex justify-between items-center text-xs mb-3">
                    <span className="text-slate-500 font-bold uppercase tracking-tighter">SLA Hours</span>
                    <span className="font-black text-slate-900">{issue.department?.slaHours || 48}h</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full w-2/3 shadow-[0_0_8px_rgba(37,99,235,0.4)]" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center py-6 w-full opacity-60">
                <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 mb-4 border-2 border-dashed border-slate-200">
                  <User size={40} />
                </div>
                <p className="text-[13px] text-slate-500 font-bold uppercase tracking-tight">Pending Assignment</p>
                <div className="mt-8 w-full h-px bg-slate-100" />
              </div>
            )}
          </Card>
        </div>

        {/* Discussion / Comments */}
        <Card className="p-6 sm:p-8 border-none ring-1 ring-slate-200/60 bg-white">
          <h3 className="font-black text-[18px] text-slate-900 mb-8 flex items-center gap-2 uppercase tracking-wide">
            <MessageSquare className="h-5 w-5 text-blue-600" /> Discussion
          </h3>

          <div className="space-y-6 mb-10">
            {issue.comments?.length === 0 ? (
              <div className="flex flex-col items-center text-center py-20 text-slate-300">
                <div className="p-6 bg-slate-50 rounded-full mb-4 border border-slate-100 shadow-inner">
                  <MessageSquare size={48} className="opacity-30" />
                </div>
                <p className="text-[15px] font-bold">Start the conversation</p>
                <p className="text-xs font-medium text-slate-400 mt-1">Be the first to share an update or perspective</p>
              </div>
            ) : (
              issue.comments?.map(comment => (
                <div
                  key={comment.id}
                  className={`flex gap-4 group ${comment.isOfficer ? 'bg-indigo-50/40 rounded-3xl p-5 border border-indigo-100/50' : 'p-2'}`}
                >
                  <Avatar name={comment.user.name} src={comment.user.avatar} size="md" className="ring-2 ring-white shadow-sm flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[15px] font-black text-slate-900">{comment.user.name}</span>
                      {comment.isOfficer && (
                        <span className="bg-indigo-600 text-[9px] text-white px-2 py-0.5 rounded font-black uppercase tracking-widest">Official</span>
                      )}
                      <span className="text-[11px] text-slate-400 ml-auto font-bold bg-slate-50 px-2 py-0.5 rounded-full">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-[15px] text-slate-700 leading-relaxed font-medium">{comment.text}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={commentsEndRef} />
          </div>

          {/* Comment Box */}
          <div className="mt-8">
            {user ? (
              <form onSubmit={handleComment} className="flex gap-4 bg-slate-50/50 p-4 rounded-3xl border border-slate-100 shadow-inner">
                <Avatar name={user.name} src={user.avatar} size="md" className="hidden sm:block shadow-sm" />
                <div className="flex-1 relative">
                  <textarea
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    rows={1}
                    placeholder="Contribute to the resolution..."
                    className="w-full rounded-2xl border-none bg-transparent px-2 py-3 text-[15px] font-medium focus:ring-0 placeholder:text-slate-400 resize-none min-h-[50px] max-h-[150px] overflow-hidden"
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = 'auto';
                      target.style.height = `${target.scrollHeight}px`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleComment(e as any);
                      }
                    }}
                  />
                  <div className="flex justify-end mt-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <Button
                      type="submit"
                      disabled={commenting || !commentText.trim()}
                      className="rounded-2xl px-6 bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest h-10 shadow-lg shadow-slate-900/10 hover:bg-black transition-all"
                    >
                      {commenting ? 'Posting...' : 'Post Reply'}
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-center shadow-2xl shadow-slate-900/20 ring-1 ring-white/10">
                <p className="text-white text-lg font-black mb-1">Verify your identity</p>
                <p className="text-slate-400 text-sm mb-6 font-medium">Please sign in to participate in the resolution process.</p>
                <Button onClick={() => window.location.href = '/auth/login'} className="rounded-full px-10 bg-white text-slate-900 font-extrabold hover:bg-slate-100 transition-all transform active:scale-95">
                  Sign In to Proceed
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
