import { useState, type FormEvent } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import type {
  GatePolicyRule,
  PolicyEvaluationResult,
  PolicyRuleType,
  PolicyStageScope,
} from '../lib/gatePolicyLogic';
import { GateDecisionLabel } from './VerdictLabel';

interface GatePoliciesViewProps {
  policies: GatePolicyRule[];
  onRefreshState: () => Promise<void>;
}

const RULE_TYPE_LABELS: Record<PolicyRuleType, string> = {
  KEYWORD_BLACKLIST: 'Keyword Blacklist (comma-separated)',
  REGEX_PATTERN: 'Regex Pattern (ECMAScript / Python)',
  MAX_PAYLOAD_BYTES: 'Max Payload Size (UTF-8 Bytes)',
  MIN_GROUNDING_REFS: 'Min Grounding Citations (Mirror Stage)',
};

export function GatePoliciesView({ policies, onRefreshState }: GatePoliciesViewProps) {
  const [name, setName] = useState('');
  const [stage, setStage] = useState<PolicyStageScope>('ORIGIN');
  const [ruleType, setRuleType] = useState<PolicyRuleType>('KEYWORD_BLACKLIST');
  const [patternOrLimit, setPatternOrLimit] = useState('');
  const [action, setAction] = useState<'FLAG' | 'BLOCK'>('BLOCK');
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [testStage, setTestStage] = useState<'ORIGIN' | 'MIRROR'>('ORIGIN');
  const [testPayload, setTestPayload] = useState('');
  const [testMinRefs, setTestMinRefs] = useState('1');
  const [testResult, setTestResult] = useState<PolicyEvaluationResult | null>(null);

  async function handleCreatePolicy(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/truth-chain/policies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          stage,
          ruleType,
          patternOrLimit,
          action,
          description,
          enabled: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Failed to add policy rule.');
        return;
      }
      setName('');
      setPatternOrLimit('');
      setDescription('');
      await onRefreshState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error creating policy.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTogglePolicy(rule: GatePolicyRule) {
    try {
      await fetch(`/api/truth-chain/policies/${rule.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !rule.enabled }),
      });
      await onRefreshState();
    } catch {
      // handled cleanly on next refresh
    }
  }

  async function handleDeletePolicy(ruleId: string) {
    try {
      await fetch(`/api/truth-chain/policies/${ruleId}`, {
        method: 'DELETE',
      });
      await onRefreshState();
    } catch {
      // ignore
    }
  }

  async function handleDryRunTest(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/truth-chain/policies/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage: testStage,
          payload: testPayload,
          minGroundingCount: Number(testMinRefs) || 0,
        }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-8">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900">
            03. User-Defined Origin & Mirror Gate Policies
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Configure persistent deterministic rules evaluated at Origin (incoming queries) and Mirror (audited claims). BLOCK halts persistence and logs an HMAC gate event; FLAG records a warning.
          </p>
        </div>

        <form onSubmit={handleCreatePolicy} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pol-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Rule Name
              </label>
              <input
                id="pol-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Classified Marker Blacklist"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="pol-stage" className="block text-xs font-semibold text-slate-700 mb-1">
                Gate Stage
              </label>
              <select
                id="pol-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as PolicyStageScope)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="ORIGIN">ORIGIN (Input Gate)</option>
                <option value="MIRROR">MIRROR (Output Gate)</option>
                <option value="BOTH">BOTH (Origin & Mirror)</option>
              </select>
            </div>

            <div>
              <label htmlFor="pol-action" className="block text-xs font-semibold text-slate-700 mb-1">
                Gate Decision on Match
              </label>
              <select
                id="pol-action"
                value={action}
                onChange={(e) => setAction(e.target.value as 'FLAG' | 'BLOCK')}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="BLOCK">BLOCK (Reject & Seal Event)</option>
                <option value="FLAG">FLAG (Warn & Continue)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pol-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Rule Criterion Type
              </label>
              <select
                id="pol-type"
                value={ruleType}
                onChange={(e) => setRuleType(e.target.value as PolicyRuleType)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {Object.entries(RULE_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pol-pattern" className="block text-xs font-semibold text-slate-700 mb-1">
                {ruleType === 'MAX_PAYLOAD_BYTES'
                  ? 'Maximum Byte Count'
                  : ruleType === 'MIN_GROUNDING_REFS'
                  ? 'Minimum Citation Count'
                  : ruleType === 'REGEX_PATTERN'
                  ? 'Regular Expression'
                  : 'Blacklisted Keywords (comma-separated)'}
              </label>
              <input
                id="pol-pattern"
                type="text"
                required
                value={patternOrLimit}
                onChange={(e) => setPatternOrLimit(e.target.value)}
                placeholder={
                  ruleType === 'MAX_PAYLOAD_BYTES'
                    ? '16384'
                    : ruleType === 'MIN_GROUNDING_REFS'
                    ? '1'
                    : ruleType === 'REGEX_PATTERN'
                    ? '\\b(?:sk|pk)_[a-zA-Z0-9]{16,}\\b'
                    : 'CLASSIFIED_LEAK, DO_NOT_DISTRIBUTE'
                }
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-3">
              <label htmlFor="pol-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                Policy Rationale (Optional)
              </label>
              <input
                id="pol-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain why this pattern or threshold triggers a gate event..."
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Saving...' : 'Add Policy Rule'}</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">
              {errorMsg}
            </div>
          )}
        </form>
      </section>

      {/* Active Policy Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Configured Gate Rules ({policies.length})
          </h2>
          <span className="text-xs text-slate-500">Persisted in server ledger</span>
        </div>

        <div className="divide-y divide-slate-200" data-testid="gate-policies-list">
          {policies.map((rule) => (
            <div
              key={rule.id}
              className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70"
            >
              <div className="space-y-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{rule.stage}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{rule.ruleType}</span>
                  <span aria-hidden="true">·</span>
                  <GateDecisionLabel decision={rule.action} />
                </div>
                <div className="text-sm font-semibold text-slate-900">{rule.name}</div>
                <div className="text-xs font-mono text-slate-700 break-all">
                  Rule value: {rule.patternOrLimit}
                </div>
                {rule.description && (
                  <p className="text-xs text-slate-600">{rule.description}</p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  role="switch"
                  aria-checked={rule.enabled}
                  aria-label={`Toggle policy ${rule.name}`}
                  onClick={() => handleTogglePolicy(rule)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    rule.enabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {rule.enabled ? 'Enabled' : 'Disabled'}
                </button>

                <button
                  type="button"
                  aria-label={`Delete policy ${rule.name}`}
                  onClick={() => handleDeletePolicy(rule.id)}
                  className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dry-Run Policy Simulator */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Gate Policy Dry-Run Tester</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Verify how active Origin or Mirror rules evaluate a sample payload before appending to the Truth Chain.
          </p>
        </div>

        <form onSubmit={handleDryRunTest} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor="test-stage" className="block text-xs font-semibold text-slate-700 mb-1">
                Simulate Stage
              </label>
              <select
                id="test-stage"
                value={testStage}
                onChange={(e) => setTestStage(e.target.value as 'ORIGIN' | 'MIRROR')}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="ORIGIN">ORIGIN Gate</option>
                <option value="MIRROR">MIRROR Gate</option>
              </select>
            </div>
            {testStage === 'MIRROR' && (
              <div>
                <label htmlFor="test-refs-count" className="block text-xs font-semibold text-slate-700 mb-1">
                  Simulated Grounding Refs Count
                </label>
                <input
                  id="test-refs-count"
                  type="number"
                  min={0}
                  value={testMinRefs}
                  onChange={(e) => setTestMinRefs(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="test-payload" className="block text-xs font-semibold text-slate-700 mb-1">
              Test Payload
            </label>
            <textarea
              id="test-payload"
              rows={2}
              value={testPayload}
              onChange={(e) => setTestPayload(e.target.value)}
              placeholder="Paste sample text, SSN pattern, or keyword to test..."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Test Against Policies</span>
          </button>
        </form>

        {testResult && (
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800">Simulated Decision:</span>
              <GateDecisionLabel decision={testResult.decision} />
            </div>
            <p className="text-slate-700">{testResult.reason}</p>
          </div>
        )}
      </section>
    </div>
  );
}
