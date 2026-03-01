'use client';
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { analyticsApi, authApi } from '../../../lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [deptScores, setDeptScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.overview().catch(() => null),
      analyticsApi.departmentScores().catch(() => null),
    ]).then(([overviewRes, scoresRes]) => {
      if (overviewRes?.data) setStats(overviewRes.data);
      if (scoresRes?.data) setDeptScores(scoresRes.data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
      toast.error('Failed to load analytics');
    });
  }, []);

  if (loading) return <div className="p-8 text-center">Loading analytics...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3">
        <Link href="/authority"><ArrowLeft size={20} className="text-slate-500" /></Link>
        <h1 className="text-xl font-bold text-slate-900">Analytics & Reports</h1>
      </div>

      <div className="p-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-4 gap-6 mb-8">
          {stats && [
            { label: 'Total Issues', value: stats.total, color: 'bg-blue-500' },
            { label: 'Pending', value: stats.pending, color: 'bg-amber-500' },
            { label: 'In Progress', value: stats.inProgress, color: 'bg-indigo-500' },
            { label: 'Resolved', value: stats.resolved, color: 'bg-green-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className={`w-12 h-12 ${stat.color} rounded-lg mb-4`} />
              <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          {stats?.byCategory && stats.byCategory.length > 0 && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <TrendingUp size={18} /> Issues by Category
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.byCategory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="_count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {deptScores.length > 0 && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-semibold text-slate-900 mb-4">Department Resolution Rate</h2>
              <div className="space-y-4">
                {deptScores.map(dept => (
                  <div key={dept.name}>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-slate-700">{dept.name}</span>
                      <span className="text-sm font-bold" style={{ color: dept.rate >= 85 ? '#10b981' : dept.rate >= 50 ? '#f59e0b' : '#ef4444' }}>
                        {dept.rate || 0}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${dept.rate || 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
