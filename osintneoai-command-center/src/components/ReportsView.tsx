import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  FileText, 
  Search, 
  Filter, 
  Share2, 
  Copy, 
  Check, 
  Bot, 
  ArrowLeft, 
  Tag, 
  Calendar, 
  User, 
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { REPORTS_DATA, ReportDocument } from '../data/reports';
import { ActiveTab } from './Navbar';

interface ReportsViewProps {
  selectedReportId: string | null;
  setSelectedReportId: (id: string | null) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setAiInitialContext: (context: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  selectedReportId,
  setSelectedReportId,
  setActiveTab,
  setAiInitialContext
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const categories = [
    { id: 'ALL', label: 'All Documents' },
    { id: 'AUDIT', label: 'Municipal Audits' },
    { id: 'CYBER_SECURITY', label: 'Cyber & Port Scans' },
    { id: 'RICO_ENTERPRISE', label: 'RICO & Shell Networks' },
    { id: 'LEGAL_REFERRAL', label: 'Legal & Criminal Referrals' },
    { id: 'CIVIL_RIGHTS', label: 'Civil Rights & Advocacy' },
    { id: 'EVIDENCE_MATRIX', label: 'Evidence Matrices' }
  ];

  const filteredReports = REPORTS_DATA.filter((report) => {
    const matchesCategory = activeCategory === 'ALL' || report.category === activeCategory;
    const matchesSearch = 
      searchQuery.trim() === '' ||
      report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const activeReport = REPORTS_DATA.find(r => r.id === selectedReportId) || null;

  const handleCopyContent = () => {
    if (!activeReport) return;
    navigator.clipboard.writeText(activeReport.markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAskAiAboutReport = () => {
    if (!activeReport) return;
    setAiInitialContext(`Summarize key findings and implications from report "${activeReport.title}":\n\n${activeReport.summary}`);
    setActiveTab('ai');
  };

  return (
    <div className="py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center space-x-2">
            <FileText className="w-6 h-6 text-amber-400" />
            <span>Investigative Report Library</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Official forensic audit documents, cyber breach scans, civil rights guides, and federal referrals from <span className="text-slate-200 font-mono">Tonypost949 / OsintNeoAi</span>.
          </p>
        </div>

        {activeReport && (
          <button
            onClick={() => setSelectedReportId(null)}
            className="self-start sm:self-auto flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Document List</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      {!activeReport ? (
        <div className="space-y-6">
          
          {/* Category Pills & Search */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    activeCategory === cat.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search reports by keyword or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          {/* Report Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                onClick={() => setSelectedReportId(report.id)}
                className="group bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                      {report.category}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{report.date}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                    {report.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {report.summary}
                  </p>
                </div>

                <div className="pt-4 space-y-3 border-t border-slate-800/80 mt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {report.tags.map((tag, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-slate-800/80 text-[10px] font-mono text-slate-400">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-amber-400 pt-1 group-hover:translate-x-1 transition-transform">
                    <span>Read Full Document</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      ) : (
        /* Report Reader View */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Document Content */}
          <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 shadow-xl">
            
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 text-xs">
              <div className="flex items-center space-x-3 text-slate-400 font-mono">
                <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 uppercase">
                  {activeReport.category}
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{activeReport.date}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <User className="w-3.5 h-3.5" />
                  <span>{activeReport.author}</span>
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleAskAiAboutReport}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all shadow-sm"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Analyze with Neo AI</span>
                </button>

                <button
                  onClick={handleCopyContent}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
              </div>
            </div>

            {/* Markdown Document Content */}
            <div className="prose prose-invert prose-amber max-w-none text-slate-200 text-sm leading-relaxed space-y-4">
              <ReactMarkdown
                components={{
                  h1: ({ node, ...props }) => <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-300 border-b border-slate-800 pb-2 mt-4 mb-4" {...props} />,
                  h2: ({ node, ...props }) => <h2 className="text-xl font-bold text-white mt-6 mb-3 flex items-center space-x-2" {...props} />,
                  h3: ({ node, ...props }) => <h3 className="text-base font-semibold text-amber-200/90 mt-4 mb-2" {...props} />,
                  p: ({ node, ...props }) => <p className="text-slate-300 leading-relaxed my-2" {...props} />,
                  ul: ({ node, ...props }) => <ul className="list-disc list-inside space-y-1.5 text-slate-300 my-3" {...props} />,
                  ol: ({ node, ...props }) => <ol className="list-decimal list-inside space-y-1.5 text-slate-300 my-3" {...props} />,
                  blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-amber-500/80 pl-4 italic text-slate-400 bg-slate-950/50 py-2 rounded-r" {...props} />,
                  table: ({ node, ...props }) => (
                    <div className="overflow-x-auto my-4 border border-slate-800 rounded-xl">
                      <table className="w-full text-left text-xs border-collapse" {...props} />
                    </div>
                  ),
                  th: ({ node, ...props }) => <th className="bg-slate-950 text-amber-300 font-bold p-3 border-b border-slate-800" {...props} />,
                  td: ({ node, ...props }) => <td className="p-3 border-b border-slate-800/60 text-slate-300 font-mono" {...props} />,
                  code: ({ node, ...props }) => <code className="bg-slate-950 text-amber-300 px-1.5 py-0.5 rounded text-xs font-mono border border-slate-800" {...props} />
                }}
              >
                {activeReport.markdownContent}
              </ReactMarkdown>
            </div>

          </div>

          {/* Sidebar Document Info & Quick Navigation */}
          <div className="space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 sticky top-20">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                Document Details
              </h3>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-500">File Path:</span>
                  <div className="font-mono text-slate-200 font-semibold truncate bg-slate-950 p-1.5 rounded mt-0.5 border border-slate-800">
                    {activeReport.filePath}
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">Document Tags:</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {activeReport.tags.map((t, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-mono border border-amber-500/20">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                <button
                  onClick={handleAskAiAboutReport}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-amber-500/10"
                >
                  <Bot className="w-4 h-4" />
                  <span>Ask Neo AI Questions</span>
                </button>
              </div>

              {/* Other Documents Quick List */}
              <div className="pt-4 border-t border-slate-800 space-y-2">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase font-mono">Other Reports</h4>
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {REPORTS_DATA.filter(r => r.id !== activeReport.id).slice(0, 5).map(r => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedReportId(r.id)}
                      className="w-full text-left p-2 rounded-lg bg-slate-950/60 hover:bg-slate-800 border border-slate-800/60 text-xs text-slate-300 hover:text-white transition-colors truncate"
                    >
                      {r.title}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
};
