import { utf8ToBytes } from './crypto.ts';
import type { GateDecision, GateStage } from './truthChainLogic.ts';

export type PolicyRuleType =
  | 'KEYWORD_BLACKLIST'
  | 'REGEX_PATTERN'
  | 'MAX_PAYLOAD_BYTES'
  | 'MIN_GROUNDING_REFS';

export type PolicyStageScope = GateStage | 'BOTH';

export interface GatePolicyRule {
  id: string;
  name: string;
  stage: PolicyStageScope;
  ruleType: PolicyRuleType;
  patternOrLimit: string;
  action: 'FLAG' | 'BLOCK';
  enabled: boolean;
  description: string;
  createdAt: string;
}

export interface PolicyEvaluationMatch {
  ruleId: string;
  ruleName: string;
  ruleType: PolicyRuleType;
  action: 'FLAG' | 'BLOCK';
  detail: string;
}

export interface PolicyEvaluationResult {
  decision: GateDecision;
  matchedRules: PolicyEvaluationMatch[];
  reason: string;
}

export const DEFAULT_GATE_POLICIES: GatePolicyRule[] = [
  {
    id: 'pol-origin-empty-guard',
    name: 'Max Origin Payload Limit (32 KB)',
    stage: 'ORIGIN',
    ruleType: 'MAX_PAYLOAD_BYTES',
    patternOrLimit: '32768',
    action: 'BLOCK',
    enabled: true,
    description: 'Blocks oversized input payloads exceeding 32,768 UTF-8 bytes before model triangulation.',
    createdAt: '2026-11-15T08:00:00.000Z',
  },
  {
    id: 'pol-origin-secret-keywords',
    name: 'Credential & Key Keyword Blacklist',
    stage: 'ORIGIN',
    ruleType: 'KEYWORD_BLACKLIST',
    patternOrLimit: 'BEGIN PRIVATE KEY, AWS_SECRET_ACCESS_KEY, password_dump',
    action: 'BLOCK',
    enabled: true,
    description: 'Prevents raw private keys or unredacted credential dumps from entering the Truth Chain ledger.',
    createdAt: '2026-11-15T08:00:00.000Z',
  },
  {
    id: 'pol-both-ssn-pattern',
    name: 'US SSN Pattern Redaction Flag',
    stage: 'BOTH',
    ruleType: 'REGEX_PATTERN',
    patternOrLimit: '\\b\\d{3}-\\d{2}-\\d{4}\\b',
    action: 'FLAG',
    enabled: true,
    description: 'Flags payloads containing unmasked 9-digit SSN patterns for analyst review.',
    createdAt: '2026-11-15T08:00:00.000Z',
  },
  {
    id: 'pol-mirror-grounding-min',
    name: 'Mirror Minimum Grounding Citations',
    stage: 'MIRROR',
    ruleType: 'MIN_GROUNDING_REFS',
    patternOrLimit: '1',
    action: 'FLAG',
    enabled: true,
    description: 'Flags audited output runs when any documented claim has fewer than 1 grounding citation.',
    createdAt: '2026-11-15T08:00:00.000Z',
  },
];

export function validatePolicyRuleInput(input: {
  name?: string;
  stage?: string;
  ruleType?: string;
  patternOrLimit?: string;
  action?: string;
}): string | null {
  if (!input.name || !input.name.trim()) {
    return 'Policy name is required.';
  }
  if (!['ORIGIN', 'MIRROR', 'BOTH'].includes((input.stage || '').toUpperCase())) {
    return 'Stage must be ORIGIN, MIRROR, or BOTH.';
  }
  if (
    !['KEYWORD_BLACKLIST', 'REGEX_PATTERN', 'MAX_PAYLOAD_BYTES', 'MIN_GROUNDING_REFS'].includes(
      (input.ruleType || '').toUpperCase()
    )
  ) {
    return 'Unsupported policy ruleType.';
  }
  if (!['FLAG', 'BLOCK'].includes((input.action || '').toUpperCase())) {
    return 'Action must be FLAG or BLOCK.';
  }
  const val = (input.patternOrLimit || '').trim();
  if (!val) {
    return 'Pattern or threshold value is required.';
  }
  const rt = (input.ruleType || '').toUpperCase();
  if (rt === 'MAX_PAYLOAD_BYTES' || rt === 'MIN_GROUNDING_REFS') {
    const n = Number(val);
    if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
      return `${rt} must be a non-negative integer.`;
    }
  }
  if (rt === 'REGEX_PATTERN') {
    try {
      new RegExp(val, 'i');
    } catch {
      return 'Invalid regular expression pattern.';
    }
  }
  return null;
}

export function evaluateGatePolicies(
  stage: GateStage,
  payload: string,
  policies: GatePolicyRule[],
  context?: { minGroundingCount?: number }
): PolicyEvaluationResult {
  const matchedRules: PolicyEvaluationMatch[] = [];
  const payloadBytes = utf8ToBytes(payload).length;
  const lowerPayload = payload.toLowerCase();

  for (const rule of policies) {
    if (!rule.enabled) continue;
    if (rule.stage !== 'BOTH' && rule.stage !== stage) continue;

    if (rule.ruleType === 'KEYWORD_BLACKLIST') {
      const keywords = rule.patternOrLimit
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      const hit = keywords.find((kw) => lowerPayload.includes(kw.toLowerCase()));
      if (hit) {
        matchedRules.push({
          ruleId: rule.id,
          ruleName: rule.name,
          ruleType: rule.ruleType,
          action: rule.action,
          detail: `Matched blacklisted keyword "${hit}"`,
        });
      }
    } else if (rule.ruleType === 'REGEX_PATTERN') {
      try {
        const re = new RegExp(rule.patternOrLimit, 'i');
        const m = payload.match(re);
        if (m) {
          matchedRules.push({
            ruleId: rule.id,
            ruleName: rule.name,
            ruleType: rule.ruleType,
            action: rule.action,
            detail: `Matched pattern /${rule.patternOrLimit}/i`,
          });
        }
      } catch {
        // Skip invalid regex safely
      }
    } else if (rule.ruleType === 'MAX_PAYLOAD_BYTES') {
      const limit = Number(rule.patternOrLimit);
      if (Number.isFinite(limit) && payloadBytes > limit) {
        matchedRules.push({
          ruleId: rule.id,
          ruleName: rule.name,
          ruleType: rule.ruleType,
          action: rule.action,
          detail: `Payload size ${payloadBytes} bytes exceeds ${limit} byte limit`,
        });
      }
    } else if (rule.ruleType === 'MIN_GROUNDING_REFS' && stage === 'MIRROR') {
      const minRefs = Number(rule.patternOrLimit);
      const observed = context?.minGroundingCount ?? 0;
      if (Number.isFinite(minRefs) && observed < minRefs) {
        matchedRules.push({
          ruleId: rule.id,
          ruleName: rule.name,
          ruleType: rule.ruleType,
          action: rule.action,
          detail: `Minimum grounding count ${observed} is below required threshold ${minRefs}`,
        });
      }
    }
  }

  if (matchedRules.length === 0) {
    return {
      decision: 'PASS',
      matchedRules: [],
      reason: `${stage} gate passed (${payloadBytes} bytes, ${policies.filter((p) => p.enabled && (p.stage === 'BOTH' || p.stage === stage)).length} active rules checked).`,
    };
  }

  const hasBlock = matchedRules.some((m) => m.action === 'BLOCK');
  const decision: GateDecision = hasBlock ? 'BLOCK' : 'FLAG';
  const summary = matchedRules.map((m) => `[${m.action}] ${m.ruleName}: ${m.detail}`).join('; ');

  return {
    decision,
    matchedRules,
    reason: summary,
  };
}
