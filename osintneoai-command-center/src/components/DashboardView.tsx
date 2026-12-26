import React from 'react';
import { 
  FileText, 
  Network, 
  MapPin, 
  Database, 
  Bot, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  ArrowRight,
  TrendingUp,
  FileSearch,
  ExternalLink
} from 'lucide-react';
import { ActiveTab } from './Navbar';
import { REPORTS_DATA } from '../data/reports';
import { MAP_LOCATIONS } from '../data/geoData';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedReportId: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  setActiveTab,
  setSelectedReportId
}) => {
  const featuredReports = REPORTS_DATA.slice(0, 4);

  return (
    <div className="space-y-8 py-6">
      
      {/* Live Intelligence Ticker Banner */}
      <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-3.5 flex items-center space-x-3 text-xs overflow-hidden shadow-lg shadow-amber-500/5">
        <div className="flex items-center space-x-1.5 px-2 py-1 rounded bg-amber-500/20 text-amber-300 font-mono font-bold uppercase tracking-wider shrink-0">
          <Activity className="w-3.5 h-3.5 animate-spin" />
          <span>LIVE INTEL FEED</span>
        </div>
        <div className="text-slate-300 truncate font-mono">
          <span className="text-amber-400 font-semibold">[CRITICAL]</span> 17642 Beach Blvd Soil Hazard (Hexavalent Chromium 49x EPA Limit) • <span className="text-amber-400 font-semibold">[CYBER]</span> 41 Open Ports on hbpd.org • <span className="text-amber-400 font-semibold">[RICO]</span> 17.4K Entity Nodes Mapped
        </div>
      </div>

      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800 p-8 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono">
            <ShieldCheck className="w-4 h-4" />
            <span>Tonypost949 / OsintNeoAi Official Repository Webapp</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            OSINT & Forensic Audit <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Command Center</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Welcome to the interactive web portal for the <strong className="text-white font-semibold">OsintNeoAi</strong> evidence clearinghouse and forensic investigation. Read full investigative reports, explore the 17,400+ entity correlation graph, track geo-spatial contamination points, inspect PPP loan matrices, and query Gemini AI on evidence details.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('reports')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-amber-500/20"
            >
              <FileText className="w-4 h-4" />
              <span>Browse Investigation Reports</span>
            </button>
            <button
              onClick={() => setActiveTab('graph')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
            >
              <Network className="w-4 h-4 text-amber-400" />
              <span>Explore Entity Network</span>
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
            >
              <Bot className="w-4 h-4 text-amber-400" />
              <span>Query Neo AI Assistant</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Investigative Reports</span>
            <FileText className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">18+</div>
          <div className="text-[11px] text-slate-500">Forensic, Cyber, Civil & Legal</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Graph Nodes</span>
            <Network className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">17,488</div>
          <div className="text-[11px] text-slate-500">Entities, Addresses, Properties</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Graph Edges</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">18,712</div>
          <div className="text-[11px] text-slate-500">Relationships & Financial Flows</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Geo Targets</span>
            <MapPin className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">43+</div>
          <div className="text-[11px] text-slate-500">Contamination & Hub Coordinates</div>
        </div>
      </div>

      {/* Primary Feature Modules Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
          <span>Core Repository Modules</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Module 1: Document Reader */}
          <div 
            onClick={() => setActiveTab('reports')}
            className="group bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                <FileSearch className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                Document Library
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Read all investigative reports including Forensic Audits, Cyber Port Scans, Dehashed Credential leaks, Petruccio Summaries, and Federal Criminal Referrals in clean Markdown.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-semibold text-amber-400 space-x-1 group-hover:translate-x-1 transition-transform">
              <span>Read Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Module 2: Network Graph */}
          <div 
            onClick={() => setActiveTab('graph')}
            className="group bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-cyan-500/5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors">
                <Network className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                Interactive Network Graph
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Visualize entities, corporate directors, properties, addresses, and PPP loan connections. Search across all 17,488 nodes in the BigQuery graph index.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-semibold text-cyan-400 space-x-1 group-hover:translate-x-1 transition-transform">
              <span>Open Graph Visualizer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Module 3: Geo Tracker */}
          <div 
            onClick={() => setActiveTab('map')}
            className="group bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                Geo Tracker & Recon Map
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Pinpoint environmental hazard locations (HBNC soil plume), virtual registration hubs (Fountain Valley, Newport Beach), and whistleblower surveillance points.
              </p>
            </div>
            <div className="pt-4 flex items-center text-xs font-semibold text-emerald-400 space-x-1 group-hover:translate-x-1 transition-transform">
              <span>View Interactive Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>
      </div>

      {/* Featured Investigative Reports Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100">Featured Investigation Documents</h2>
          <button 
            onClick={() => setActiveTab('reports')} 
            className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1"
          >
            <span>View All ({REPORTS_DATA.length})</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredReports.map((report) => (
            <div 
              key={report.id}
              onClick={() => {
                setSelectedReportId(report.id);
                setActiveTab('reports');
              }}
              className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-xl p-4 cursor-pointer transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {report.category}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">{report.date}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-100 hover:text-amber-300 transition-colors line-clamp-1">
                {report.title}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {report.summary}
              </p>
              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>{report.author}</span>
                <span className="text-amber-400/80 font-sans font-semibold hover:underline">Read Document →</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
