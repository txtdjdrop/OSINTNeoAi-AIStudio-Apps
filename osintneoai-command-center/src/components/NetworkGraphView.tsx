import React, { useState, useEffect } from 'react';
import { 
  Network, 
  Search, 
  Filter, 
  Info, 
  User, 
  Building2, 
  MapPin, 
  DollarSign, 
  Building, 
  AlertCircle, 
  CheckCircle2, 
  X,
  ExternalLink,
  Bot
} from 'lucide-react';
import { NETWORK_NODES, NETWORK_EDGES, GraphNode, GraphEdge } from '../data/entities';
import { ActiveTab } from './Navbar';

interface NetworkGraphViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  setAiInitialContext: (context: string) => void;
}

export const NetworkGraphView: React.FC<NetworkGraphViewProps> = ({
  setActiveTab,
  setAiInitialContext
}) => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(NETWORK_NODES[0]);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [serverSearchResults, setServerSearchResults] = useState<any[]>([]);
  const [isSearchingServer, setIsSearchingServer] = useState<boolean>(false);

  // Filter local nodes
  const filteredNodes = NETWORK_NODES.filter(node => {
    const matchesType = filterType === 'ALL' || node.type === filterType;
    const matchesSearch = searchQuery.trim() === '' || 
      node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Handle server-side graph search if query is long
  useEffect(() => {
    if (searchQuery.trim().length >= 3) {
      setIsSearchingServer(true);
      fetch(`/api/graph/search?q=${encodeURIComponent(searchQuery)}&limit=10`)
        .then(res => res.json())
        .then(data => {
          if (data.nodes) {
            setServerSearchResults(data.nodes);
          }
        })
        .catch(err => console.error('Graph search error:', err))
        .finally(() => setIsSearchingServer(false));
    } else {
      setServerSearchResults([]);
    }
  }, [searchQuery]);

  const getNodeIcon = (type: GraphNode['type']) => {
    switch (type) {
      case 'PERSON': return <User className="w-4 h-4 text-cyan-400" />;
      case 'ORGANIZATION': return <Building2 className="w-4 h-4 text-amber-400" />;
      case 'LOCATION': return <MapPin className="w-4 h-4 text-rose-400" />;
      case 'ADDRESS': return <Building className="w-4 h-4 text-emerald-400" />;
      case 'FINANCIAL': return <DollarSign className="w-4 h-4 text-purple-400" />;
      default: return <Info className="w-4 h-4 text-slate-400" />;
    }
  };

  const getRiskBadge = (risk?: GraphNode['riskLevel']) => {
    switch (risk) {
      case 'CRITICAL': return <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded font-mono">CRITICAL</span>;
      case 'HIGH': return <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-mono">HIGH RISK</span>;
      case 'MEDIUM': return <span className="px-2 py-0.5 text-[10px] font-bold bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 rounded font-mono">MEDIUM</span>;
      default: return <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700 rounded font-mono">VERIFIED</span>;
    }
  };

  const connectedEdges = selectedNode ? NETWORK_EDGES.filter(e => e.source === selectedNode.id || e.target === selectedNode.id) : [];

  const handleAskAiAboutNode = () => {
    if (!selectedNode) return;
    setAiInitialContext(`Explain the background, risk connections, and repository findings for entity "${selectedNode.name}" (${selectedNode.type}):\nDescription: ${selectedNode.description || 'No description'}`);
    setActiveTab('ai');
  };

  return (
    <div className="py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center space-x-2">
            <Network className="w-6 h-6 text-amber-400" />
            <span>Entity Relationship Network Graph</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Visualizing relationships, corporate registration hubs, PPP loan transfers, and whistleblower nodes across 17,488 indexed graph nodes.
          </p>
        </div>

        {/* Global Dataset Stats */}
        <div className="flex items-center space-x-2 text-xs font-mono bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
          <span className="text-slate-400">BIGQUERY INDEX:</span>
          <span className="text-amber-400 font-bold">17,488 Nodes</span>
          <span className="text-slate-600">•</span>
          <span className="text-emerald-400 font-bold">18,712 Edges</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left / Center: Interactive Canvas Visualizer */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
            
            {/* Filter Pills */}
            <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {['ALL', 'PERSON', 'ORGANIZATION', 'LOCATION', 'ADDRESS', 'FINANCIAL'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    filterType === type
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search 17.4k nodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
              />
            </div>

          </div>

          {/* Interactive Graph Canvas / Box */}
          <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-6 min-h-[480px] flex flex-col justify-between overflow-hidden shadow-2xl">
            
            {/* Canvas Grid Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />

            {/* Top Graph HUD */}
            <div className="relative z-10 flex items-center justify-between text-xs font-mono text-slate-400 pb-2">
              <span className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>INTERACTIVE CLUSTER CANVAS</span>
              </span>
              <span>CLICK NODE TO INSPECT PROPERTIES</span>
            </div>

            {/* Nodes Visual Cloud */}
            <div className="relative z-10 my-8 flex flex-wrap items-center justify-center gap-4">
              {filteredNodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-xl border transition-all duration-200 shadow-md ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 scale-105 shadow-amber-500/20 ring-2 ring-amber-500/30'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {getNodeIcon(node.type)}
                    <span className="text-xs font-bold tracking-tight">{node.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Server Search Dropdown if typing */}
            {serverSearchResults.length > 0 && (
              <div className="relative z-20 bg-slate-900 border border-amber-500/40 rounded-xl p-3 space-y-2 shadow-2xl">
                <div className="text-xs font-bold text-amber-400 font-mono">
                  BigQuery Server Results ({serverSearchResults.length}):
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {serverSearchResults.map((res: any, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setSelectedNode({
                        id: res.id,
                        name: res.id,
                        type: res.label === 'ORGANIZATION' ? 'ORGANIZATION' : res.label === 'ADDRESS' ? 'ADDRESS' : 'PERSON',
                        description: JSON.stringify(res.properties || {}),
                        riskLevel: 'HIGH'
                      })}
                      className="p-2 rounded bg-slate-950 hover:bg-slate-800 cursor-pointer text-xs font-mono text-slate-300 flex items-center justify-between"
                    >
                      <span className="truncate">{res.id}</span>
                      <span className="text-[10px] text-amber-400 border border-amber-500/30 px-1 rounded">{res.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom HUD Legend */}
            <div className="relative z-10 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-500 pt-4 border-t border-slate-800/80 gap-2">
              <div className="flex items-center space-x-3">
                <span className="flex items-center space-x-1"><User className="w-3 h-3 text-cyan-400" /> <span>Person</span></span>
                <span className="flex items-center space-x-1"><Building2 className="w-3 h-3 text-amber-400" /> <span>Org</span></span>
                <span className="flex items-center space-x-1"><MapPin className="w-3 h-3 text-rose-400" /> <span>Location</span></span>
                <span className="flex items-center space-x-1"><Building className="w-3 h-3 text-emerald-400" /> <span>Hub Address</span></span>
              </div>
              <span>SUBGRAPH VIEW</span>
            </div>

          </div>

        </div>

        {/* Right Column: Node Property Inspector Panel */}
        <div className="space-y-4">
          {selectedNode ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl sticky top-20">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  {getNodeIcon(selectedNode.type)}
                  <span className="text-xs font-mono font-bold text-slate-400 uppercase">{selectedNode.type}</span>
                </div>
                {getRiskBadge(selectedNode.riskLevel)}
              </div>

              <div>
                <h3 className="text-lg font-bold text-white leading-snug">
                  {selectedNode.name}
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {selectedNode.description || 'No detailed description available.'}
                </p>
              </div>

              {/* Node Properties Key-Values */}
              {selectedNode.properties && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase font-mono">Entity Attributes</h4>
                  <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-1.5 text-xs font-mono">
                    {Object.entries(selectedNode.properties).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center">
                        <span className="text-slate-500 uppercase">{k}:</span>
                        <span className="text-amber-300 font-semibold truncate max-w-[180px]">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Connected Edges Relationships */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase font-mono">Graph Connections ({connectedEdges.length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {connectedEdges.map((edge, idx) => {
                    const isSource = edge.source === selectedNode.id;
                    const otherNodeId = isSource ? edge.target : edge.source;
                    const otherNode = NETWORK_NODES.find(n => n.id === otherNodeId);
                    return (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-400 font-mono text-[11px]">{edge.label}</span>
                          {edge.amount && <span className="text-emerald-400 font-mono text-[10px]">{edge.amount}</span>}
                        </div>
                        <div className="text-slate-300 font-medium truncate">
                          {isSource ? '→ ' : '← '} {otherNode ? otherNode.name : otherNodeId}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Analysis Action */}
              <button
                onClick={handleAskAiAboutNode}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-amber-500/10"
              >
                <Bot className="w-4 h-4" />
                <span>Ask Neo AI About This Entity</span>
              </button>

            </div>
          ) : (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-xs font-mono">
              Select any graph node from the visual cluster to inspect attributes.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
