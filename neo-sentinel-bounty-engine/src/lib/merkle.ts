import { bytesToHex, concatBytes, hexToBytes, sha256Bytes } from './crypto.ts';

const LEAF_PREFIX = new Uint8Array([0x00]);
const NODE_PREFIX = new Uint8Array([0x01]);

export function hashLeaf(data: Uint8Array): Uint8Array {
  return sha256Bytes(concatBytes(LEAF_PREFIX, data));
}

export function hashChildren(left: Uint8Array, right: Uint8Array): Uint8Array {
  return sha256Bytes(concatBytes(NODE_PREFIX, left, right));
}

function largestPowerOfTwoLt(n: number): number {
  if (n <= 1) {
    throw new Error('n must be >= 2');
  }
  let p = 1;
  while (p * 2 < n) {
    p *= 2;
  }
  return p;
}

export function merkleTreeHash(leaves: Uint8Array[]): Uint8Array {
  const n = leaves.length;
  if (n === 0) {
    return sha256Bytes(new Uint8Array(0));
  }
  if (n === 1) {
    return hashLeaf(leaves[0]);
  }
  const k = largestPowerOfTwoLt(n);
  return hashChildren(
    merkleTreeHash(leaves.slice(0, k)),
    merkleTreeHash(leaves.slice(k))
  );
}

export function generateInclusionProof(leaves: Uint8Array[], index: number): string[] {
  const n = leaves.length;
  if (index < 0 || index >= n) {
    throw new RangeError(`Leaf index ${index} out of range for ${n} leaves`);
  }

  function buildPath(m: number, subset: Uint8Array[]): Uint8Array[] {
    const size = subset.length;
    if (size === 1) {
      return [];
    }
    const k = largestPowerOfTwoLt(size);
    if (m < k) {
      return [...buildPath(m, subset.slice(0, k)), merkleTreeHash(subset.slice(k))];
    }
    return [...buildPath(m - k, subset.slice(k)), merkleTreeHash(subset.slice(0, k))];
  }

  return buildPath(index, leaves).map(bytesToHex);
}

export interface ProofVerificationStep {
  step: number;
  side: 'left' | 'right';
  siblingHex: string;
  combinedHashHex: string;
}

export interface ProofVerificationResult {
  valid: boolean;
  leafHashHex: string;
  computedRootHex: string;
  expectedRootHex: string;
  steps: ProofVerificationStep[];
  error?: string;
}

export function verifyInclusionProofDetailed(
  leafData: Uint8Array,
  index: number,
  treeSize: number,
  auditPathHex: string[],
  expectedRootHex: string
): ProofVerificationResult {
  const leafHash = hashLeaf(leafData);
  const leafHashHex = bytesToHex(leafHash);

  if (treeSize <= 0 || index < 0 || index >= treeSize) {
    return {
      valid: false,
      leafHashHex,
      computedRootHex: '',
      expectedRootHex,
      steps: [],
      error: `Index ${index} out of range for tree size ${treeSize}`,
    };
  }

  let path: Uint8Array[];
  try {
    path = auditPathHex.map(hexToBytes);
    hexToBytes(expectedRootHex);
  } catch {
    return {
      valid: false,
      leafHashHex,
      computedRootHex: '',
      expectedRootHex,
      steps: [],
      error: 'Malformed hex encoding in proof or root',
    };
  }

  const steps: ProofVerificationStep[] = [];

  function reconstruct(m: number, size: number, subPath: Uint8Array[]): Uint8Array {
    if (size === 1) {
      if (subPath.length > 0) {
        throw new Error('Unexpected trailing audit path nodes');
      }
      return leafHash;
    }
    if (subPath.length === 0) {
      throw new Error('Audit path truncated');
    }
    const k = largestPowerOfTwoLt(size);
    const sibling = subPath[subPath.length - 1];
    const rest = subPath.slice(0, -1);

    if (m < k) {
      const left = reconstruct(m, k, rest);
      const combined = hashChildren(left, sibling);
      steps.push({
        step: steps.length + 1,
        side: 'right',
        siblingHex: bytesToHex(sibling),
        combinedHashHex: bytesToHex(combined),
      });
      return combined;
    }
    const right = reconstruct(m - k, size - k, rest);
    const combined = hashChildren(sibling, right);
    steps.push({
      step: steps.length + 1,
      side: 'left',
      siblingHex: bytesToHex(sibling),
      combinedHashHex: bytesToHex(combined),
    });
    return combined;
  }

  try {
    const computed = reconstruct(index, treeSize, path);
    const computedRootHex = bytesToHex(computed);
    return {
      valid: computedRootHex.toLowerCase() === expectedRootHex.toLowerCase(),
      leafHashHex,
      computedRootHex,
      expectedRootHex,
      steps,
    };
  } catch (err) {
    return {
      valid: false,
      leafHashHex,
      computedRootHex: '',
      expectedRootHex,
      steps,
      error: err instanceof Error ? err.message : 'Proof reconstruction failed',
    };
  }
}

export function verifyInclusionProof(
  leafData: Uint8Array,
  index: number,
  treeSize: number,
  auditPathHex: string[],
  expectedRootHex: string
): boolean {
  return verifyInclusionProofDetailed(leafData, index, treeSize, auditPathHex, expectedRootHex).valid;
}
