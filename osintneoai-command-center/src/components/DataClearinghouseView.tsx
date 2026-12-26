import React, { useState } from 'react';
import { 
  Database, 
  Search, 
  Download, 
  Table as TableIcon, 
  Filter, 
  Check, 
  Copy, 
  Bot,
  FileSpreadsheet
} from 'lucide-react';
import { CLEARINGHOUSE_DATASETS, DatasetItem } from '../data/datasets';
import { ActiveTab } from './Navbar';

interface DataClearinghouseViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  setAiInitialContext: (context: string) => void;
}

export const DataClearinghouseView: React.FC<DataClearinghouseViewProps> = ({
  setActiveTab,
  setAiInitialContext
}) => {
  const [selectedDataset, setSelectedDataset] = useState<DatasetItem>(CLEARINGHOUSE_DATASETS[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const filteredData = selectedDataset.sampleData.filter(row => {
    if (!searchQuery.trim()) return true;
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(selectedDataset.sampleData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAskAiAboutDataset = () => {
    setAiInitialContext(`Analyze dataset "${selectedDataset.title}":\nDescription: ${selectedDataset.description}\nSample Data: ${JSON.stringify(selectedDataset.sampleData.slice(0, 3))}`);
    setActiveTab('ai');
  };

  return (
    <div className="py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center space-x-2">
            <Database className="w-6 h-6 text-amber-400" />
            <span>Master Evidence Data Clearinghouse</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Searchable spreadsheets and audit matrices ingested from BigQuery pipelines and local forensic scans.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleAskAiAboutDataset}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-amber-500/10"
          >
            <Bot className="w-4 h-4" />
            <span>Analyze Dataset with Neo AI</span>
          </button>
        </div>
      </div>

      {/* Dataset Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CLEARINGHOUSE_DATASETS.map((dataset) => {
          const isSelected = selectedDataset.id === dataset.id;
          return (
            <div
              key={dataset.id}
              onClick={() => setSelectedDataset(dataset)}
              className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 shadow-md ${
                isSelected
                  ? 'bg-amber-500/10 border-amber-400 text-white ring-2 ring-amber-500/30'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <FileSpreadsheet className={`w-5 h-5 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`} />
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                  {dataset.rowCount} Records
                </span>
              </div>
              <h3 className="text-xs font-bold text-white line-clamp-1">{dataset.title}</h3>
              <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{dataset.description}</p>
            </div>
          );
        })}
      </div>

      {/* Search & Export Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder={`Search ${selectedDataset.title}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        <button
          onClick={handleCopyJson}
          className="flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied Data JSON' : 'Copy JSON'}</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-amber-300 font-bold border-b border-slate-800 font-mono">
                {selectedDataset.columns.map((col, idx) => (
                  <th key={idx} className="p-3.5 whitespace-nowrap">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              {filteredData.length > 0 ? (
                filteredData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                    {selectedDataset.columns.map((col, cIdx) => (
                      <td key={cIdx} className="p-3.5 max-w-xs truncate">
                        {row[col] !== undefined ? String(row[col]) : '—'}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={selectedDataset.columns.length} className="p-8 text-center text-slate-500">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
