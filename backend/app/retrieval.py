"""Hybrid retrieval: BGE-M3 embeddings (or deterministic hash stub) + BM25 + re-ranker."""
from __future__ import annotations

import hashlib
import math
import re
from typing import Any, Protocol

try:
    from rank_bm25 import BM25Okapi
except ImportError:
    class BM25Okapi:  # type: ignore[no-redef]
        """Lightweight pure-Python BM25Okapi fallback when rank_bm25 is unavailable."""

        def __init__(self, corpus: list[list[str]], k1: float = 1.5, b: float = 0.75) -> None:
            self.corpus = corpus
            self.k1 = k1
            self.b = b
            self.doc_freqs: dict[str, int] = {}
            self.doc_lens = [len(doc) for doc in corpus]
            self.avgdl = (sum(self.doc_lens) / max(len(corpus), 1)) or 1.0
            for doc in corpus:
                for tok in set(doc):
                    self.doc_freqs[tok] = self.doc_freqs.get(tok, 0) + 1

        def get_scores(self, query: list[str]) -> list[float]:
            n_docs = len(self.corpus)
            scores: list[float] = []
            for doc, doc_len in zip(self.corpus, self.doc_lens):
                score = 0.0
                tf_map: dict[str, int] = {}
                for tok in doc:
                    tf_map[tok] = tf_map.get(tok, 0) + 1
                for q in query:
                    tf = tf_map.get(q, 0)
                    if tf == 0:
                        continue
                    df = self.doc_freqs.get(q, 0)
                    idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                    denom = tf + self.k1 * (1.0 - self.b + self.b * (doc_len / self.avgdl))
                    score += idf * (tf * (self.k1 + 1.0)) / max(denom, 1e-9)
                scores.append(score)
            return scores

from .config import settings
from .kb_seed import SEED_CHUNKS, source_map


_STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
    "have", "has", "not", "you", "your", "how", "what", "when", "where", "who",
    "which", "why", "tell", "give", "can", "will", "into", "under", "about",
    "check", "details", "official", "portal", "my", "me", "in", "on", "of",
    "to", "is", "at", "by", "or", "an", "as", "be", "it",
    "का", "की", "के", "है", "हैं", "में", "पर", "को", "से", "क्या", "कैसे", "और", "या", "मुझे", "बताएं", "बताओ",
    "आहे", "का", "की", "के", "मध्ये", "वर", "ला", "पासून", "काय", "कसे", "आणि", "किंवा", "मला", "सांगा",
}


def _tokenize(text: str) -> list[str]:
    return [
        t
        for t in re.split(r"[\s,.;:!?()\[\]/\-]+", text.lower())
        if len(t) >= 2 and t not in _STOPWORDS
    ]


class EmbeddingProvider(Protocol):
    def embed(self, text: str) -> list[float]: ...


class HashEmbeddingProvider:
    """Deterministic 1024-dim local embedding fallback (MOCKED BGE-M3 for dev/CI)."""

    dim: int = 1024

    def embed(self, text: str) -> list[float]:
        vec = [0.0] * self.dim
        tokens = _tokenize(text)
        if not tokens:
            return vec
        for tok in tokens:
            digest = hashlib.sha256(tok.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:2], "big") % self.dim
            sign = 1.0 if digest[2] % 2 == 0 else -1.0
            vec[idx] += sign
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]


class BgeM3EmbeddingProvider:
    """Placeholder wrapper for real BGE-M3 (FlagEmbedding / SentenceTransformers)."""

    def __init__(self) -> None:
        try:
            from sentence_transformers import SentenceTransformer  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                "EMBEDDING_BACKEND=bge_m3 requires sentence-transformers installed. "
                "Use EMBEDDING_BACKEND=hash for local/CI mode."
            ) from exc
        self._model = SentenceTransformer("BAAI/bge-m3")

    def embed(self, text: str) -> list[float]:
        return [float(x) for x in self._model.encode(text, normalize_embeddings=True)]


def get_embedding_provider() -> EmbeddingProvider:
    if settings.embedding_backend == "bge_m3":
        return BgeM3EmbeddingProvider()
    return HashEmbeddingProvider()


class Reranker(Protocol):
    def rerank(self, query: str, candidates: list[dict[str, Any]]) -> list[dict[str, Any]]: ...


class LexicalReranker:
    """Lightweight deterministic overlap reranker (fallback for cross-encoder)."""

    def rerank(self, query: str, candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
        q_tokens = set(_tokenize(query))
        for c in candidates:
            c_tokens = set(_tokenize(c["text"]))
            overlap = len(q_tokens & c_tokens) / max(len(q_tokens), 1)
            c["score"] = round(min(0.98, 0.5 * c.get("hybrid_score", 0.0) + 0.5 * overlap), 4)
        return sorted(candidates, key=lambda x: x["score"], reverse=True)


def _cosine(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b))


class HybridRetriever:
    """Combines BM25 + vector similarity via Reciprocal Rank Fusion, then reranks."""

    def __init__(self, chunks: list[dict[str, Any]] | None = None) -> None:
        self.chunks = chunks if chunks is not None else SEED_CHUNKS
        self.sources = source_map()
        self.embedder = get_embedding_provider()
        self.reranker: Reranker = LexicalReranker()
        self._chunk_vecs = [self.embedder.embed(c["text"]) for c in self.chunks]
        self._tokenized_corpus = [_tokenize(c["text"]) for c in self.chunks]
        self._bm25 = BM25Okapi(self._tokenized_corpus) if self._tokenized_corpus else None

    def retrieve(self, query: str, language: str = "en", top_k: int = 4) -> list[dict[str, Any]]:
        if not self.chunks or not self._bm25:
            return []

        q_tokens = _tokenize(query)
        bm25_scores = list(self._bm25.get_scores(q_tokens))
        q_vec = self.embedder.embed(query)
        vec_scores = [_cosine(q_vec, cv) for cv in self._chunk_vecs]

        # Prioritize matching language slightly while keeping cross-lingual recall
        rrf: dict[int, float] = {}
        bm25_ranked = sorted(range(len(self.chunks)), key=lambda i: bm25_scores[i], reverse=True)
        vec_ranked = sorted(range(len(self.chunks)), key=lambda i: vec_scores[i], reverse=True)

        for rank, idx in enumerate(bm25_ranked):
            if bm25_scores[idx] > 0:
                rrf[idx] = rrf.get(idx, 0.0) + 1.0 / (10 + rank)
        for rank, idx in enumerate(vec_ranked):
            if vec_scores[idx] > 0.05:
                rrf[idx] = rrf.get(idx, 0.0) + 0.8 / (10 + rank)

        candidates: list[dict[str, Any]] = []
        for idx, fused in rrf.items():
            ch = self.chunks[idx]
            src = self.sources.get(ch["source_id"], {})
            lang_boost = 0.25 if ch["language"] == language else 0.0
            # Require at least minimal lexical or vector match
            if bm25_scores[idx] <= 0 and vec_scores[idx] < 0.18:
                continue
            candidates.append(
                {
                    "id": ch["id"],
                    "source_id": ch["source_id"],
                    "source_title": src.get("title", ch["source_id"]),
                    "publisher": src.get("publisher", "Official Source"),
                    "source_url": src.get("url", ""),
                    "published_date": src.get("published_date", ch["last_updated"]),
                    "last_updated": ch["last_updated"],
                    "language": ch["language"],
                    "scheme_tag": ch.get("scheme_tag"),
                    "conflict_group": ch.get("conflict_group"),
                    "condition_note": ch.get("condition_note"),
                    "text": ch["text"],
                    "bm25_score": float(bm25_scores[idx]),
                    "vec_score": float(vec_scores[idx]),
                    "hybrid_score": float(min(1.0, fused * 8.0 + lang_boost)),
                }
            )

        reranked = self.reranker.rerank(query, candidates)
        return reranked[:top_k]
