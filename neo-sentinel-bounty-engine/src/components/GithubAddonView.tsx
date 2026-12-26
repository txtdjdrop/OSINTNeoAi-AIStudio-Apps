import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { PYTHON_ADDON_FILES } from '../lib/pythonAddonFiles';

export function GithubAddonView() {
  const [selectedPath, setSelectedPath] = useState(PYTHON_ADDON_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const activeFile =
    PYTHON_ADDON_FILES.find((f) => f.path === selectedPath) || PYTHON_ADDON_FILES[0];

  function handleCopy() {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleDownload() {
    const blob = new Blob([activeFile.content], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.title;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <h1 className="text-lg font-semibold text-slate-900">
          05. Tonypost949/OsintNeoAi — Drop-In Python Add-On Bundle
        </h1>
        <p className="text-sm text-slate-600 max-w-4xl">
          Stdlib-only Python modules (<span className="font-mono">addons/truth_chain/</span>) designed to mount directly into <span className="font-mono">workspace_api.py</span> and <span className="font-mono">tools/openosint_mcp_server.py</span>, including RFC 6962 Merkle sealing, user-defined Origin/Mirror gate policies, and secondary AI bounty reassessment.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs text-slate-700">
          <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
            <div className="font-semibold text-slate-900 mb-1">1. Mount FastAPI Router</div>
            <code className="block font-mono text-slate-700 whitespace-pre-wrap">
              {'from addons.truth_chain.router import router as tc_router\napp.include_router(tc_router)'}
            </code>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
            <div className="font-semibold text-slate-900 mb-1">2. Register MCP Tools</div>
            <code className="block font-mono text-slate-700 whitespace-pre-wrap">
              from addons.truth_chain.mcp_tools import *
            </code>
          </div>
          <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
            <div className="font-semibold text-slate-900 mb-1">3. Run Python Unit Tests</div>
            <code className="block font-mono text-slate-700 whitespace-pre-wrap">
              python -m unittest addons/truth_chain/test_truth_chain.py
            </code>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-4">
        <aside className="border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-3 space-y-1">
          {PYTHON_ADDON_FILES.map((file) => (
            <button
              key={file.path}
              type="button"
              onClick={() => setSelectedPath(file.path)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-xs transition-colors ${
                file.path === activeFile.path
                  ? 'bg-slate-900 text-white font-medium'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              <div className="font-mono">{file.title}</div>
              <div
                className={`mt-0.5 text-[11px] truncate ${
                  file.path === activeFile.path ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {file.path}
              </div>
            </button>
          ))}
        </aside>

        <div className="lg:col-span-3 min-w-0 flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono font-semibold text-slate-900">
                {activeFile.path}
              </div>
              <div className="text-xs text-slate-500">{activeFile.summary}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copied ? 'Copied' : 'Copy File'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download {activeFile.title}</span>
              </button>
            </div>
          </div>

          <pre className="p-5 text-xs font-mono text-slate-100 bg-slate-950 overflow-x-auto max-h-[540px] leading-relaxed">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
