'use client';
import Link from 'next/link';
import { ArrowLeft, MapPin, ThumbsUp, MessageSquare, Clock, CheckCircle, AlertTriangle, User, Building2, Send, Shield } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { issuesApi, commentsApi, votesApi } from '../../../lib/api';
import { useAuthStore } from '../../../store/auth';
import toast from 'react-hot-toast';
import { StatusBadge, SeverityBadge, Avatar, Button, Card, Spinner, Badge } from '../../../components/ui';
import { formatDistanceToNow, format } from 'date-fns';
import { CATEGORIES } from '../../../types';

export default function PublicIssueDetailPage() {
  const { id } = useParams();
  const [issue, setIssue] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const [commenting, setCommenting] = useState(false);
  const [voting, setVoting] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  const fetchIssue = () => {
    issuesApi.get(id as string)
      .then(res => setIssue(res.data))
      .catch(err => console.error("Failed to fetch issue", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!id) return;
    fetchIssue();
  }, [id]);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [issue?.comments]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) {
      if (!user) toast.error('Please sign in to comment');
      return;
    }

    setCommenting(true);
    try {
      await commentsApi.create(id as string, commentText.trim());
      fetchIssue();
      setCommentText('');
      toast.success('Comment posted!');
    } catch (err) {
      toast.error('Failed to post comment');
    } finally {
      setCommenting(false);
    }
  };

  const handleVote = async () => {
    if (!user) {
      toast.error('Please sign in to vote');
      return;
    }
    setVoting(true);
    try {
      await votesApi.toggle(id as string, 'UPVOTE');
      fetchIssue();
      toast.success('Vote recorded!');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner size="lg" />
    </div>
  )

  if (!issue) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500 p-6">
      <Link href="/citizen" className="text-blue-600 hover:underline mb-4 flex items-center gap-2 font-bold">
        <ArrowLeft size={16} /> Return to Dashboard
      </Link>
      <p className="text-lg font-black uppercase tracking-widest text-slate-300">Issue Encrypted or Missing</p>
    </div>
  );

  const catMeta = CATEGORIES[issue.category as keyof typeof CATEGORIES] || { label: 'Other', icon: '❓' };
  const userVoted = issue.votes?.some((v: any) => v.userId === user?.id);
  const voteCount = issue._count?.votes ?? issue.votes?.length ?? 0;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 sticky top-0 z-50 flex items-center gap-4">
        <Link href="/citizen" className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-500">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex flex-col">
          <h1 className="font-black text-slate-900 leading-tight truncate max-w-[200px] sm:max-w-md">{issue.title}</h1>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Global Resolve Portal</span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-6 sm:mt-10">
        <div className="space-y-6">
          {/* Main Content (Twitter-style) */}
          <Card className="p-6 sm:p-8 border-none ring-1 ring-slate-200/60 shadow-sm bg-white">
            <div className="flex gap-4 sm:gap-6">
              <div className="flex-shrink-0">
                <Avatar name={issue.createdBy.name} src={issue.createdBy.avatar} className="w-12 h-12 sm:w-16 sm:h-16 ring-4 ring-slate-50 border border-slate-100" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                    <span className="text-lg font-[900] text-slate-900 leading-tight">{issue.createdBy.name}</span>
                    <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">Citizen Reporter</span>
                    <span className="hidden sm:inline text-slate-200">·</span>
                    <span className="text-xs text-slate-400 font-bold">
                      {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <div className="hidden sm:block">
                    <StatusBadge status={issue.status} className="shadow-none rounded-full px-4 py-1 font-black" />
                  </div>
                </div>

                <div className="mb-6 mt-4">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl" title={catMeta.label}>{catMeta.icon}</span>
                    <div className="flex flex-wrap gap-2">
                      <SeverityBadge severity={issue.severity} className="text-[9px] px-2.5 h-6 font-black uppercase tracking-[0.2em] shadow-sm" />
                      <div className="px-3 py-1 bg-slate-900 text-white rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-lg shadow-slate-900/20">
                        Priority Rank: {Math.round(issue.priorityScore)}
                      </div>
                    </div>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-[1000] text-slate-900 mb-4 leading-tight tracking-tighter">{issue.title}</h2>
                  <p className="text-base sm:text-lg text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">{issue.description}</p>
                </div>

                {issue.address && (
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 mb-6 bg-slate-50/50 p-4 rounded-3xl border border-slate-100 group">
                    <MapPin className="h-5 w-5 text-blue-500 transition-transform group-hover:scale-110" />
                    <span className="font-bold">{issue.address}</span>
                  </div>
                )}

                {/* Media Grid */}
                {issue.media && issue.media.length > 0 && (
                  <div className={`my-6 grid gap-2.5 overflow-hidden rounded-[2rem] border border-slate-200/50 shadow-inner bg-slate-50 ${issue.media.length === 1 ? 'grid-cols-1' :
                    issue.media.length === 2 ? 'grid-cols-2 aspect-[16/9]' :
                      issue.media.length === 3 ? 'grid-cols-2 aspect-[4/3]' :
                        'grid-cols-2 aspect-square'
                    }`}>
                    {issue.media.slice(0, 4).map((m: any, i: number) => {
                      const isThreeGridFirst = issue.media.length === 3 && i === 0;
                      return (
                        <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer"
                          className={`relative block w-full h-full hover:brightness-95 transition-all outline-none group ${isThreeGridFirst ? 'row-span-2' : ''
                            }`}>
                          <img src={m.url} alt="Site documentation" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-[1.02]" />
                          {i === 3 && issue.media.length > 4 && (
                            <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center backdrop-blur-[2px]">
                              <span className="text-white text-4xl font-black drop-shadow-md">+{issue.media.length - 4}</span>
                            </div>
                          )}
                        </a>
                      );
                    })}
                  </div>
                )}

                {/* Interaction Section */}
                <div className="flex items-center justify-between mt-10 pt-6 border-t border-slate-100">
                  <div className="flex items-center gap-10">
                    <button
                      onClick={handleVote}
                      disabled={voting}
                      className={`group flex items-center gap-2.5 text-sm font-black transition-all hover:-translate-y-0.5 active:scale-95 ${userVoted ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'
                        }`}
                    >
                      <div className={`p-3 rounded-full group-hover:bg-blue-50 transition-all ${userVoted ? 'bg-blue-100/50 shadow-inner' : ''}`}>
                        <ThumbsUp className={`h-6 w-6 ${userVoted ? 'fill-blue-600' : ''}`} />
                      </div>
                      <span className="tabular-nums tracking-tighter text-lg">{voteCount}</span>
                    </button>
                    <button className="group flex items-center gap-2.5 text-sm font-black text-slate-400 hover:text-indigo-600 transition-all hover:-translate-y-0.5 active:scale-95">
                      <div className="p-3 rounded-full group-hover:bg-indigo-50 transition-all">
                        <MessageSquare className="h-6 w-6" />
                      </div>
                      <span className="tabular-nums tracking-tighter text-lg">{issue.comments?.length ?? 0}</span>
                    </button>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400">
                    SLA: {issue.department?.slaHours || 48}H Limit
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Timeline & Verification */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2 p-6 sm:p-10 border-none ring-1 ring-slate-200/60 bg-white">
              <h3 className="font-black text-lg text-slate-900 mb-10 flex items-center gap-3 uppercase tracking-widest">
                <Clock className="h-6 w-6 text-blue-600" /> Operational Progress
              </h3>
              <div className="relative pl-8">
                <div className="absolute left-[8px] top-6 bottom-6 w-[2px] bg-slate-100" />
                <div className="space-y-12">
                  {issue.timeline?.map((entry: any, i: number) => (
                    <div key={entry.id} className="relative group">
                      <div className={`absolute -left-[31px] top-1.5 w-5 h-5 rounded-full border-[4px] shadow-sm z-10 transition-all group-hover:scale-110 ${i === (issue.timeline.length - 1) ? 'border-white bg-blue-600 ring-4 ring-blue-50' : 'border-white bg-slate-200'
                        }`} />
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <StatusBadge status={entry.status} className="text-[9px] h-6 font-black uppercase tracking-widest" />
                          <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-3 py-1 rounded-full uppercase tracking-tighter border border-slate-100">
                            {format(new Date(entry.timestamp), 'MMM d · HH:mm')}
                          </span>
                        </div>
                        {entry.note && <p className="text-[15px] text-slate-600 font-medium leading-relaxed pr-6">{entry.note}</p>}
                        {entry.officer && (
                          <div className="flex items-center gap-3 p-3 bg-blue-50/40 rounded-[1.25rem] border border-blue-100/50 w-fit mt-3">
                            <Avatar name={entry.officer.name} size="xs" className="ring-2 ring-white" />
                            <span className="text-[10px] text-blue-800 font-black uppercase tracking-wider">{entry.officer.name} · Department Authority</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <div className="space-y-6">
              <Card className="p-8 border-none ring-1 ring-slate-200/60 bg-white flex flex-col items-center">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-8">Active Custodian</span>
                {issue.assignedTo ? (
                  <div className="text-center w-full">
                    <Avatar name={issue.assignedTo.name} src={issue.assignedTo.avatar} size="xl" className="mb-6 mx-auto shadow-2xl ring-4 ring-offset-4 ring-blue-50" />
                    <p className="font-900 text-slate-900 text-lg tracking-tight mb-1">{issue.assignedTo.name}</p>
                    <p className="text-[11px] font-black text-blue-600 bg-blue-50 px-4 py-1.5 rounded-full inline-block uppercase tracking-widest border border-blue-100">
                      {issue.department?.name || 'Authorized'}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-6 group">
                    <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-200 mx-auto mb-4 border border-slate-100 group-hover:scale-105 transition-transform">
                      <User size={40} />
                    </div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Seeking Dispatch</p>
                  </div>
                )}
              </Card>

              <Card className="p-6 bg-gradient-to-br from-[#1a205a] to-[#2c357d] border-none text-white overflow-hidden relative group">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                  <Shield size={120} />
                </div>
                <h4 className="font-black uppercase tracking-widest text-[10px] text-blue-300 mb-4">Community Impact</h4>
                <div className="text-3xl font-black mb-1 drop-shadow-md">Active</div>
                <p className="text-xs text-blue-100 font-medium leading-relaxed opacity-80">Your engagement forces priority. Keep voting to ensure rapid resolution.</p>
              </Card>
            </div>
          </div>

          {/* Discussion */}
          <Card className="p-6 sm:p-10 border-none ring-1 ring-slate-200/60 bg-white">
            <h3 className="font-black text-lg text-slate-900 mb-10 flex items-center gap-3 uppercase tracking-widest">
              <MessageSquare className="h-6 w-6 text-indigo-500" /> Neighborhood Feedback
            </h3>

            <div className="space-y-8 mb-12">
              {issue.comments?.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100 shadow-inner opacity-40">
                    <MessageSquare size={48} className="text-slate-300" />
                  </div>
                  <p className="font-black text-slate-300 uppercase tracking-widest text-sm">Silence is Compliance. Speak up.</p>
                </div>
              ) : (
                issue.comments?.map((comment: any) => (
                  <div key={comment.id} className={`flex gap-4 group ${comment.isOfficer ? 'bg-blue-50/40 p-6 rounded-[2rem] border border-blue-100/50' : 'p-2'}`}>
                    <Avatar name={comment.user.name} src={comment.user.avatar} size="md" className="ring-2 ring-white shadow-sm flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[15px] font-black text-slate-900">{comment.user.name}</span>
                        {comment.isOfficer && (
                          <span className="bg-indigo-600 text-[8px] text-white px-2 py-0.5 rounded-md font-black uppercase tracking-widest">Authority</span>
                        )}
                        <span className="text-[10px] text-slate-400 font-bold ml-auto bg-slate-50 px-3 py-1 rounded-full uppercase tracking-tighter">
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

            <div className="border-t border-slate-100 pt-10">
              {user ? (
                <form onSubmit={handleComment} className="flex gap-4 items-end bg-slate-50/50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner">
                  <Avatar name={user.name} src={user.avatar} size="md" className="hidden sm:block shadow-sm" />
                  <div className="flex-1 space-y-4">
                    <textarea
                      value={commentText}
                      onChange={e => setCommentText(e.target.value)}
                      rows={2}
                      placeholder="Share relevant details or provide feedback..."
                      className="w-full bg-transparent border-none focus:ring-0 text-[16px] font-medium text-slate-700 placeholder:text-slate-300 resize-none min-h-[60px]"
                    />
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        disabled={commenting || !commentText.trim()}
                        className="rounded-2xl px-8 h-12 bg-[#1a205a] text-white font-[900] uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-blue-900/10 hover:bg-black transition-all"
                      >
                        {commenting ? 'Logging...' : 'Post Verdict'}
                      </Button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="bg-white rounded-[2.5rem] p-10 text-center ring-1 ring-slate-100 shadow-xl shadow-slate-200/50">
                  <p className="text-lg font-black text-slate-900 mb-2 tracking-tight">Access Restricted</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8">Verification Required to Participate</p>
                  <Link href="/auth/login">
                    <Button className="rounded-full px-12 h-14 bg-[#1a205a] hover:bg-black text-white font-black uppercase tracking-widest transition-all shadow-xl shadow-blue-900/20">
                      Verify and Enter
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
