import { CheckCircle2, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';
import type { GateDecision, Verdict } from '../lib/truthChainLogic';

export function VerdictLabel({ verdict }: { verdict: Verdict }) {
  switch (verdict) {
    case 'DOCUMENTED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>DOCUMENTED</span>
        </span>
      );
    case 'USER_VERIFIED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>USER VERIFIED</span>
        </span>
      );
    case 'CONTRADICTED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>CONTRADICTED</span>
        </span>
      );
    case 'NOT_YET_DOCUMENTED':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>NOT YET DOCUMENTED</span>
        </span>
      );
  }
}

export function GateDecisionLabel({ decision }: { decision: GateDecision }) {
  if (decision === 'PASS') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>PASS</span>
      </span>
    );
  }
  if (decision === 'FLAG') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>FLAG</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>BLOCK</span>
    </span>
  );
}
