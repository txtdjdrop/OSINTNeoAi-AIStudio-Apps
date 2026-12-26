import React, { useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ReportsView } from './components/ReportsView';
import { NetworkGraphView } from './components/NetworkGraphView';
import { GeoTrackerView } from './components/GeoTrackerView';
import { DataClearinghouseView } from './components/DataClearinghouseView';
import { AiAssistantView } from './components/AiAssistantView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [aiInitialContext, setAiInitialContext] = useState<string>('');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950 flex flex-col">
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Main Container View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            setActiveTab={setActiveTab}
            setSelectedReportId={setSelectedReportId}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            selectedReportId={selectedReportId}
            setSelectedReportId={setSelectedReportId}
            setActiveTab={setActiveTab}
            setAiInitialContext={setAiInitialContext}
          />
        )}

        {activeTab === 'graph' && (
          <NetworkGraphView
            setActiveTab={setActiveTab}
            setAiInitialContext={setAiInitialContext}
          />
        )}

        {activeTab === 'map' && (
          <GeoTrackerView
            setActiveTab={setActiveTab}
            setAiInitialContext={setAiInitialContext}
          />
        )}

        {activeTab === 'clearinghouse' && (
          <DataClearinghouseView
            setActiveTab={setActiveTab}
            setAiInitialContext={setAiInitialContext}
          />
        )}

        {activeTab === 'ai' && (
          <AiAssistantView
            initialContext={aiInitialContext}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 text-xs text-slate-500 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 font-mono">
            <span className="text-amber-400 font-bold">OsintNeoAi</span>
            <span>•</span>
            <span>Tonypost949 GitHub Evidence Repository Webapp</span>
          </div>
          <div className="text-slate-600 font-mono">
            Powered by Gemini 3.6 Flash AI & Express OSINT Engine
          </div>
        </div>
      </footer>
    </div>
  );
}
