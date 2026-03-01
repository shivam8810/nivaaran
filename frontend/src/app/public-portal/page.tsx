'use client';
import { useState, useEffect } from 'react';
import { Search, MapPin, TrendingUp, Award, BarChart2, Loader2 } from 'lucide-react';
import { issuesApi, analyticsApi } from '../../lib/api';
import Logo from '../../components/Logo';
import Link from 'next/link';

const STATUS_COLORS: Record<string, string> = {
  OPEN: '#f59e0b',
  UNDER_REVIEW: '#3b82f6',
  IN_PROGRESS: '#6366f1',
  RESOLVED: '#10b981',
};

export default function PublicPortal() {
  const [view, setView] = useState<'map' | 'scorecards'>('map');
  const [filter, setFilter] = useState('all');
  const [issues, setIssues] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [deptScores, setDeptScores] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      issuesApi.list(),
      analyticsApi.overview(),
      analyticsApi.publicDepartmentScores()
    ])
      .then(([issuesRes, statsRes, deptRes]) => {
        setIssues(issuesRes.data?.issues || []);
        setStats(statsRes.data);
        setDeptScores(deptRes.data);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <Logo className="h-8 lg:h-10" />
          <div className="flex gap-2">
            <button onClick={() => setView('map')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === 'map' ? 'bg-[#f97316] text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              <MapPin size={14} className="inline mr-1" />Map
            </button>
            <button onClick={() => setView('scorecards')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === 'scorecards' ? 'bg-[#f97316] text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              <Award size={14} className="inline mr-1" />Scorecards
            </button>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-[#1a205a] text-white py-4 px-4 shadow-inner">
        <div className="max-w-6xl mx-auto grid grid-cols-4 gap-4 text-center">
          {isLoading ? (
            <div className="col-span-4 text-sm text-blue-200 animate-pulse">Loading live dashboard stats...</div>
          ) : (
            <>
              <div>
                <div className="text-xl font-bold">{stats?.total || 0}</div>
                <div className="text-xs text-blue-200">Total Issues</div>
              </div>
              <div>
                <div className="text-xl font-bold">{stats?.resolved || 0}</div>
                <div className="text-xs text-blue-200">Resolved</div>
              </div>
              <div>
                <div className="text-xl font-bold">{(stats?.pending || 0) + (stats?.inProgress || 0)}</div>
                <div className="text-xs text-blue-200">Active</div>
              </div>
              <div>
                <div className="text-xl font-bold">{stats?.resolutionRate || 0}%</div>
                <div className="text-xs text-blue-200">Resolution Rate</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {view === 'map' && (
          <div className="grid grid-cols-3 gap-6">
            {/* Map placeholder */}
            <div className="col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-3 border-b border-slate-200 flex items-center gap-3">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
                  <input className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search address or issue type..." />
                </div>
                <div className="flex gap-1">
                  {['all', 'road', 'water', 'lighting'].map((f) => (
                    <button key={f} onClick={() => setFilter(f)}
                      className={`px-2 py-1 rounded text-xs font-medium transition-colors capitalize ${filter === f ? 'bg-[#1a205a] text-white' : 'bg-slate-100 text-slate-600'}`}>{f}</button>
                  ))}
                </div>
              </div>
              <div className="relative h-[480px] bg-slate-200 flex items-center justify-center">
                <div className="text-center text-slate-500">
                  <MapPin size={40} className="mx-auto mb-2 text-blue-600" />
                  <p className="font-medium">Interactive Map</p>
                  <p className="text-sm">Leaflet/Mapbox renders here with issue markers</p>
                </div>
                {/* Simulated map pins */}
                {issues.map((issue, i) => (
                  <div key={issue.id} className="absolute w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-lg cursor-pointer hover:scale-110 transition-transform"
                    style={{
                      background: STATUS_COLORS[issue.status] || '#94a3b8',
                      top: `${Math.min(90, 15 + (i * 15))}%`,
                      left: `${Math.min(90, 10 + (i * 20))}%`,
                    }}
                    title={issue.title}>
                    {issue._count?.votes || 0}
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-slate-200 flex items-center gap-4 text-xs text-slate-500">
                {Object.entries(STATUS_COLORS).map(([status, color]) => (
                  <span key={status} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                    {status.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>

            {/* Issue list sidebar */}
            <div className="space-y-3">
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <TrendingUp size={16} className="text-blue-600" /> Recent Issues
                </h2>
                <div className="space-y-3">
                  {isLoading ? (
                    <div className="flex justify-center p-4"><Loader2 className="animate-spin text-blue-600" /></div>
                  ) : issues.length === 0 ? (
                    <div className="text-slate-500 text-sm p-4 text-center">No issues reported yet.</div>
                  ) : issues.map((issue) => (
                    <Link key={issue.id} href={`/issues/${issue.id}`} className="flex items-start gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                      <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: STATUS_COLORS[issue.status] || '#94a3b8' }} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{issue.title}</p>
                        <p className="text-xs text-slate-500 truncate">{issue.address || 'Unknown'} · ↑{issue._count?.votes || 0}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'scorecards' && (
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <BarChart2 size={20} className="text-blue-600" /> Department Scorecards
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {isLoading ? (
                <div className="col-span-2 flex justify-center p-8">
                  <Loader2 className="animate-spin text-blue-600 mb-2" />
                </div>
              ) : deptScores.length === 0 ? (
                <div className="col-span-2 text-center text-slate-500 py-8 bg-white rounded-xl border border-slate-200">
                  No department scorecards available yet.
                </div>
              ) : deptScores.map((dept) => (
                <div key={dept.name} className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-slate-900">{dept.name}</h3>
                    <span className={`text-sm font-medium ${dept.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>{dept.trend}</span>
                  </div>
                  <div className="flex items-end gap-4">
                    <div>
                      <div className="text-4xl font-bold" style={{ color: dept.score >= 85 ? '#10b981' : dept.score >= 70 ? '#f59e0b' : '#ef4444' }}>
                        {dept.score}
                      </div>
                      <div className="text-xs text-slate-400">efficiency score</div>
                    </div>
                    <div className="flex-1">
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: dept.score + '%', background: dept.score >= 85 ? '#10b981' : dept.score >= 70 ? '#f59e0b' : '#ef4444' }} />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100 text-sm">
                    <div>
                      <div className="text-lg font-semibold text-green-600">{dept.resolved}</div>
                      <div className="text-xs text-slate-500">Issues Resolved</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-amber-600">{dept.pending}</div>
                      <div className="text-xs text-slate-500">Pending</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
