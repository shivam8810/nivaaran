'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { analyticsApi } from '../lib/api';
import Logo from '../components/Logo';
import { ArrowRight, CheckCircle, Clock, Shield, Users, BarChart3, Map as MapIcon, PlusCircle } from 'lucide-react';

export default function LandingPage() {
  const [stats, setStats] = useState({ resolved: 0, resolutionRate: 0, avgResolutionDays: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.overview()
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-brand-saffron/30 overflow-x-hidden">
      {/* Navigation */}
      <nav className="px-6 sm:px-12 py-5 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-[100] transition-all duration-300">
        <Logo className="h-10 sm:h-12 hover:scale-105 transition-transform" />
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/auth/login" className="hidden sm:block text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-widest">Login</Link>
          <Link href="/citizen" className="text-xs sm:text-sm font-black px-5 sm:px-8 py-2.5 sm:py-3.5 bg-[#1a205a] text-white rounded-2xl hover:bg-[#2c357d] hover:-translate-y-1 transition-all shadow-xl shadow-[#1a205a]/20 uppercase tracking-widest">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-32 pb-20 sm:pb-40 px-6 sm:px-12 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/50 via-white to-white text-center overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-blue-50/30 rounded-full blur-3xl -z-10 animate-pulse" />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-saffron/10 border border-brand-saffron/20 rounded-full text-brand-saffron text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] mb-8 animate-fade-in shadow-sm">
            <span className="w-2 h-2 bg-brand-green rounded-full animate-pulse" />
            Empowering Citizen Voices
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-8xl font-[900] mb-8 tracking-tighter text-slate-900 leading-[0.95] animate-fade-in-up">
            Smart Governance for a <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1a205a] via-[#f97316] to-[#15803d]">Better India.</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed font-medium animate-fade-in-up delay-100">
            Report local issues, track their resolution in real-time, and engage with your community.
            AI-powered prioritization connects you directly with authorities.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up delay-200">
            <Link href="/citizen/report" className="w-full sm:w-auto px-10 py-5 bg-brand-saffron hover:bg-[#e66610] text-white rounded-[2rem] font-black transition-all shadow-2xl shadow-brand-saffron/30 hover:shadow-brand-saffron/50 hover:-translate-y-1.5 text-lg uppercase tracking-widest flex items-center justify-center gap-2">
              Report Now <PlusCircle size={20} />
            </Link>
            <Link href="/public-portal" className="w-full sm:w-auto px-10 py-5 bg-white border-2 border-slate-100/80 hover:bg-slate-50 text-[#1a205a] rounded-[2rem] font-black transition-all shadow-xl hover:-translate-y-1.5 text-lg uppercase tracking-widest flex items-center justify-center gap-2">
              Public Map <MapIcon size={20} />
            </Link>
          </div>

          <div className="mt-10 animate-fade-in delay-300">
            <Link href="/authority" className="text-xs font-black text-slate-400 hover:text-[#1a205a] transition-all uppercase tracking-[0.2em] border-b-2 border-transparent hover:border-[#1a205a] pb-1">
              Authority Portal Access &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Real-time Stats */}
      <section className="px-6 sm:px-12 pb-32 -mt-10 relative z-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-10">
          {loading ? (
            <div className="col-span-1 md:col-span-3 py-20 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 border-4 border-[#1a205a] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Syncing Global Data...</span>
            </div>
          ) : (
            <>
              <div className="group bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                  <Users size={120} />
                </div>
                <div className="text-7xl font-[1000] text-[#1a205a] mb-2 tracking-tighter tabular-nums">{stats.resolved}+</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Cases Resolved</div>
              </div>

              <div className="group bg-[#1a205a] rounded-[2.5rem] p-10 shadow-2xl shadow-[#1a205a]/30 text-white transform hover:scale-105 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Shield size={120} />
                </div>
                <div className="text-7xl font-[1000] mb-2 tracking-tighter tabular-nums text-brand-saffron">{stats.resolutionRate}%</div>
                <div className="text-[10px] font-black text-blue-300 uppercase tracking-[0.3em]">Success Benchmark</div>
              </div>

              <div className="group bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl hover:shadow-2xl transition-all hover:-translate-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                  <Clock size={120} />
                </div>
                <div className="text-7xl font-[1000] text-[#15803d] mb-2 tracking-tighter tabular-nums">{stats.avgResolutionDays}d</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Mean Response Time</div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 sm:px-12 py-32 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 mb-6 uppercase tracking-tight">The Core Pillars</h2>
            <div className="h-1.5 w-24 bg-brand-saffron mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: 'AI Triage', desc: 'Auto-prioritizing critical road blocks and safety hazards using neural analysis.', icon: <BarChart3 className="text-blue-500" /> },
              { title: 'Full Transparency', desc: 'Real-time timeline tracking from report submission to final officer resolution.', icon: <Users className="text-purple-500" /> },
              { title: 'Secure Identity', desc: 'Role-based access ensuring data integrity and verified authority responses.', icon: <Shield className="text-brand-green" /> }
            ].map((feature, i) => (
              <div key={i} className="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-lg transition-all group">
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#1a205a] group-hover:text-white transition-all">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-12 px-6 sm:px-12 border-t border-slate-100 text-center bg-white">
        <Logo className="h-8 mx-auto mb-6 grayscale opacity-50" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">&copy; 2026 Nivaaran Government Platform. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
