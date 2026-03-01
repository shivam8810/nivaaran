'use client';
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeft, MapPin, ThumbsUp, MessageSquare, Clock, CheckCircle, AlertTriangle, Menu, X, TrendingUp, Filter, ChevronDown, User } from 'lucide-react';
import { StatusBadge, SeverityBadge, Button, Card, Avatar } from '../../components/ui';
import { format, formatDistanceToNow } from 'date-fns';
import { authApi, issuesApi, analyticsApi, userApi } from '../../lib/api';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import Link from 'next/link';

const STATUS_STYLES: Record<string, string> = {
  OPEN: 'bg-amber-100 text-amber-800',
  UNDER_REVIEW: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-slate-100 text-slate-800',
  REJECTED: 'bg-red-100 text-red-800',
  DUPLICATE: 'bg-purple-100 text-purple-800',
};

export default function AuthorityDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('queue');
  const [selected, setSelected] = useState<string | null>(null);
  const [queue, setQueue] = useState<any[]>([]);
  const [resolvedIssues, setResolvedIssues] = useState<any[]>([]);
  const [officersList, setOfficersList] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isOfficer, setIsOfficer] = useState(false);
  const [officerData, setOfficerData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [deptScores, setDeptScores] = useState<any[]>([]);

  const fetchQueue = async (userData?: any) => {
    try {
      const user = userData || officerData;
      const params: any = {};
      if (user?.role === 'OFFICER' && user?.department?.name) {
        params.category = user.department.name;
      }
      const issuesRes = await issuesApi.list(params);
      const list = issuesRes.data?.issues || [];
      setQueue(list.filter((i: any) => i.status !== 'RESOLVED'));
      setResolvedIssues(list.filter((i: any) => i.status === 'RESOLVED'));
    } catch (err) {
      console.error('failed to load issues', err);
    }
  };

  const fetchOfficers = async () => {
    try {
      const res = await userApi.getOfficers();
      setOfficersList(res.data || []);
    } catch (e) {
      console.error('failed to load officers', e);
    }
  };

  useEffect(() => {
    setMounted(true);
    authApi.me()
      .then(res => {
        const user = res.data.user;
        if (user.role !== 'OFFICER' && user.role !== 'ADMIN') {
          window.location.href = '/citizen';
        } else {
          setIsOfficer(true);
          setOfficerData(user);
          fetchQueue(user);

          analyticsApi.overview().then(res => setStats(res.data)).catch(() => { });
          analyticsApi.departmentScores().then(res => setDeptScores(res.data)).catch(() => { });

          if (user.role === 'ADMIN') {
            fetchOfficers();
          }
        }
      })
      .catch(() => {
        window.location.href = '/auth/login';
      });
  }, []);

  if (!isOfficer) return null;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row h-screen overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#1a205a] text-white p-4 flex items-center justify-between border-b border-white/10 sticky top-0 z-[60] flex-shrink-0">
        <Logo className="h-8" dark={true} />
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-white/10 rounded-lg">
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-[50] lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-[55] w-64 bg-[#1a205a] text-white flex flex-col border-r border-[#1a205a] transition-transform duration-300 ease-in-out flex-shrink-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-white/10 hidden lg:block">
          <Logo className="h-8" dark={true} />
          <div className="text-[10px] text-blue-300 mt-2 font-black uppercase tracking-[0.2em]">Authority Dashboard</div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {[
            { id: 'queue', label: 'Issue Queue', icon: <AlertTriangle size={18} />, count: queue.length },
            { id: 'analytics', label: 'Analytics', icon: <TrendingUp size={18} /> },
            { id: 'resolved', label: 'Resolved Archive', icon: <CheckCircle size={18} />, count: resolvedIssues.length },
            ...(officerData?.role === 'ADMIN' ? [
              { id: 'officers', label: 'Officer Management', icon: <User size={18} /> },
              { id: 'admin_link', label: 'Admin Console', icon: <Menu size={18} />, href: '/admin' }
            ] : []),
          ].map((item: any) => {
            const { id, label, icon, count, href } = item;
            if (href) {
              return (
                <Link key={id} href={href}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-blue-200 hover:text-white hover:bg-white/10 group">
                  <span className="opacity-70 group-hover:opacity-100">{icon}</span>
                  {label}
                </Link>
              );
            }
            return (
              <button key={id} onClick={() => { setActiveView(id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeView === id ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-blue-200 hover:text-white hover:bg-white/10 group'}`}>
                <span className={`${activeView === id ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>{icon}</span>
                {label}
                {count != null && count > 0 && <span className={`ml-auto text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black ${activeView === id ? 'bg-white text-orange-600' : 'bg-red-500 text-white'}`}>{count}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10 bg-black/10">
          <div className="flex items-center gap-3 text-sm text-slate-400 mb-4 bg-white/5 p-3 rounded-2xl">
            <Avatar name={officerData?.name || 'O'} size="sm" className="ring-2 ring-white/10" />
            <div className="min-w-0">
              <div className="text-white text-xs font-bold truncate">{officerData?.name || 'Officer'}</div>
              <div className="text-[10px] text-blue-300 font-bold uppercase tracking-tight truncate">{officerData?.department?.name || 'Verified Official'}</div>
            </div>
          </div>
          <button onClick={() => { localStorage.removeItem('token'); window.location.href = '/auth/login'; }}
            className="w-full flex justify-center py-2.5 text-[11px] font-black uppercase tracking-widest bg-red-500/10 text-red-400 hover:text-white hover:bg-red-500 rounded-xl transition-all border border-red-500/20">
            Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              {activeView === 'queue' ? 'Active Issue Queue' : activeView === 'analytics' ? 'System Analytics' : activeView === 'resolved' ? 'Resolution Archive' : 'Officer Directory'}
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
              {mounted ? format(new Date(), 'EEEE, MMMM do yyyy') : ''}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all">
              <Filter size={14} /> Refine View
            </button>
            <div className="w-px h-8 bg-slate-100 hidden sm:block mx-2" />
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full border border-blue-100">
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-tighter">Live System</span>
            </div>
          </div>
        </header>

        {/* Stats bar (visible on queue) */}
        {activeView === 'queue' && stats && (
          <div className="bg-white border-b border-slate-200 px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 flex-shrink-0 shadow-sm z-10">
            {[
              { label: 'Total Claims', value: stats.total || 0, icon: <AlertTriangle size={16} />, bg: 'bg-slate-50', text: 'text-slate-900' },
              { label: 'Unassigned', value: stats.pending || 0, icon: <Clock size={16} />, bg: 'bg-amber-50', text: 'text-amber-700' },
              { label: 'Active Fixes', value: stats.inProgress || 0, icon: <TrendingUp size={16} />, bg: 'bg-blue-50', text: 'text-blue-700' },
              { label: 'Success Rate', value: `${Math.round(((stats.resolved || 0) / (stats.total || 1)) * 100)}%`, icon: <CheckCircle size={16} />, bg: 'bg-green-50', text: 'text-green-700' },
            ].map(({ label, value, icon, bg, text }) => (
              <div key={label} className={`${bg} rounded-2xl p-4 border border-black/5`}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`p-1.5 rounded-lg bg-white shadow-sm border border-black/5 ${text}`}>{icon}</span>
                  <span className={`text-xl font-black ${text}`}>{value}</span>
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 opacity-70">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeView === 'queue' && (
            <div className="flex flex-col xl:flex-row gap-8 items-start">
              {/* Issue list */}
              <div className="flex-1 w-full space-y-4">
                {queue.length === 0 ? (
                  <div className="bg-white rounded-3xl p-16 text-center border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-100">
                      <CheckCircle size={40} className="text-green-500" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-2">Queue is Empty</h3>
                    <p className="text-sm text-slate-500 font-medium">No active issues recorded for your specific tracking.</p>
                  </div>
                ) : (
                  queue.map((issue) => (
                    <div key={issue.id} onClick={() => setSelected(issue.id)}
                      className={`bg-white rounded-2xl p-5 cursor-pointer border-2 transition-all group ${selected === issue.id ? 'border-orange-500 shadow-xl scale-[1.01]' : 'border-transparent hover:border-slate-200 shadow-sm'}`}>
                      <div className="flex items-start gap-5">
                        <div className="flex flex-col items-center gap-1 flex-shrink-0 bg-slate-50 p-3 rounded-2xl border border-slate-100 min-w-[65px] group-hover:bg-orange-50 transition-colors">
                          <div className={`text-2xl font-black transition-colors ${selected === issue.id ? 'text-orange-600' : 'text-[#1a205a]'}`}>{Math.round(issue.priorityScore)}</div>
                          <div className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Rank</div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-[1fr,auto] gap-4 w-full">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <StatusBadge status={issue.status} />
                              <SeverityBadge severity={issue.severity} />
                              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-full">{issue.category}</span>
                            </div>
                            <h3 className="font-black text-slate-900 text-lg leading-tight mb-2 group-hover:text-orange-600 transition-colors">{issue.title}</h3>
                            <div className="flex flex-wrap items-center gap-6 text-[12px] text-slate-500 font-bold">
                              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-blue-500" />{issue.address || 'Location Unknown'}</span>
                              <span className="flex items-center gap-1.5"><ThumbsUp size={14} className="text-orange-500" /> {issue._count?.votes || 0} Endorsements</span>
                              <span className="text-slate-300 font-medium">{formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}</span>
                            </div>
                          </div>
                          <div className="flex flex-row md:flex-col justify-end md:justify-center gap-2">
                            <Link href={`/issues/${issue.id}`} onClick={(e) => e.stopPropagation()}
                              className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm border border-slate-100">
                              <ArrowLeft size={18} className="rotate-180" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Quick Detail Side Panel */}
              <div className={`w-full xl:w-96 transition-all ${selected ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                {selected && (() => {
                  const issue = queue.find(i => i.id === selected) || resolvedIssues.find(i => i.id === selected);
                  if (!issue) return null;
                  return (
                    <Card className="p-6 border-none ring-1 ring-slate-200/60 shadow-2xl bg-white sticky top-0 overflow-hidden">
                      <div className="absolute top-0 right-0 p-4">
                        <button onClick={() => setSelected(null)} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
                          <X size={20} />
                        </button>
                      </div>
                      <div className="flex flex-col items-center mb-6 pt-4">
                        <div className="w-16 h-16 bg-orange-50 rounded-3xl flex items-center justify-center text-orange-600 mb-4 border border-orange-100 shadow-inner">
                          <AlertTriangle size={32} />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 text-center leading-snug px-4">{issue.title}</h2>
                      </div>

                      <div className="space-y-4 bg-slate-50 p-5 rounded-3xl border border-slate-100 mb-6">
                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                          <span className="text-slate-400">Status</span>
                          <StatusBadge status={issue.status} />
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                          <span className="text-slate-400">Severity</span>
                          <SeverityBadge severity={issue.severity} />
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                          <span className="text-slate-400">Sub-Category</span>
                          <span className="text-slate-900">{issue.subcategory || 'General'}</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <button onClick={() => window.location.href = `/issues/${issue.id}`}
                          className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white rounded-2xl py-4 text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-slate-900/20 active:scale-95">
                          Full Evaluation <ArrowLeft size={14} className="rotate-180" />
                        </button>
                        <button className="w-full bg-white border-2 border-slate-100 text-slate-900 rounded-2xl py-4 text-xs font-black uppercase tracking-widest hover:border-slate-300 transition-all flex items-center justify-center gap-2 active:scale-95">
                          Internal Team Assign
                        </button>
                      </div>
                    </Card>
                  )
                })()}
              </div>
            </div>
          )}

          {activeView === 'analytics' && (
            <div className="space-y-8 max-w-6xl mx-auto pb-20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="p-8 border-none ring-1 ring-slate-200/60 shadow-lg col-span-1">
                  <h3 className="text-lg font-black text-slate-900 mb-8 uppercase tracking-widest">Public Safety Distribution</h3>
                  {stats?.byCategory && stats.byCategory.length > 0 ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-8 font-bold">
                      <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={stats.byCategory} dataKey="_count" nameKey="category" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5}>
                              {stats.byCategory.map((entry: any, i: number) => <Cell key={i} fill={['#f97316', '#3b82f6', '#ef4444', '#10b981', '#6366f1'][i % 5]} className="stroke-none" />)}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="w-full space-y-3">
                        {stats.byCategory.map((item: any, i: number) => (
                          <div key={item.category} className="flex items-center justify-between text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-md" style={{ background: ['#f97316', '#3b82f6', '#ef4444', '#10b981', '#6366f1'][i % 5] }} />
                              <span className="uppercase tracking-tight text-slate-600">{item.category}</span>
                            </div>
                            <span className="font-black text-slate-900">{item._count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : <div className="py-20 text-center text-slate-300 font-bold italic uppercase tracking-widest bg-slate-50 rounded-3xl">Collecting Data...</div>}
                </Card>

                <Card className="p-8 border-none ring-1 ring-slate-200/60 shadow-lg col-span-1">
                  <h3 className="text-lg font-black text-slate-900 mb-8 uppercase tracking-widest">Severity Landscape</h3>
                  <div className="h-64 mt-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats?.bySeverity || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="severity" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="_count" fill="#4f46e5" radius={[8, 8, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <Card className="p-8 border-none ring-1 ring-slate-200/60 shadow-lg">
                <h3 className="text-lg font-black text-slate-900 mb-8 uppercase tracking-widest">Departmental Benchmark Leaderboard</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {deptScores.map((dept: any) => (
                    <div key={dept.name} className="relative group bg-white p-6 rounded-3xl ring-1 ring-slate-100 hover:ring-blue-200 transition-all hover:bg-blue-50/20 overflow-hidden">
                      <div className="relative z-10">
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{dept.name}</div>
                        <div className="text-3xl font-black mb-3 tabular-nums" style={{ color: dept.rate >= 85 ? '#10b981' : dept.rate >= 50 ? '#f97316' : '#ef4444' }}>{dept.rate || 0}%</div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4 shadow-inner">
                          <div className="h-full rounded-full transition-all duration-1000" style={{
                            width: `${dept.rate || 0}%`,
                            background: dept.rate >= 85 ? '#10b981' : dept.rate >= 50 ? '#f97316' : '#ef4444'
                          }} />
                        </div>
                        <div className="flex justify-between text-[11px] font-bold text-slate-500">
                          <span>RESOLVED: <span className="text-slate-900">{dept.resolved}</span></span>
                          <span>TOTAL: <span className="text-slate-900">{dept.total}</span></span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {deptScores.length === 0 && <div className="col-span-4 text-center text-sm font-bold text-slate-300 py-10 uppercase italic">Benchmarking In Progress...</div>}
                </div>
              </Card>
            </div>
          )}

          {activeView === 'resolved' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {resolvedIssues.length === 0 ? (
                <div className="col-span-full py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-center flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4"><CheckCircle size={32} className="text-slate-200" /></div>
                  <p className="font-black text-slate-300 uppercase tracking-widest text-sm">Nothing indexed in archive yet</p>
                </div>
              ) : resolvedIssues.map(issue => (
                <div key={issue.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all">
                  <div className="min-w-0">
                    <h3 className="font-black text-slate-900 leading-snug group-hover:text-blue-600 transition-colors truncate pr-4">{issue.title}</h3>
                    <div className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-1 flex items-center gap-2">
                      <span className="text-green-600">COMPLETED</span> · {format(new Date(issue.createdAt), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <button onClick={async () => {
                    try {
                      await issuesApi.updateStatus(issue.id, 'IN_PROGRESS');
                      toast.success('System re-activated issue');
                      fetchQueue();
                    } catch (e) { toast.error('Encryption Lock Error'); }
                  }}
                    className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm group-hover:shadow-md">
                    <ArrowLeft size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeView === 'officers' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {officersList.length === 0 ? (
                <div className="col-span-full py-20 text-center font-bold text-slate-300 uppercase tracking-widest italic italic underline-none">Restricted Personnel Only.</div>
              ) : officersList.map(o => (
                <Card key={o.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
                  <div className="flex flex-col items-center text-center">
                    <Avatar name={o.name} src={o.avatar} size="lg" className="mb-4 ring-4 ring-slate-100 shadow-lg" />
                    <div className="font-black text-slate-900 text-lg leading-tight">{o.name}</div>
                    <div className="text-[10px] text-indigo-700 font-bold uppercase bg-indigo-50 px-3 py-1.5 rounded-full mt-2 tracking-widest">
                      {o.department?.name || 'Field Agent'}
                    </div>

                    <div className="mt-6 w-full pt-6 border-t border-slate-100 space-y-3">
                      <div className="flex justify-between items-center text-[11px] font-bold">
                        <span className="text-slate-400 uppercase">Assigned Load</span>
                        <span className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">{o._count?.assignedIssues || 0} Issues</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full w-1/3" />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
