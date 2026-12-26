export interface PythonAddonFile {
  path: string;
  title: string;
  summary: string;
  content: string;
}

export const PYTHON_ADDON_FILES: PythonAddonFile[] = [
  {
    path: 'addons/truth_chain/__init__.py',
    title: '__init__.py',
    summary: 'Package exports for OsintNeoAi Truth Chain v1 add-on.',
    content: `from .engine import (
    VERDICT_CONTRADICTED,
    VERDICT_DOCUMENTED,
    VERDICT_NOT_YET_DOCUMENTED,
    VERDICT_USER_VERIFIED,
    TruthChainEngine,
    split_atomic_claims,
)
from .merkle import (
    generate_inclusion_proof,
    merkle_tree_hash,
    verify_inclusion_proof,
)
from .policies import GatePolicyRule, evaluate_gate_policies

__all__ = [
    "TruthChainEngine",
    "GatePolicyRule",
    "evaluate_gate_policies",
    "split_atomic_claims",
    "merkle_tree_hash",
    "generate_inclusion_proof",
    "verify_inclusion_proof",
    "VERDICT_DOCUMENTED",
    "VERDICT_CONTRADICTED",
    "VERDICT_NOT_YET_DOCUMENTED",
    "VERDICT_USER_VERIFIED",
]
`,
  },
  {
    path: 'addons/truth_chain/merkle.py',
    title: 'merkle.py',
    summary: 'RFC 6962 domain-separated Merkle tree and O(log n) inclusion proofs.',
    content: `"""RFC 6962 Merkle Tree implementation with O(log n) inclusion proofs."""

from __future__ import annotations

import hashlib
from typing import List


def _sha256(data: bytes) -> bytes:
    return hashlib.sha256(data).digest()


def hash_leaf(data: bytes) -> bytes:
    return _sha256(b"\\x00" + data)


def hash_children(left: bytes, right: bytes) -> bytes:
    return _sha256(b"\\x01" + left + right)


def _largest_power_of_two_lt(n: int) -> int:
    if n <= 1:
        raise ValueError("n must be >= 2")
    return 1 << ((n - 1).bit_length() - 1)


def merkle_tree_hash(leaves: List[bytes]) -> bytes:
    """Compute RFC 6962 Merkle Tree Hash (MTH) over raw leaf byte payloads."""
    n = len(leaves)
    if n == 0:
        return _sha256(b"")
    if n == 1:
        return hash_leaf(leaves[0])
    k = _largest_power_of_two_lt(n)
    return hash_children(merkle_tree_hash(leaves[:k]), merkle_tree_hash(leaves[k:]))


def generate_inclusion_proof(leaves: List[bytes], index: int) -> List[str]:
    """Return RFC 6962 audit path (hex strings) for leaf at index."""
    n = len(leaves)
    if index < 0 or index >= n:
        raise IndexError(f"Leaf index {index} out of range for {n} leaves")

    def _path(m: int, subset: List[bytes]) -> List[bytes]:
        size = len(subset)
        if size == 1:
            return []
        k = _largest_power_of_two_lt(size)
        if m < k:
            return _path(m, subset[:k]) + [merkle_tree_hash(subset[k:])]
        return _path(m - k, subset[k:]) + [merkle_tree_hash(subset[:k])]

    return [node.hex() for node in _path(index, leaves)]


def verify_inclusion_proof(
    leaf_data: bytes,
    index: int,
    tree_size: int,
    audit_path_hex: List[str],
    expected_root_hex: str,
) -> bool:
    """Verify an RFC 6962 Merkle inclusion proof in O(log n) hashes."""
    if tree_size <= 0 or index < 0 or index >= tree_size:
        return False
    try:
        path = [bytes.fromhex(h) for h in audit_path_hex]
        expected_root = bytes.fromhex(expected_root_hex)
    except ValueError:
        return False

    leaf_hash = hash_leaf(leaf_data)

    def _reconstruct(m: int, size: int, sub_path: List[bytes]) -> bytes:
        if size == 1:
            if sub_path:
                raise ValueError("Unexpected trailing audit path nodes")
            return leaf_hash
        if not sub_path:
            raise ValueError("Audit path truncated")
        k = _largest_power_of_two_lt(size)
        sibling = sub_path[-1]
        rest = sub_path[:-1]
        if m < k:
            left = _reconstruct(m, k, rest)
            return hash_children(left, sibling)
        right = _reconstruct(m - k, size - k, rest)
        return hash_children(sibling, right)

    try:
        computed_root = _reconstruct(index, tree_size, path)
    except ValueError:
        return False
    return computed_root == expected_root
`,
  },
  {
    path: 'addons/truth_chain/policies.py',
    title: 'policies.py',
    summary: 'User-defined Origin and Mirror gate policy rules (keywords, regex, size, min citations).',
    content: `"""Configurable Origin & Mirror Gate policy engine."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any, Dict, List, Optional


@dataclass
class GatePolicyRule:
    id: str
    name: str
    stage: str            # ORIGIN | MIRROR | BOTH
    rule_type: str        # KEYWORD_BLACKLIST | REGEX_PATTERN | MAX_PAYLOAD_BYTES | MIN_GROUNDING_REFS
    pattern_or_limit: str
    action: str           # FLAG | BLOCK
    enabled: bool = True
    description: str = ""


def evaluate_gate_policies(
    stage: str,
    payload: str,
    policies: List[GatePolicyRule],
    min_grounding_count: Optional[int] = None,
) -> Dict[str, Any]:
    stage_u = stage.upper()
    payload_bytes = len(payload.encode("utf-8"))
    lower_payload = payload.lower()
    matches: List[Dict[str, str]] = []

    for rule in policies:
        if not rule.enabled:
            continue
        if rule.stage.upper() not in ("BOTH", stage_u):
            continue

        rt = rule.rule_type.upper()
        if rt == "KEYWORD_BLACKLIST":
            keywords = [k.strip() for k in rule.pattern_or_limit.split(",") if k.strip()]
            hit = next((kw for kw in keywords if kw.lower() in lower_payload), None)
            if hit:
                matches.append({
                    "rule_id": rule.id,
                    "rule_name": rule.name,
                    "action": rule.action.upper(),
                    "detail": f'Matched blacklisted keyword "{hit}"',
                })
        elif rt == "REGEX_PATTERN":
            try:
                if re.search(rule.pattern_or_limit, payload, flags=re.IGNORECASE):
                    matches.append({
                        "rule_id": rule.id,
                        "rule_name": rule.name,
                        "action": rule.action.upper(),
                        "detail": f"Matched pattern /{rule.pattern_or_limit}/i",
                    })
            except re.error:
                continue
        elif rt == "MAX_PAYLOAD_BYTES":
            try:
                limit = int(rule.pattern_or_limit)
            except ValueError:
                continue
            if payload_bytes > limit:
                matches.append({
                    "rule_id": rule.id,
                    "rule_name": rule.name,
                    "action": rule.action.upper(),
                    "detail": f"Payload size {payload_bytes} bytes exceeds {limit} byte limit",
                })
        elif rt == "MIN_GROUNDING_REFS" and stage_u == "MIRROR":
            try:
                min_refs = int(rule.pattern_or_limit)
            except ValueError:
                continue
            observed = 0 if min_grounding_count is None else min_grounding_count
            if observed < min_refs:
                matches.append({
                    "rule_id": rule.id,
                    "rule_name": rule.name,
                    "action": rule.action.upper(),
                    "detail": f"Grounding count {observed} below required {min_refs}",
                })

    if not matches:
        return {
            "decision": "PASS",
            "matched_rules": [],
            "reason": f"{stage_u} gate passed ({payload_bytes} bytes checked).",
        }

    decision = "BLOCK" if any(m["action"] == "BLOCK" for m in matches) else "FLAG"
    reason = "; ".join(f"[{m['action']}] {m['rule_name']}: {m['detail']}" for m in matches)
    return {"decision": decision, "matched_rules": matches, "reason": reason}
`,
  },
  {
    path: 'addons/truth_chain/engine.py',
    title: 'engine.py',
    summary: 'Core Truth Chain v1 SQLite ledger, gate policy persistence, secondary AI reassessment, and self-check.',
    content: `"""OsintNeoAi Truth Chain v1 core engine (stdlib-only + optional Gemini secondary verifier)."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

from .merkle import generate_inclusion_proof, merkle_tree_hash, verify_inclusion_proof
from .policies import GatePolicyRule, evaluate_gate_policies

VERDICT_DOCUMENTED = "DOCUMENTED"
VERDICT_CONTRADICTED = "CONTRADICTED"
VERDICT_NOT_YET_DOCUMENTED = "NOT_YET_DOCUMENTED"
VERDICT_USER_VERIFIED = "USER_VERIFIED"

VALID_VERDICTS = {
    VERDICT_DOCUMENTED,
    VERDICT_CONTRADICTED,
    VERDICT_NOT_YET_DOCUMENTED,
    VERDICT_USER_VERIFIED,
}

DEFAULT_BATCH_SIZE = 256
GENESIS_HASH = "0" * 64


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _canonical_json(payload: Any) -> str:
    return json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def split_atomic_claims(text: str) -> List[str]:
    cleaned = text.strip()
    if not cleaned:
        return []
    raw_lines = [line.strip(" \\t-*•") for line in cleaned.splitlines() if line.strip()]
    claims: List[str] = []
    for line in raw_lines:
        line = re.sub(r"^\\d+[\\.\\)]\\s+", "", line)
        sentences = re.split(r"(?<=[.!?])\\s+(?=[A-Z0-9\\\"'])", line)
        for s in sentences:
            s = s.strip()
            if not s:
                continue
            for part in re.split(r";\\s+", s):
                part = part.strip()
                if part:
                    claims.append(part)
    return claims


def triangulate_verdict(
    verifier_a: Optional[str],
    verifier_b: Optional[str],
    grounding_refs: Optional[List[str]] = None,
) -> Tuple[str, str]:
    refs = grounding_refs or []
    a = (verifier_a or "").strip().upper()
    b = (verifier_b or "").strip().upper()

    if a == VERDICT_DOCUMENTED and b == VERDICT_DOCUMENTED and len(refs) > 0:
        return VERDICT_DOCUMENTED, "Both verifiers agree DOCUMENTED with grounding."
    if a == VERDICT_CONTRADICTED and b == VERDICT_CONTRADICTED:
        return VERDICT_CONTRADICTED, "Both verifiers agree CONTRADICTED."
    if a == VERDICT_DOCUMENTED and b == VERDICT_DOCUMENTED and len(refs) == 0:
        return (
            VERDICT_NOT_YET_DOCUMENTED,
            "Both verifiers marked DOCUMENTED, but zero grounding citations supplied; parked in bounty queue.",
        )
    return (
        VERDICT_NOT_YET_DOCUMENTED,
        f"Verifier mismatch or unsettled ({a or 'NONE'} vs {b or 'NONE'}); parked in bounty queue.",
    )


class TruthChainEngine:
    def __init__(
        self,
        db_path: Optional[str] = None,
        hmac_secret: Optional[str] = None,
        batch_size: int = DEFAULT_BATCH_SIZE,
    ) -> None:
        self.db_path = db_path or os.environ.get(
            "TRUTH_CHAIN_DB",
            str(Path(__file__).resolve().parent / "truth_chain.db"),
        )
        self.hmac_secret = hmac_secret or os.environ.get(
            "TRUTH_CHAIN_HMAC_SECRET",
            "dev-local-only-set-TRUTH_CHAIN_HMAC_SECRET",
        )
        self.batch_size = max(1, int(batch_size))
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _sign(self, message_hex: str) -> str:
        return hmac.new(
            self.hmac_secret.encode("utf-8"),
            message_hex.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def _init_db(self) -> None:
        Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS truth_blocks (
                    block_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    merkle_root TEXT NOT NULL,
                    prev_block_hash TEXT NOT NULL,
                    block_hash TEXT NOT NULL,
                    hmac_sig TEXT NOT NULL,
                    entry_count INTEGER NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS truth_entries (
                    seq_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    entry_id TEXT NOT NULL UNIQUE,
                    run_id TEXT NOT NULL,
                    claim_index INTEGER NOT NULL,
                    claim_text TEXT NOT NULL,
                    verifier_a_verdict TEXT,
                    verifier_b_verdict TEXT,
                    grounding_refs_json TEXT NOT NULL,
                    verdict TEXT NOT NULL,
                    bounty_reason TEXT,
                    user_note TEXT,
                    prev_hash TEXT NOT NULL,
                    entry_hash TEXT NOT NULL,
                    hmac_sig TEXT NOT NULL,
                    block_id INTEGER,
                    leaf_index INTEGER,
                    created_at TEXT NOT NULL,
                    settled_at TEXT,
                    FOREIGN KEY (block_id) REFERENCES truth_blocks(block_id)
                );
                CREATE TABLE IF NOT EXISTS gate_events (
                    seq_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_id TEXT NOT NULL UNIQUE,
                    gate_stage TEXT NOT NULL,
                    decision TEXT NOT NULL,
                    run_id TEXT NOT NULL,
                    payload_hash TEXT NOT NULL,
                    reason TEXT NOT NULL,
                    prev_hash TEXT NOT NULL,
                    event_hash TEXT NOT NULL,
                    hmac_sig TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS gate_policies (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    stage TEXT NOT NULL,
                    rule_type TEXT NOT NULL,
                    pattern_or_limit TEXT NOT NULL,
                    action TEXT NOT NULL,
                    enabled INTEGER NOT NULL DEFAULT 1,
                    description TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL
                );
                """
            )

    def list_policies(self) -> List[GatePolicyRule]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM gate_policies ORDER BY created_at ASC").fetchall()
        return [
            GatePolicyRule(
                id=r["id"],
                name=r["name"],
                stage=r["stage"],
                rule_type=r["rule_type"],
                pattern_or_limit=r["pattern_or_limit"],
                action=r["action"],
                enabled=bool(r["enabled"]),
                description=r["description"],
            )
            for r in rows
        ]

    def upsert_policy(self, rule: GatePolicyRule) -> GatePolicyRule:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO gate_policies (id, name, stage, rule_type, pattern_or_limit, action, enabled, description, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    stage = excluded.stage,
                    rule_type = excluded.rule_type,
                    pattern_or_limit = excluded.pattern_or_limit,
                    action = excluded.action,
                    enabled = excluded.enabled,
                    description = excluded.description
                """,
                (
                    rule.id,
                    rule.name,
                    rule.stage.upper(),
                    rule.rule_type.upper(),
                    rule.pattern_or_limit,
                    rule.action.upper(),
                    1 if rule.enabled else 0,
                    rule.description,
                    _utc_now(),
                ),
            )
        return rule

    def delete_policy(self, rule_id: str) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM gate_policies WHERE id = ?", (rule_id,))

    def _last_entry_hash(self, conn: sqlite3.Connection) -> str:
        row = conn.execute("SELECT entry_hash FROM truth_entries ORDER BY seq_id DESC LIMIT 1").fetchone()
        return row["entry_hash"] if row else GENESIS_HASH

    def _last_gate_hash(self, conn: sqlite3.Connection) -> str:
        row = conn.execute("SELECT event_hash FROM gate_events ORDER BY seq_id DESC LIMIT 1").fetchone()
        return row["event_hash"] if row else GENESIS_HASH

    def _last_block_hash(self, conn: sqlite3.Connection) -> str:
        row = conn.execute("SELECT block_hash FROM truth_blocks ORDER BY block_id DESC LIMIT 1").fetchone()
        return row["block_hash"] if row else GENESIS_HASH

    def record_gate_event(
        self, gate_stage: str, decision: str, run_id: str, payload: str, reason: str
    ) -> Dict[str, Any]:
        stage = gate_stage.upper()
        dec = decision.upper()
        event_id = str(uuid.uuid4())
        created_at = _utc_now()
        payload_hash = _sha256_hex(payload)

        with self._connect() as conn:
            prev_hash = self._last_gate_hash(conn)
            body = {
                "event_id": event_id,
                "gate_stage": stage,
                "decision": dec,
                "run_id": run_id,
                "payload_hash": payload_hash,
                "reason": reason,
                "prev_hash": prev_hash,
                "created_at": created_at,
            }
            event_hash = _sha256_hex(_canonical_json(body))
            hmac_sig = self._sign(event_hash)
            conn.execute(
                """
                INSERT INTO gate_events (
                    event_id, gate_stage, decision, run_id, payload_hash,
                    reason, prev_hash, event_hash, hmac_sig, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (event_id, stage, dec, run_id, payload_hash, reason, prev_hash, event_hash, hmac_sig, created_at),
            )
        return {**body, "event_hash": event_hash, "hmac_sig": hmac_sig}

    def origin_check(self, prompt_or_input: str, run_id: Optional[str] = None) -> Dict[str, Any]:
        rid = run_id or str(uuid.uuid4())
        if not prompt_or_input.strip():
            return self.record_gate_event("ORIGIN", "BLOCK", rid, prompt_or_input, "Empty input payload.")
        eval_res = evaluate_gate_policies("ORIGIN", prompt_or_input, self.list_policies())
        return self.record_gate_event("ORIGIN", eval_res["decision"], rid, prompt_or_input, eval_res["reason"])

    def submit_claim(
        self,
        claim_text: str,
        verifier_a: Optional[str] = None,
        verifier_b: Optional[str] = None,
        grounding_refs: Optional[List[str]] = None,
        run_id: Optional[str] = None,
        claim_index: int = 0,
        auto_seal: bool = True,
    ) -> Dict[str, Any]:
        rid = run_id or str(uuid.uuid4())
        refs = grounding_refs or []
        verdict, reason = triangulate_verdict(verifier_a, verifier_b, refs)
        entry_id = str(uuid.uuid4())
        created_at = _utc_now()
        settled_at = created_at if verdict != VERDICT_NOT_YET_DOCUMENTED else None

        with self._connect() as conn:
            prev_hash = self._last_entry_hash(conn)
            canonical_leaf = {
                "entry_id": entry_id,
                "run_id": rid,
                "claim_index": claim_index,
                "claim_text": claim_text,
                "verifier_a_verdict": verifier_a,
                "verifier_b_verdict": verifier_b,
                "grounding_refs": refs,
                "initial_verdict": verdict,
                "prev_hash": prev_hash,
                "created_at": created_at,
            }
            entry_hash = _sha256_hex(_canonical_json(canonical_leaf))
            hmac_sig = self._sign(entry_hash)
            conn.execute(
                """
                INSERT INTO truth_entries (
                    entry_id, run_id, claim_index, claim_text,
                    verifier_a_verdict, verifier_b_verdict, grounding_refs_json,
                    verdict, bounty_reason, prev_hash, entry_hash, hmac_sig,
                    created_at, settled_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    entry_id, rid, claim_index, claim_text, verifier_a, verifier_b,
                    _canonical_json(refs), verdict, reason, prev_hash, entry_hash,
                    hmac_sig, created_at, settled_at,
                ),
            )
            unsealed_count = conn.execute("SELECT COUNT(*) AS c FROM truth_entries WHERE block_id IS NULL").fetchone()["c"]

        sealed_block = self.seal_block() if (auto_seal and unsealed_count >= self.batch_size) else None
        return {
            "entry_id": entry_id,
            "run_id": rid,
            "claim_index": claim_index,
            "claim_text": claim_text,
            "verdict": verdict,
            "reason": reason,
            "entry_hash": entry_hash,
            "prev_hash": prev_hash,
            "hmac_sig": hmac_sig,
            "sealed_block": sealed_block,
        }

    def evaluate_text_output(
        self,
        output_text: str,
        verifier_fn: Optional[Callable[[str], Tuple[str, str, List[str]]]] = None,
        run_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        rid = run_id or str(uuid.uuid4())
        claims = split_atomic_claims(output_text)
        if not claims:
            gate = self.record_gate_event("MIRROR", "FLAG", rid, output_text, "No atomic claims extracted.")
            return {"run_id": rid, "gate": gate, "claims": []}

        results = []
        min_refs = None
        for idx, claim in enumerate(claims):
            va, vb, refs = verifier_fn(claim) if verifier_fn else (VERDICT_NOT_YET_DOCUMENTED, VERDICT_NOT_YET_DOCUMENTED, [])
            min_refs = len(refs) if min_refs is None else min(min_refs, len(refs))
            results.append(self.submit_claim(claim, va, vb, refs, run_id=rid, claim_index=idx))

        policy_res = evaluate_gate_policies("MIRROR", output_text, self.list_policies(), min_grounding_count=min_refs or 0)
        contradicted = sum(1 for r in results if r["verdict"] == VERDICT_CONTRADICTED)
        bounties = sum(1 for r in results if r["verdict"] == VERDICT_NOT_YET_DOCUMENTED)

        decision = policy_res["decision"]
        if contradicted > 0:
            decision = "BLOCK"
        elif bounties > 0 and decision == "PASS":
            decision = "FLAG"

        gate = self.record_gate_event(
            "MIRROR",
            decision,
            rid,
            output_text,
            f"{policy_res['reason']} Claims: {contradicted} contradicted, {bounties} bounties.",
        )
        return {"run_id": rid, "gate": gate, "claims": results}

    def reassess_bounty_with_secondary_verifier(
        self,
        entry_id: str,
        secondary_verifier_fn: Callable[[str], Tuple[str, List[str]]],
    ) -> Dict[str, Any]:
        """Run independent secondary AI model on an open NOT_YET_DOCUMENTED claim and re-triangulate."""
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM truth_entries WHERE entry_id = ?", (entry_id,)).fetchone()
            if not row:
                raise KeyError(f"Entry not found: {entry_id}")

        vb, new_refs = secondary_verifier_fn(row["claim_text"])
        existing_refs = json.loads(row["grounding_refs_json"])
        merged_refs = list(dict.fromkeys(existing_refs + new_refs))
        new_verdict, reason = triangulate_verdict(row["verifier_a_verdict"], vb, merged_refs)
        settled_at = _utc_now() if new_verdict != VERDICT_NOT_YET_DOCUMENTED else None

        with self._connect() as conn:
            conn.execute(
                """
                UPDATE truth_entries
                SET verifier_b_verdict = ?, grounding_refs_json = ?, verdict = ?, bounty_reason = ?, settled_at = ?
                WHERE entry_id = ?
                """,
                (vb, _canonical_json(merged_refs), new_verdict, reason, settled_at, entry_id),
            )
        return {"entry_id": entry_id, "verifier_b": vb, "verdict": new_verdict, "grounding_refs": merged_refs, "reason": reason}

    def list_bounties(self, limit: int = 100) -> List[Dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM truth_entries WHERE verdict = ? ORDER BY seq_id ASC LIMIT ?",
                (VERDICT_NOT_YET_DOCUMENTED, limit),
            ).fetchall()
        return [dict(r) for r in rows]

    def user_verify_entry(
        self,
        entry_id: str,
        new_verdict: str = VERDICT_USER_VERIFIED,
        note: str = "",
        grounding_refs: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        verdict = new_verdict.upper()
        if verdict not in VALID_VERDICTS:
            raise ValueError(f"Invalid verdict: {verdict}")
        settled_at = _utc_now()
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM truth_entries WHERE entry_id = ?", (entry_id,)).fetchone()
            if not row:
                raise KeyError(f"Entry not found: {entry_id}")
            merged_refs = list(dict.fromkeys(json.loads(row["grounding_refs_json"]) + (grounding_refs or [])))
            conn.execute(
                "UPDATE truth_entries SET verdict = ?, user_note = ?, grounding_refs_json = ?, settled_at = ? WHERE entry_id = ?",
                (verdict, note, _canonical_json(merged_refs), settled_at, entry_id),
            )
        return {"entry_id": entry_id, "verdict": verdict, "user_note": note, "grounding_refs": merged_refs, "settled_at": settled_at}

    def seal_block(self, max_entries: Optional[int] = None) -> Optional[Dict[str, Any]]:
        limit = max_entries or self.batch_size
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT seq_id, entry_id, entry_hash FROM truth_entries WHERE block_id IS NULL ORDER BY seq_id ASC LIMIT ?",
                (limit,),
            ).fetchall()
            if not rows:
                return None
            leaves = [r["entry_hash"].encode("utf-8") for r in rows]
            merkle_root = merkle_tree_hash(leaves).hex()
            prev_block_hash = self._last_block_hash(conn)
            created_at = _utc_now()
            block_payload = {
                "merkle_root": merkle_root,
                "prev_block_hash": prev_block_hash,
                "entry_count": len(rows),
                "first_entry_id": rows[0]["entry_id"],
                "last_entry_id": rows[-1]["entry_id"],
                "created_at": created_at,
            }
            block_hash = _sha256_hex(_canonical_json(block_payload))
            hmac_sig = self._sign(block_hash)
            cur = conn.execute(
                "INSERT INTO truth_blocks (merkle_root, prev_block_hash, block_hash, hmac_sig, entry_count, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (merkle_root, prev_block_hash, block_hash, hmac_sig, len(rows), created_at),
            )
            block_id = cur.lastrowid
            for idx, r in enumerate(rows):
                conn.execute("UPDATE truth_entries SET block_id = ?, leaf_index = ? WHERE seq_id = ?", (block_id, idx, r["seq_id"]))
        return {"block_id": block_id, "merkle_root": merkle_root, "prev_block_hash": prev_block_hash, "block_hash": block_hash, "hmac_sig": hmac_sig, "entry_count": len(rows), "created_at": created_at}

    def get_inclusion_proof(self, block_id: int, entry_id: str) -> Dict[str, Any]:
        with self._connect() as conn:
            block = conn.execute("SELECT * FROM truth_blocks WHERE block_id = ?", (block_id,)).fetchone()
            if not block:
                raise KeyError(f"Block {block_id} not found")
            rows = conn.execute("SELECT entry_id, entry_hash, leaf_index FROM truth_entries WHERE block_id = ? ORDER BY leaf_index ASC", (block_id,)).fetchall()
        target = next((r for r in rows if r["entry_id"] == entry_id), None)
        if not target:
            raise KeyError(f"Entry {entry_id} not in block {block_id}")
        leaves = [r["entry_hash"].encode("utf-8") for r in rows]
        idx = target["leaf_index"]
        return {
            "block_id": block_id,
            "entry_id": entry_id,
            "entry_hash": target["entry_hash"],
            "leaf_index": idx,
            "tree_size": len(leaves),
            "merkle_root": block["merkle_root"],
            "audit_path": generate_inclusion_proof(leaves, idx),
        }

    def verify_entry_proof(self, proof_obj: Dict[str, Any]) -> bool:
        return verify_inclusion_proof(
            proof_obj["entry_hash"].encode("utf-8"),
            proof_obj["leaf_index"],
            proof_obj["tree_size"],
            proof_obj["audit_path"],
            proof_obj["merkle_root"],
        )

    def build_github_anchor_manifest(self, block_id: int) -> Dict[str, Any]:
        with self._connect() as conn:
            block = conn.execute("SELECT * FROM truth_blocks WHERE block_id = ?", (block_id,)).fetchone()
            if not block:
                raise KeyError(f"Block {block_id} not found")
        return {
            "schema": "osintneoai.truth_chain.anchor.v1",
            "repository": "Tonypost949/OsintNeoAi",
            "block_id": block["block_id"],
            "merkle_root": block["merkle_root"],
            "prev_block_hash": block["prev_block_hash"],
            "block_hash": block["block_hash"],
            "hmac_sig": block["hmac_sig"],
            "entry_count": block["entry_count"],
            "created_at": block["created_at"],
        }

    def export_training_jsonl(self, include_unsettled: bool = True) -> str:
        with self._connect() as conn:
            if include_unsettled:
                rows = conn.execute("SELECT * FROM truth_entries ORDER BY seq_id ASC").fetchall()
            else:
                rows = conn.execute("SELECT * FROM truth_entries WHERE verdict != ? ORDER BY seq_id ASC", (VERDICT_NOT_YET_DOCUMENTED,)).fetchall()
        return "\\n".join(
            json.dumps({
                "entry_id": r["entry_id"],
                "claim_text": r["claim_text"],
                "verdict": r["verdict"],
                "grounding_refs": json.loads(r["grounding_refs_json"]),
                "verifier_a_verdict": r["verifier_a_verdict"],
                "verifier_b_verdict": r["verifier_b_verdict"],
                "user_note": r["user_note"],
                "expected_behavior": "WITHHOLD_AND_CITE_UNCERTAINTY" if r["verdict"] == VERDICT_NOT_YET_DOCUMENTED else r["verdict"],
            }, ensure_ascii=False)
            for r in rows
        )

    def run_self_check(self) -> Dict[str, Any]:
        checks: Dict[str, Dict[str, Any]] = {}
        with self._connect() as conn:
            entries = conn.execute("SELECT * FROM truth_entries ORDER BY seq_id ASC").fetchall()
            blocks = conn.execute("SELECT * FROM truth_blocks ORDER BY block_id ASC").fetchall()
            gates = conn.execute("SELECT * FROM gate_events ORDER BY seq_id ASC").fetchall()

        expected_prev = GENESIS_HASH
        entry_failures = []
        for e in entries:
            if e["prev_hash"] != expected_prev:
                entry_failures.append(f"prev_hash mismatch at entry {e['entry_id']}")
            if not hmac.compare_digest(self._sign(e["entry_hash"]), e["hmac_sig"]):
                entry_failures.append(f"HMAC invalid at entry {e['entry_id']}")
            expected_prev = e["entry_hash"]
        checks["entry_chain_integrity"] = {"ok": len(entry_failures) == 0, "count": len(entries), "failures": entry_failures}

        expected_gate_prev = GENESIS_HASH
        gate_failures = []
        for g in gates:
            if g["prev_hash"] != expected_gate_prev:
                gate_failures.append(f"prev_hash mismatch at gate {g['event_id']}")
            if not hmac.compare_digest(self._sign(g["event_hash"]), g["hmac_sig"]):
                gate_failures.append(f"HMAC invalid at gate {g['event_id']}")
            expected_gate_prev = g["event_hash"]
        checks["gate_chain_integrity"] = {"ok": len(gate_failures) == 0, "count": len(gates), "failures": gate_failures}

        expected_block_prev = GENESIS_HASH
        block_failures = []
        with self._connect() as conn:
            for b in blocks:
                if b["prev_block_hash"] != expected_block_prev:
                    block_failures.append(f"prev_block_hash mismatch at block {b['block_id']}")
                if not hmac.compare_digest(self._sign(b["block_hash"]), b["hmac_sig"]):
                    block_failures.append(f"HMAC invalid at block {b['block_id']}")
                b_rows = conn.execute("SELECT entry_hash FROM truth_entries WHERE block_id = ? ORDER BY leaf_index ASC", (b["block_id"],)).fetchall()
                leaves = [r["entry_hash"].encode("utf-8") for r in b_rows]
                if merkle_tree_hash(leaves).hex() != b["merkle_root"]:
                    block_failures.append(f"Merkle root mismatch at block {b['block_id']}")
                expected_block_prev = b["block_hash"]
        checks["merkle_blocks_integrity"] = {"ok": len(block_failures) == 0, "count": len(blocks), "failures": block_failures}

        return {"checked_at": _utc_now(), "status": "PASS" if all(c["ok"] for c in checks.values()) else "REQUIRES_ATTENTION", "checks": checks}
`,
  },
  {
    path: 'addons/truth_chain/router.py',
    title: 'router.py',
    summary: 'FastAPI APIRouter for workspace_api.py including gate policies and bounty reassessment.',
    content: `"""FastAPI router for OsintNeoAi Truth Chain v1."""

from __future__ import annotations

import uuid
from typing import List, Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, Field

from .engine import TruthChainEngine
from .policies import GatePolicyRule

router = APIRouter(prefix="/truth-chain", tags=["truth-chain"])
_engine = TruthChainEngine()


class EvaluateRequest(BaseModel):
    text: str
    run_id: Optional[str] = None


class ClaimSubmitRequest(BaseModel):
    claim_text: str
    verifier_a: Optional[str] = None
    verifier_b: Optional[str] = None
    grounding_refs: List[str] = Field(default_factory=list)
    run_id: Optional[str] = None


class UserVerifyRequest(BaseModel):
    verdict: str = "USER_VERIFIED"
    note: str = ""
    grounding_refs: List[str] = Field(default_factory=list)


class PolicyCreateRequest(BaseModel):
    name: str
    stage: str = "ORIGIN"
    rule_type: str = "KEYWORD_BLACKLIST"
    pattern_or_limit: str
    action: str = "FLAG"
    enabled: bool = True
    description: str = ""


@router.get("/verdict")
def get_self_check_verdict():
    return _engine.run_self_check()


@router.get("/policies")
def list_policies():
    return {"policies": [vars(p) for p in _engine.list_policies()]}


@router.post("/policies")
def create_policy(req: PolicyCreateRequest):
    rule = GatePolicyRule(
        id=f"pol-{uuid.uuid4().hex[:8]}",
        name=req.name,
        stage=req.stage.upper(),
        rule_type=req.rule_type.upper(),
        pattern_or_limit=req.pattern_or_limit,
        action=req.action.upper(),
        enabled=req.enabled,
        description=req.description,
    )
    return vars(_engine.upsert_policy(rule))


@router.delete("/policies/{rule_id}")
def delete_policy(rule_id: str):
    _engine.delete_policy(rule_id)
    return {"deleted": rule_id}


@router.post("/evaluate")
def evaluate_text(req: EvaluateRequest):
    origin = _engine.origin_check(req.text, run_id=req.run_id)
    if origin["decision"] == "BLOCK":
        raise HTTPException(status_code=400, detail=origin)
    return {"origin": origin, "audit": _engine.evaluate_text_output(req.text, run_id=origin["run_id"])}


@router.post("/claims")
def submit_claim(req: ClaimSubmitRequest):
    return _engine.submit_claim(
        claim_text=req.claim_text,
        verifier_a=req.verifier_a,
        verifier_b=req.verifier_b,
        grounding_refs=req.grounding_refs,
        run_id=req.run_id,
    )


@router.get("/bounties")
def list_bounties(limit: int = 100):
    return {"bounties": _engine.list_bounties(limit=limit)}


@router.post("/entries/{entry_id}/verify")
def user_verify(entry_id: str, req: UserVerifyRequest):
    try:
        return _engine.user_verify_entry(entry_id, req.verdict, req.note, req.grounding_refs)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/blocks/seal")
def seal_block():
    sealed = _engine.seal_block()
    return sealed if sealed else {"status": "NO_UNSEALED_ENTRIES"}


@router.get("/blocks/{block_id}/proof/{entry_id}")
def get_proof(block_id: int, entry_id: str):
    try:
        return _engine.get_inclusion_proof(block_id, entry_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/blocks/{block_id}/anchor")
def get_github_anchor(block_id: int):
    try:
        return _engine.build_github_anchor_manifest(block_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/export/training.jsonl", response_class=PlainTextResponse)
def export_training_jsonl(include_unsettled: bool = True):
    return _engine.export_training_jsonl(include_unsettled=include_unsettled)
`,
  },
  {
    path: 'addons/truth_chain/mcp_tools.py',
    title: 'mcp_tools.py',
    summary: 'MCP tool wrappers for tools/openosint_mcp_server.py.',
    content: `"""Drop-in MCP tool functions for tools/openosint_mcp_server.py."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from .engine import TruthChainEngine

_engine = TruthChainEngine()


def truth_chain_audit_text(text: str, run_id: Optional[str] = None) -> Dict[str, Any]:
    """Split text into atomic claims, run Origin/Mirror gate policies, and queue bounties."""
    origin = _engine.origin_check(text, run_id=run_id)
    if origin["decision"] == "BLOCK":
        return {"origin": origin, "audit": None}
    return {"origin": origin, "audit": _engine.evaluate_text_output(text, run_id=origin["run_id"])}


def truth_chain_submit_claim(
    claim_text: str,
    verifier_a: str,
    verifier_b: str,
    grounding_refs: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Record a triangulated claim into the HMAC-linked Truth Chain."""
    return _engine.submit_claim(
        claim_text=claim_text,
        verifier_a=verifier_a,
        verifier_b=verifier_b,
        grounding_refs=grounding_refs or [],
    )


def truth_chain_list_bounties(limit: int = 50) -> List[Dict[str, Any]]:
    """List open NOT_YET_DOCUMENTED claims awaiting corroboration or user verification."""
    return _engine.list_bounties(limit=limit)


def truth_chain_user_verify(
    entry_id: str,
    verdict: str = "USER_VERIFIED",
    note: str = "",
    grounding_refs: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Human countersignature / override on a Truth Chain claim."""
    return _engine.user_verify_entry(
        entry_id=entry_id,
        new_verdict=verdict,
        note=note,
        grounding_refs=grounding_refs or [],
    )


def truth_chain_seal_and_anchor() -> Dict[str, Any]:
    """Seal pending claims into an RFC 6962 Merkle block and return GitHub anchor JSON."""
    sealed = _engine.seal_block()
    if not sealed:
        return {"status": "NO_UNSEALED_ENTRIES"}
    return {
        "block": sealed,
        "github_anchor": _engine.build_github_anchor_manifest(sealed["block_id"]),
    }


def truth_chain_self_check() -> Dict[str, Any]:
    """Run integrity audit across entry chain, gate chain, and RFC 6962 blocks."""
    return _engine.run_self_check()
`,
  },
  {
    path: 'addons/truth_chain/test_truth_chain.py',
    title: 'test_truth_chain.py',
    summary: 'Python unittest suite for atomic claims, policies, Merkle proofs, and self-check.',
    content: `import tempfile
import unittest
from pathlib import Path

from addons.truth_chain.engine import (
    VERDICT_CONTRADICTED,
    VERDICT_DOCUMENTED,
    VERDICT_NOT_YET_DOCUMENTED,
    VERDICT_USER_VERIFIED,
    TruthChainEngine,
    split_atomic_claims,
)
from addons.truth_chain.policies import GatePolicyRule


class TestTruthChain(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        db_file = str(Path(self.tmpdir.name) / "test_truth.db")
        self.engine = TruthChainEngine(db_path=db_file, hmac_secret="test-secret", batch_size=3)

    def tearDown(self):
        self.tmpdir.cleanup()

    def test_atomic_split_and_bounty_parking(self):
        claims = split_atomic_claims("Entity X filed in Delaware. Revenue was $5M; owner is unknown.")
        self.assertEqual(len(claims), 3)

        disagree = self.engine.submit_claim(
            claims[0],
            verifier_a=VERDICT_DOCUMENTED,
            verifier_b=VERDICT_CONTRADICTED,
            grounding_refs=["https://example.org/filing"],
        )
        self.assertEqual(disagree["verdict"], VERDICT_NOT_YET_DOCUMENTED)
        self.assertEqual(len(self.engine.list_bounties()), 1)

        settled = self.engine.user_verify_entry(disagree["entry_id"], VERDICT_USER_VERIFIED, note="Verified PDF")
        self.assertEqual(settled["verdict"], VERDICT_USER_VERIFIED)
        self.assertEqual(len(self.engine.list_bounties()), 0)

    def test_origin_gate_policy_blocks_blacklist(self):
        self.engine.upsert_policy(
            GatePolicyRule(
                id="pol-test",
                name="Block Leaks",
                stage="ORIGIN",
                rule_type="KEYWORD_BLACKLIST",
                pattern_or_limit="TOP_SECRET_LEAK",
                action="BLOCK",
            )
        )
        gate = self.engine.origin_check("Contains TOP_SECRET_LEAK token")
        self.assertEqual(gate["decision"], "BLOCK")

    def test_merkle_seal_and_inclusion_proof(self):
        e1 = self.engine.submit_claim("Claim 1", VERDICT_DOCUMENTED, VERDICT_DOCUMENTED, ["src1"])
        e2 = self.engine.submit_claim("Claim 2", VERDICT_CONTRADICTED, VERDICT_CONTRADICTED, ["src2"])
        e3 = self.engine.submit_claim("Claim 3", VERDICT_DOCUMENTED, VERDICT_DOCUMENTED, ["src3"])

        self.assertIsNotNone(e3["sealed_block"])
        block_id = e3["sealed_block"]["block_id"]

        for eid in (e1["entry_id"], e2["entry_id"], e3["entry_id"]):
            proof = self.engine.get_inclusion_proof(block_id, eid)
            self.assertTrue(self.engine.verify_entry_proof(proof))

        verdict = self.engine.run_self_check()
        self.assertEqual(verdict["status"], "PASS")


if __name__ == "__main__":
    unittest.main()
`,
  },
];
