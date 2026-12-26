import React from 'react';
import { 
  ShieldAlert, 
  LayoutDashboard, 
  FileText, 
  Network, 
  MapPin, 
  Database, 
  Bot, 
  Search,
  ExternalLink,
  Activity
} from 'lucide-react';

export type ActiveTab = 'dashboard' | 'reports' | 'graph' | 'map' | 'clearinghouse' | 'ai';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & Status */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-md shadow-amber-500/10">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-amber-300 via-amber-100 to-slate-200 bg-clip-text text-transparent">
                  OSINTNeoAi
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full uppercase tracking-wider">
                  Master Hub
                </span>
              </div>
              <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>CLEARED ACCESS</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">17.4K NODES</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'reports'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Reports</span>
            </button>

            <button
              onClick={() => setActiveTab('graph')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'graph'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Network className="w-4 h-4" />
              <span>Network Graph</span>
            </button>

            <button
              onClick={() => setActiveTab('map')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'map'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Geo Map</span>
            </button>

            <button
              onClick={() => setActiveTab('clearinghouse')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'clearinghouse'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Data Clearinghouse</span>
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'ai'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Bot className="w-4 h-4 text-amber-300 fill-amber-300/20" />
              <span>Neo AI</span>
            </button>
          </nav>

          {/* Quick Search & GitHub Repo Link */}
          <div className="flex items-center space-x-3">
            <div className="relative hidden lg:block w-48 xl:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search repository..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
              />
            </div>

            <a
              href="https://github.com/Tonypost949/OsintNeoAi"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white transition-colors"
            >
              <span>GitHub Repo</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>

        </div>

        {/* Mobile View Navigation bar */}
        <div className="md:hidden flex items-center justify-between py-2 border-t border-slate-800 overflow-x-auto space-x-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${activeTab === 'dashboard' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${activeTab === 'reports' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
          >
            Reports
          </button>
          <button
            onClick={() => setActiveTab('graph')}
            className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${activeTab === 'graph' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
          >
            Graph
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${activeTab === 'map' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
          >
            Geo Map
          </button>
          <button
            onClick={() => setActiveTab('clearinghouse')}
            className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${activeTab === 'clearinghouse' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
          >
            Data
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-2.5 py-1 rounded text-xs whitespace-nowrap ${activeTab === 'ai' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
          >
            Neo AI
          </button>
        </div>

      </div>
    </header>
  );
};
