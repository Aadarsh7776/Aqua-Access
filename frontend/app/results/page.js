"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Results() {
  const router = useRouter();
  const [results, setResults] = useState(null);
  
  useEffect(() => {
    // Load results from sessionStorage
    const data = sessionStorage.getItem("aqua_results");
    if (!data) {
      router.push("/assess");
      return;
    }
    setResults(JSON.parse(data));
  }, [router]);

  if (!results) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  const formatNumber = (val) => new Intl.NumberFormat('en-IN').format(val);
  const formatStructure = (str) => str.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const getFeasibilityColor = (level) => {
    switch(level?.toLowerCase()) {
      case 'high': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'low': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-6 selection:bg-cyan-500/30">
      
      {/* Abstract Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] right-[10%] w-[50%] h-[50%] rounded-full bg-cyan-900/10 blur-[120px] mix-blend-screen"></div>
        <div className="absolute bottom-[10%] left-[10%] w-[40%] h-[40%] rounded-full bg-blue-900/10 blur-[100px] mix-blend-screen"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <nav className="flex items-center justify-between mb-12">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(34,211,238,0.5)]">A</div>
            <span className="text-xl font-semibold tracking-tight text-white">AquaAccess</span>
          </Link>
          <Link href="/assess" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 px-4 py-2 rounded-full border border-cyan-500/30 hover:bg-cyan-950/30 transition-all">
            New Assessment
          </Link>
        </nav>

        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Your AI Recommendation</h1>
          <p className="text-slate-400 text-lg">Based on the hydro-geological conditions of your zone and property dimensions.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Main Hero Card: Recommendation */}
          <div className="md:col-span-2 relative group overflow-hidden rounded-3xl bg-slate-900/40 border border-white/10 backdrop-blur-md p-8 md:p-10 flex flex-col items-center justify-center text-center shadow-xl shadow-cyan-900/10 transition-transform duration-300 hover:scale-[1.01]">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-600/10 opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <span className="text-sm tracking-widest uppercase font-semibold text-cyan-400 mb-2 z-10">Recommended Structure</span>
            <h2 className="text-4xl md:text-6xl font-bold text-white z-10 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300 mb-6 drop-shadow-sm">
              {formatStructure(results.structure)}
            </h2>
            
            <div className={`z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 text-sm font-medium ${getFeasibilityColor(results.feasibility)}`}>
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${results.feasibility === 'high' ? 'bg-emerald-400' : 'bg-current'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${results.feasibility === 'high' ? 'bg-emerald-500' : 'bg-current'}`}></span>
              </span>
              {results.feasibility.toUpperCase()} FEASIBILITY
            </div>
          </div>

          {/* Harvest Volume Card */}
          <div className="relative group overflow-hidden rounded-3xl bg-slate-900/40 border border-white/10 backdrop-blur-md p-8 shadow-lg hover:-translate-y-1 transition-transform duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-cyan-400"></div>
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 text-blue-400 border border-blue-500/20">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm font-medium mb-1">Estimated Annual Harvest</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-white">{formatNumber(results.harvest_litres_yr)}</span>
              <span className="text-blue-400 font-semibold">Litres</span>
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 text-xs text-slate-500">
              Calculated based on your active roof area and regional annual rainfall data.
            </div>
          </div>

          {/* Cost Estimate Card */}
          <div className="relative group overflow-hidden rounded-3xl bg-slate-900/40 border border-white/10 backdrop-blur-md p-8 shadow-lg hover:-translate-y-1 transition-transform duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-400"></div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 text-emerald-400 border border-emerald-500/20">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2zM10 8.5a.5.5 0 11-1 0 .5.5 0 011 0zm5 5a.5.5 0 11-1 0 .5.5 0 011 0z" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm font-medium mb-1">Estimated Construction Cost</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-white">{formatCurrency(results.cost_rs)}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 text-xs text-slate-500">
              Includes material pricing, excavation cost depending on soil type, and standardized labor rates.
            </div>
          </div>

        </div>

        {/* Call to Action to print/save below results */}
        <div className="mt-12 flex justify-center">
            <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Save Report
            </button>
        </div>

      </div>
    </div>
  );
}
