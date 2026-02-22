import React from 'react';
import Link from 'next/link';
import { Globe, Zap, BookOpen } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: Globe,
      title: 'Company Discovery',
      description: 'Search and filter through a curated database of venture-backed companies'
    },
    {
      icon: Zap,
      title: 'Live Enrichment',
      description: 'Extract and analyze company data using AI-powered website scraping'
    },
    {
      icon: BookOpen,
      title: 'Smart Lists',
      description: 'Organize companies and export data in CSV or JSON formats'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            VC Intelligence
          </h1>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Enterprise-Grade <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">VC Scouting</span>
          </h2>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Discover companies, extract insights, and build curated investment portfolios with AI-powered enrichment.
          </p>
          <Link href="/companies">
            <button className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors inline-block">
              Get Started →
            </button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-8 hover:border-blue-500/50 transition-colors"
              >
                <Icon className="w-12 h-12 text-blue-400 mb-4" />
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-3 gap-4 max-w-2xl mx-auto">
          <Link href="/companies">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6 hover:border-blue-500/50 transition-colors cursor-pointer">
              <p className="text-white font-semibold mb-2">Browse Companies</p>
              <p className="text-gray-400 text-sm">Explore 10+ startups across multiple sectors</p>
            </div>
          </Link>

          <Link href="/lists">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6 hover:border-blue-500/50 transition-colors cursor-pointer">
              <p className="text-white font-semibold mb-2">Manage Lists</p>
              <p className="text-gray-400 text-sm">Create and organize company collections</p>
            </div>
          </Link>

          <Link href="/saved">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6 hover:border-blue-500/50 transition-colors cursor-pointer">
              <p className="text-white font-semibold mb-2">Saved Searches</p>
              <p className="text-gray-400 text-sm">Quick access to your saved queries</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 mt-16 py-8 text-center text-gray-400">
        <p>VC Intelligence v1.0 • Production Ready • Vercel Deployed</p>
      </div>
    </div>
  );
}
