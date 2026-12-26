import React, { useState } from 'react';
import { 
  MapPin, 
  AlertTriangle, 
  Building, 
  ShieldAlert, 
  Search, 
  Filter, 
  ExternalLink,
  Bot,
  Info,
  CheckCircle2
} from 'lucide-react';
import { MAP_LOCATIONS, MapLocation } from '../data/geoData';
import { ActiveTab } from './Navbar';

interface GeoTrackerViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  setAiInitialContext: (context: string) => void;
}

export const GeoTrackerView: React.FC<GeoTrackerViewProps> = ({
  setActiveTab,
  setAiInitialContext
}) => {
  const [selectedLocation, setSelectedLocation] = useState<MapLocation>(MAP_LOCATIONS[0]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const filteredLocations = MAP_LOCATIONS.filter(loc => {
    return activeCategory === 'ALL' || loc.category === activeCategory;
  });

  const getCategoryBadge = (cat: MapLocation['category']) => {
    switch (cat) {
      case 'HAZARD_SITE': return <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded">TOXIC HAZARD</span>;
      case 'REGISTRATION_HUB': return <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded">SHELL DROP</span>;
      case 'SURVEILLANCE': return <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded">SANCTUARY</span>;
      case 'PPP_TARGET': return <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded font-mono">PPP TARGET</span>;
      default: return <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700 rounded">MUNICIPAL</span>;
    }
  };

  const handleAskAiAboutLocation = () => {
    setAiInitialContext(`Analyze GIS environmental hazard and registration hub data for location "${selectedLocation.name}" at ${selectedLocation.address}:\n${selectedLocation.description}`);
    setActiveTab('ai');
  };

  return (
    <div className="py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center space-x-2">
            <MapPin className="w-6 h-6 text-rose-400" />
            <span>Geo-Spatial Map Tracker & GIS Recon</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Pinpoint soil contamination zones (HBNC Hexavalent Chromium), high-density corporate registration hubs, and whistleblower logging points.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['ALL', 'HAZARD_SITE', 'REGISTRATION_HUB', 'PPP_TARGET', 'SURVEILLANCE', 'MUNICIPAL'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Map Projection Canvas */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-6 min-h-[480px] flex flex-col justify-between overflow-hidden shadow-2xl">
            
            {/* Map Grid / Dark Contour Effect */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

            {/* Map Header HUD */}
            <div className="relative z-10 flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800/80">
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span className="text-rose-400 font-bold">GIS SURVEILLANCE & RECON HUD</span>
              </span>
              <span>ORANGE COUNTY & BORDER REGION</span>
            </div>

            {/* Simulated Map Markers Grid */}
            <div className="relative z-10 my-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredLocations.map((loc) => {
                const isSelected = selectedLocation.id === loc.id;
                return (
                  <div
                    key={loc.id}
                    onClick={() => setSelectedLocation(loc)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 shadow-md ${
                      isSelected
                        ? 'bg-rose-500/10 border-rose-400 text-white ring-2 ring-rose-500/30'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <MapPin className={`w-4 h-4 ${isSelected ? 'text-rose-400 animate-bounce' : 'text-slate-400'}`} />
                        <span className="text-xs font-mono font-bold text-slate-400">
                          {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                        </span>
                      </div>
                      {getCategoryBadge(loc.category)}
                    </div>

                    <h4 className="text-sm font-bold text-white line-clamp-1">{loc.name}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{loc.address}</p>

                    <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Risk Score:</span>
                      <span className={`font-bold ${loc.riskScore >= 90 ? 'text-rose-400' : 'text-amber-400'}`}>
                        {loc.riskScore}/100
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom HUD Bar */}
            <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-500 pt-4 border-t border-slate-800/80">
              <span>LAT: 33.6595° N, LON: -117.9988° W</span>
              <span>GEOSPATIAL COORDINATES VERIFIED</span>
            </div>

          </div>

        </div>

        {/* Right Column: GIS Location Details Card */}
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl sticky top-20">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-rose-400" />
                <span className="text-xs font-mono font-bold text-slate-400">GIS MARKER DETAILS</span>
              </div>
              {getCategoryBadge(selectedLocation.category)}
            </div>

            <div>
              <h3 className="text-base font-bold text-white leading-snug">
                {selectedLocation.name}
              </h3>
              <p className="text-xs font-mono text-amber-400 mt-1">
                {selectedLocation.address}
              </p>
              <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                {selectedLocation.description}
              </p>
            </div>

            {/* Extended Attributes */}
            {selectedLocation.details && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase font-mono">Site Attributes</h4>
                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-2 text-xs font-mono">
                  {Object.entries(selectedLocation.details).map(([k, v]) => (
                    <div key={k} className="flex justify-between items-center">
                      <span className="text-slate-500 uppercase">{k.replace(/_/g, ' ')}:</span>
                      <span className="text-amber-300 font-semibold">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ask AI Action */}
            <button
              onClick={handleAskAiAboutLocation}
              className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-amber-500/10"
            >
              <Bot className="w-4 h-4" />
              <span>Ask Neo AI About This Location</span>
            </button>

          </div>
        </div>

      </div>

    </div>
  );
};
