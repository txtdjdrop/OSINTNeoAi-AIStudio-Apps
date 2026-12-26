import { GoogleGenAI } from '@google/genai';
import type { Verdict } from '../src/lib/truthChainLogic.ts';

export interface VerifierAssessment {
  model: string;
  verdict: Verdict;
  note: string;
  groundingRefs: string[];
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured in environment secrets. Set GEMINI_API_KEY or use Manual Triangulation mode.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGroundingUrls(response: any): string[] {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const urls: string[] = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    if (typeof uri === 'string' && uri.startsWith('http')) {
      urls.push(uri);
    }
  }
  return Array.from(new Set(urls));
}

function parseVerifierJson(rawText: string | undefined): {
  verdict: Verdict;
  note: string;
  citedUrls: string[];
} {
  const text = (rawText || '').trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text;
  const braceStart = candidate.indexOf('{');
  const braceEnd = candidate.lastIndexOf('}');
  const jsonSlice =
    braceStart !== -1 && braceEnd > braceStart
      ? candidate.slice(braceStart, braceEnd + 1)
      : candidate;

  try {
    const parsed = JSON.parse(jsonSlice) as {
      verdict?: string;
      note?: string;
      citations?: string[];
    };
    const v = (parsed.verdict || '').trim().toUpperCase();
    const verdict: Verdict =
      v === 'DOCUMENTED' || v === 'CONTRADICTED' ? v : 'NOT_YET_DOCUMENTED';
    const note =
      typeof parsed.note === 'string' && parsed.note.trim()
        ? parsed.note.trim()
        : 'Verification completed.';
    const citedUrls = Array.isArray(parsed.citations)
      ? parsed.citations.filter((u): u is string => typeof u === 'string' && u.startsWith('http'))
      : [];
    return { verdict, note, citedUrls };
  } catch {
    const upper = text.toUpperCase();
    const verdict: Verdict = upper.includes('CONTRADICTED')
      ? 'CONTRADICTED'
      : upper.includes('DOCUMENTED') && !upper.includes('NOT_YET_DOCUMENTED')
      ? 'DOCUMENTED'
      : 'NOT_YET_DOCUMENTED';
    return {
      verdict,
      note: text.slice(0, 260) || 'Verifier returned unstructured response.',
      citedUrls: [],
    };
  }
}

async function runSingleVerifier(
  model: string,
  roleInstruction: string,
  claimText: string
): Promise<VerifierAssessment> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model,
    contents: `Assess the following single atomic OSINT/factual claim using Google Search grounding.\n\nClaim: "${claimText}"\n\nReturn ONLY a JSON object with keys:\n- "verdict": strictly one of "DOCUMENTED", "CONTRADICTED", or "NOT_YET_DOCUMENTED"\n- "note": concise 1-2 sentence evidentiary justification\n- "citations": array of authoritative URLs found via search`,
    config: {
      systemInstruction: roleInstruction,
      tools: [{ googleSearch: {} }],
    },
  });

  const parsed = parseVerifierJson(response.text);
  const groundingUrls = extractGroundingUrls(response);
  const mergedRefs = Array.from(new Set([...groundingUrls, ...parsed.citedUrls]));

  return {
    model,
    verdict: parsed.verdict,
    note: parsed.note,
    groundingRefs: mergedRefs,
  };
}

export async function runPrimaryVerifier(claimText: string): Promise<VerifierAssessment> {
  return runSingleVerifier(
    'gemini-4-hydrogen',
    'You are Verifier A (Primary OSINT Corroborator) for OsintNeoAi Truth Chain. Verify claims strictly against verifiable public sources via Google Search. Never guess: if reliable public sources do not clearly confirm or refute the claim, return NOT_YET_DOCUMENTED.',
    claimText
  );
}

export async function runSecondaryVerifier(claimText: string): Promise<VerifierAssessment> {
  return runSingleVerifier(
    'gemini-3.1-flash-lite',
    'You are Verifier B (Independent Secondary AI Auditor) for OsintNeoAi Truth Chain. Independently cross-examine the atomic claim using Google Search grounding. Grade DOCUMENTED only with primary or authoritative corroboration, CONTRADICTED if disproven, or NOT_YET_DOCUMENTED when evidence is insufficient or ambiguous.',
    claimText
  );
}

export async function triangulateClaimWithDualAI(claimText: string): Promise<{
  verifierA: VerifierAssessment;
  verifierB: VerifierAssessment;
  mergedRefs: string[];
}> {
  const [verifierA, verifierB] = await Promise.all([
    runPrimaryVerifier(claimText),
    runSecondaryVerifier(claimText),
  ]);
  const mergedRefs = Array.from(
    new Set([...verifierA.groundingRefs, ...verifierB.groundingRefs])
  );
  return { verifierA, verifierB, mergedRefs };
}
