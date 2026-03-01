'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Plus, List, Bell, User, Zap, TrendingUp, Loader2, MessageSquare, ThumbsUp, Clock, Shield } from 'lucide-react';
import { issuesApi } from '../../lib/api';
import Logo from '../../components/Logo';
import { Avatar, StatusBadge, Spinner, Card } from '../../components/ui';
import { formatDistanceToNow } from 'date-fns';

export default function CitizenDashboard() {
  const [activeTab, setActiveTab] = useState('nearby');
  const [issues, setIssues] = useState<any[]>([]);
  const [myStats, setMyStats] = useState({ total: 0, resolved: 0, active: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const fetchIssues = async () => {
      try {
        issuesApi.myIssues().then(res => {
          const myIssues = res.data || [];
          setMyStats({
            total: myIssues.length,
            resolved: myIssues.filter((i: any) => i.status === 'RESOLVED').length,
            active: myIssues.filter((i: any) => ['OPEN', 'IN_PROGRESS', 'UNDER_REVIEW'].includes(i.status)).length
          });
          if (activeTab === 'my') setIssues(myIssues);
        });

        if (activeTab === 'nearby' && 'geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              try {
                const res = await issuesApi.list({
                  lat: position.coords.latitude.toString(),
                  lng: position.coords.longitude.toString(),
                  radius: '10'
                });
                setIssues(res.data?.issues || []);
              } catch (err) { console.error(err); }
              finally { setIsLoading(false); }
            },
            async (error) => {
              const res = await issuesApi.list();
              setIssues(res.data?.issues || []);
              setIsLoading(false);
            },
            { timeout: 10000 }
          );
        } else if (activeTab !== 'my') {
          const res = await issuesApi.list();
          let items = res.data?.issues || [];
          if (activeTab === 'trending') {
            items.sort((a: any, b: any) => (b._count?.votes || 0) - (a._count?.votes || 0));
          }
          setIssues(items);
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      } catch (err) {
        console.error(err);
        setIsLoading(false);
      }
    };
    fetchIssues();
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Hero Header */}
      <div className="bg-[#1a205a] text-white pt-10 pb-20 px-6 sm:px-12 relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 opacity-10 rounded-full blur-[100px] -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400 opacity-10 rounded-full blur-[80px] -ml-32 -mb-32" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="flex items-center justify-between">
            <div className="animate-fade-in">
              <p className="text-blue-300 text-xs font-black uppercase tracking-[0.2em] mb-1">Authenticated Citizen</p>
              <h1 className="text-3xl sm:text-4xl font-[1000] tracking-tighter">Local Intelligence Feed</h1>
            </div>
            <div className="hidden sm:flex gap-3 bg-white/5 p-2 rounded-2xl backdrop-blur-sm border border-white/10">
              <div className="text-center px-4 py-1 border-r border-white/10">
                <div className="text-lg font-black">{myStats.total}</div>
                <div className="text-[10px] font-bold text-blue-300 uppercase tracking-tighter">Reports</div>
              </div>
              <div className="text-center px-4 py-1">
                <div className="text-lg font-black text-brand-green">{myStats.resolved}</div>
                <div className="text-[10px] font-bold text-blue-300 uppercase tracking-tighter">Solved</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-10 pb-24 relative z-20">
        {/* Floating Actions */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          <Link href="/citizen/report" className="bg-brand-saffron text-white rounded-3xl p-5 flex items-center gap-4 hover:shadow-2xl hover:shadow-brand-saffron/30 transition-all hover:-translate-y-1 shadow-xl">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-inner"><Plus size={24} /></div>
            <div className="min-w-0">
              <div className="font-[900] text-sm sm:text-base leading-none mb-1">POST ISSUE</div>
              <div className="text-[10px] font-bold text-white/70 uppercase">Immediate Dispatch</div>
            </div>
          </Link>
          <Link href="/public-portal" className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4 hover:shadow-xl transition-all hover:-translate-y-1 shadow-sm">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center shadow-inner"><MapPin size={24} className="text-brand-saffron" /></div>
            <div className="min-w-0">
              <div className="font-[900] text-sm sm:text-base leading-none mb-1 text-slate-900">GLOBAL MAP</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Live Hotspots</div>
            </div>
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-white/80 backdrop-blur-lg p-1.5 rounded-2xl mb-8 shadow-sm ring-1 ring-slate-100 items-stretch sticky top-20 z-40">
          {[['nearby', 'Surrounding'], ['trending', 'Viral'], ['my', 'Personal Archive']].map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex-1 py-3 text-xs font-[900] uppercase tracking-[0.1em] rounded-xl transition-all duration-300 ${activeTab === id ? 'bg-[#1a205a] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Content Feed (Twitter-like) */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center p-20"><Spinner size="lg" /></div>
          ) : issues.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200"><List size={40} /></div>
              <p className="font-black text-slate-300 uppercase tracking-widest text-sm italic">Transmission Silent</p>
            </div>
          ) : issues.map((issue) => (
            <Link key={issue.id} href={'/issues/' + issue.id}
              className="block bg-white rounded-3xl border border-slate-100 shadow-sm hover:border-slate-200 hover:shadow-xl transition-all duration-300 p-6 sm:p-8 group">
              <div className="flex gap-4 sm:gap-6">
                <Avatar name={issue.createdBy?.name || 'C'} src={issue.createdBy?.avatar} size="md" className="ring-2 ring-slate-50" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-[1000] text-slate-900 leading-tight group-hover:text-blue-600 transition-colors uppercase tracking-tight">{issue.createdBy?.name || 'Anonymous Citizen'}</span>
                      <span className="hidden sm:inline text-slate-300 font-black">·</span>
                      <span className="text-[10px] sm:text-xs text-slate-400 font-bold">
                        {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <StatusBadge status={issue.status} className="text-[8px] h-5 rounded-md px-2 font-black" />
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-lg leading-snug mb-3 group-hover:text-orange-600 transition-colors">{issue.title}</h3>

                  {/* Image Preview (Twitter style) */}
                  {issue.media && issue.media.length > 0 && (
                    <div className="my-4 rounded-2xl overflow-hidden border border-slate-100 aspect-video bg-slate-50 group-hover:brightness-95 transition-all">
                      <img src={issue.media[0].url} alt="Proof" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-4">
                    <div className="flex items-center gap-2 text-[11px] font-[900] text-slate-400 uppercase tracking-wider">
                      <MapPin size={14} className="text-blue-500" />
                      <span className="truncate max-w-[150px]">{issue.address || 'Geo-Locked'}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-xs font-black text-slate-400 group/v group-hover:text-blue-600 transition-colors">
                        <ThumbsUp size={14} className="group-hover/v:scale-125 transition-transform" /> {issue._count?.votes || 0}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-black text-slate-400 group/c group-hover:text-indigo-600 transition-colors">
                        <MessageSquare size={14} className="group-hover/c:scale-125 transition-transform" /> {issue._count?.comments || 0}
                      </div>
                    </div>
                    <div className="ml-auto flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black uppercase tracking-widest text-slate-500">
                      Rank: <span className="text-black">{Math.round(issue.priorityScore || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Floating Nav Override (Twitter Style) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl border border-white/10 px-8 py-4 flex items-center gap-12 rounded-[2.5rem] shadow-2xl z-[100] ring-1 ring-white/10 sm:gap-16">
        {[
          { icon: <List size={22} />, label: 'Feed', href: '/citizen', active: true },
          { icon: <MapIcon size={22} />, label: 'Globe', href: '/public-portal' },
          { icon: <Plus size={28} />, label: 'Speak', href: '/citizen/report', primary: true },
          { icon: <Bell size={22} />, label: 'Inbox', href: '/citizen/notifications' },
          { icon: <User size={22} />, label: 'Profile', href: '/citizen/profile' },
        ].map(({ icon, label, href, active, primary }) => {
          if (primary) return (
            <Link key={label} href={href} className="flex relative items-center justify-center -mt-2">
              <div className="w-16 h-16 bg-brand-saffron hover:bg-orange-600 rounded-full flex items-center justify-center shadow-2xl shadow-brand-saffron/30 hover:shadow-orange-600/50 hover:scale-110 transition-all border-4 border-[#1a205a]">
                {icon}
              </div>
            </Link>
          )
          return (
            <Link key={label} href={href} className={`flex flex-col items-center gap-1 transition-all hover:scale-110 ${active ? 'text-white' : 'text-slate-500 hover:text-white'}`}>
              {icon}
              <span className="text-[8px] font-black uppercase tracking-widest leading-none">{label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  );
}

function MapIcon({ size, className }: { size: number; className?: string }) {
  return <MapPin size={size} className={className} />;
}
