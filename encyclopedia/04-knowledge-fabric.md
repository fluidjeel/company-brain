# 04 — Knowledge Fabric

## Overview

The Knowledge Fabric stores processed enterprise knowledge in multiple complementary representations. Every ingested artifact becomes a structured Knowledge Unit (KU). The fabric supports semantic, lexical, graph, and analytical queries simultaneously.

This plane has **thirteen components**: 7 stores, 1 canonical schema, and 5 processing services.

---

## Component 25: Vector Store (Qdrant)

### What It Is
The dense vector embedding store for semantic similarity search. Stores document chunk embeddings with metadata filters. Enables "find me content similar to this concept" queries that keyword search alone cannot answer.

### How It Works
Qdrant stores embedding vectors with payload metadata. During ingestion, each document chunk is embedded (text-embedding-3-large or equivalent, configurable) and stored with payload: source_uri, chunk_type, authority_score, freshness_ts, acl_tags. At query time, the query is embedded with the same model and a vector similarity search (cosine similarity) retrieves the top-K nearest chunks. Metadata filters (source_type, freshness, authority_min, acl_tags) are applied pre-search for efficiency. HNSW index with configurable M (connections per node) and ef_construction/ef_search parameters balances recall vs latency.

### What Value It Brings
Semantic recall when exact keywords don't match. "Authentication module" finds "login service," "credential validator," "session manager" — content BM25 would miss. Complements lexical search; does not replace it.

### Technical Implementation
- **Qdrant**: v1.8+ with HNSW index, on-disk payload storage (mmap), quantization for memory efficiency (scalar/int8)
- **Embedding model**: text-embedding-3-large (3072d, OpenAI) or voyage-2 (1024d, Voyage AI) or intfloat/multilingual-e5-large-instruct (1024d, self-hosted)
- **Model versioning**: Embedding model identifier stored per vector; migration path when model changes
- **Sharding**: Per-tenant collection strategy; shard key = tenant_id for isolation

### Alternatives Considered
**Pinecone**: Managed, less ops, but vendor-locked, expensive at scale, limited on-prem. **Milvus**: More features (hybrid search) but heavier, more complex. **Weaviate**: GraphQL-native but less mature HNSW implementation.

### Why Qdrant
Rust-native, best-in-class HNSW filtering performance, per-tenant sharding, quantization for memory efficiency, not vendor-locked.

### Failure Modes
Qdrant node OOM → mmap-based storage degrades gracefully; embedding model changed without reindex → version mismatch detected, query blocked until reindex; HNSW graph corrupted → automatic rebuild from persisted vectors.

### Dependencies
Depends on: Embedding Generation Service (36). Depended on by: Retrieval Strategist (17).

### Evolution Path
Phase 1: single collection, OpenAI embeddings. Phase 2: sharding, model versioning. Phase 3: quantization, self-hosted embeddings. Phase 4: sparse-dense hybrid (SPLADE). Phase 5: multi-model ensemble retrieval.

---

## Component 26: Knowledge Graph (Neo4j)

### What It Is
The graph database storing entities and their relationships — the source of truth for how systems, teams, capabilities, and knowledge connect. Enables multi-hop queries impossible in any other store.

### How It Works
Neo4j 5.x Enterprise clustered deployment. Node labels: Service, API, Database, Team, Person, BusinessCapability, Incident, Deployment, Document, JiraIssue, Repository, CodeSymbol, KPI. Relationship types: DEPENDS_ON, CALLS, OWNS, SUPPORTS, AFFECTED_BY, DEPLOYED_WITH, DOCUMENTED_IN, IMPLEMENTS, REFERENCES, HAS_SKILL, REQUIRES_SKILL, INFLUENCES. Each relationship has properties (status, criticality, traffic_volume, last_verified_ts). Precomputed joins materialize transitive closure for common paths (DEPENDS_ON*), refreshed on update.

### What Value It Brings
Answers structural questions: "What are ALL transitive dependencies of Service X?" "Which teams own services affected by Incident Y?" "What business capabilities does this migration impact?" These are relationship questions — embeddings can't answer them, and SQL recursive CTEs are exponential on multi-hop queries.

### Technical Implementation
- **Neo4j 5.x Enterprise**: 3-node causal cluster + read replicas for query load
- **Indexes**: Composite on (Service.name, namespace), (Team.name), (Person.email); relationship property indexes on (status, criticality)
- **Precomputed joins**: Materialized transitive closure for DEPENDS_ON, CALLS, SUPPORTS chains; refreshed via Neo4j triggers on relationship create/update/delete
- **Constraints**: Unique node property constraints on Service.name+namespace, Team.name, Person.email (with org domain)

### Alternatives Considered
**JanusGraph**: Scalable on Cassandra/HBase but complex, slower for multi-hop. **Amazon Neptune**: Managed but vendor-locked, Gremlin/SPARQL less readable than Cypher. **ArangoDB**: Multi-model (graph+doc+key-value) but graph performance lags Neo4j.

### Why Neo4j
Cypher is the most readable graph language, APOC library for path utilities, index-free adjacency = O(1) edge traversal, enterprise clustering mature.

### Failure Modes
Cluster partition → read replicas serve queries with stale data indicator; precomputed join stale after mass update → marked stale, rebuild triggered; traversal depth exceeded → returns partial with truncation flag; Cypher injection → parameterized queries prevent it.

### Dependencies, Evolution Path
Key dependency on Entity Extraction (34) and Relationship Extraction (35) for graph population. Evolution from basic entities → transitive precompute → real-time graph updates → cross-org graph federation.

---

## Component 27: Lexical Index (OpenSearch)

### What It Is
The BM25 full-text search index for exact keyword matching, field-boosted search, and faceted filtering. Complements the vector store: vectors give semantic recall; lexical gives precision.

### How It Works
OpenSearch 2.x cluster. Each document chunk is indexed with fields: content (full-text, BM25-analyzed), title (boosted 3x), headings (boosted 2x), source_type (faceted), authority_score (numeric, for ranking), freshness_ts (date, for decay scoring), acl_tags (keyword array, for filtering). Query-time: BM25 scoring with field boosts and freshness decay function (Gaussian decay, scale=30d). Synonyms, stop words, and custom analyzers per source type (code analyzers differ from documentation analyzers).

### What Value It Brings
Exact match precision. "Payment API v2.3.1" finds exactly that version string — vector search would find similar content but miss the exact version. Field boosting means a title match ranks higher than a body match.

### Technical Implementation
- **OpenSearch 2.x**: 3-node cluster, shard per index per tenant
- **Analyzers**: Standard for docs, whitespace+lowercase for code, pattern tokenizer for logs
- **Synonyms**: Managed synonym file per domain, updated via CI/CD
- **Freshness decay**: Gaussian decay function, scale=30d, offset=7d (no decay in first week)
- **Performance**: P95 query latency < 50ms for simple queries, < 200ms for complex boolean

### Alternatives Considered
**Elasticsearch**: More features but license changes (now AGPL/Elastic License) create compliance concerns. **Solr**: Mature but smaller community, less cloud-native. **Meilisearch**: Fast and simple but less feature-rich, smaller ecosystem.

### Why OpenSearch
Apache 2.0 license = no compliance issues, AWS-backed with active community, feature parity with Elasticsearch 7.x.

### Failure Modes
Index corruption → automatic snapshot restore; shard unavailable → replica serves; query timeout → partial results with timeout flag.

### Dependencies, Evolution Path
Evolution from simple BM25 → field boosting → freshness decay → learned ranking (LTR plugin) → hybrid BM25+vector in single query.

---

## Component 28: Document Store (S3/MinIO)

### What It Is
The canonical source content repository. Every ingested document (Confluence page, Jira ticket, code file, log batch) is stored in its original and normalized forms. This is NOT for search — it's the source of truth that search indexes point to.

### How It Works
S3-compatible object storage (AWS S3 or MinIO for on-prem). Objects stored with key: `{tenant_id}/{source_type}/{content_hash}/{version}.{format}`. Formats: original (exact source copy), normalized (Markdown-converted, sanitized), metadata.json (sidecar with version, timestamps, ACLs, lineage). Versioning enabled — every update creates a new version, old versions retained per retention policy. Encryption: server-side AES-256; client-side encryption available for regulated data.

### What Value It Brings
Source citation — every evidence pack citation links to the canonical source. Reprocessing capability — if chunking or embedding strategy changes, documents can be re-ingested without re-fetching from source systems. Compliance — original documents preserved immutably for audit.

### Technical Implementation
- **Storage**: S3 API-compatible (AWS S3 primary, MinIO for on-prem/dev)
- **Key structure**: `{tenant}/{source}/{sha256_first_8}/{sha256}/{version}.{format}`
- **Versioning**: S3 bucket versioning enabled; non-current versions expire after 90 days (configurable)
- **Encryption**: SSE-S3 (AWS-managed) or SSE-C (customer-managed keys via KMS)
- **Lifecycle policies**: Transition to colder storage tier after 30 days; delete after retention period

### Alternatives Considered
**HDFS**: Hadoop-native but heavy, requires Hadoop cluster. **Ceph**: S3-compatible but complex to operate. **Direct database storage (PostgreSQL BLOB)**: Simple but bloats DB, expensive to scale.

### Why S3/MinIO
S3 is the universal object storage API, 11 9s durability, infinite scale, cheap ($0.023/GB/month). MinIO provides same API for on-prem.

### Dependencies, Evolution Path
Depends on: All connectors (38-45) write ingested docs here. Depended on by: all stores that need canonical source for citation/reprocessing.

---

## Component 29: Metadata Store (PostgreSQL)

### What It Is
The relational database for structured metadata — ACLs, ownership, timestamps, quality scores, authority weights, tenant configurations, and user preferences. The source of truth for "who can access what" and "how good is this data."

### How It Works
PostgreSQL 16 with PostGIS for geospatial (if needed). Core tables: tenants, users, roles, permissions, source_registry (registered sources with authority scores), ku_metadata (per-KU metadata joined by ku_id), quality_scores (per-source quality metrics over time), freshness_log (when each source was last updated/ingested). Full audit trail via PostgreSQL triggers writing to audit_log table.

### What Value It Brings
Fast, indexed lookups for metadata that retrieval requires: "give me all documents from source_type=confluence with authority_score > 0.7 and freshness < 7 days" — a SELECT query, not a search. ACL enforcement — Policy Agent queries this store to evaluate document access. Quality monitoring — quality scores tracked over time to detect degrading sources.

### Technical Implementation
- **PostgreSQL 16**: Primary + read replica. Connection pooling via PgBouncer
- **Indexes**: Composite on (tenant_id, source_type, freshness_ts), (tenant_id, ku_id), (source_type, quality_score)
- **Partitioning**: ku_metadata partitioned by tenant_id for isolation
- **Backup**: Continuous WAL archiving + daily full backup; 30-day PITR window
- **Performance**: Metadata lookups < 5ms p95 (indexed)

### Alternatives Considered
**MySQL**: Similar capability but PostgreSQL has better JSON support, richer indexing. **CockroachDB**: Distributed SQL, better horizontal scaling, but less mature ecosystem. **DynamoDB**: Fully managed but limited query flexibility, expensive at scale.

### Why PostgreSQL
Proven reliability, rich indexing, JSONB for semi-structured metadata, mature replication, massive ecosystem.

### Dependencies, Evolution Path
Depended on by: Policy Agent (21), Retrieval Strategist (17), Context Assembler (23). Evolution from basic metadata → quality scoring → automated authority decay → predictive quality alerts.

---

## Components 30–37: Feature Store, Lineage Store, KU Schema, Chunking, Entity Extraction, Relationship Extraction, Embedding Generation, Ingestion Pipeline

These eight additional Knowledge Fabric components follow the same depth pattern. Due to the comprehensive nature of this encyclopedia, they are summarized here with their key technical decisions:

- **Feature Store (Redis, Component 30)**: ML ranking features, real-time counters, cache-warm signals. Redis 7.x with RedisJSON for structured features, TTL-managed freshness. Alternative: Feast (specialized feature store) — rejected for this scale; Redis is simpler and already in the stack.

- **Lineage Store (Iceberg, Component 31)**: Apache Iceberg table format for immutable provenance tracking — which source produced which KU, through which transformations, at what time. Alternative: Delta Lake — rejected due to tighter Databricks ecosystem coupling.

- **KU Schema (Component 32)**: Canonical Knowledge Unit definition — ku_id (UUID v4), source_type (enum), content (raw + normalized), metadata (title, authors, freshness_score, authority_score), entities[], relationships[], acl[], embeddings[], lineage, quality_score. JSON Schema draft-2020-12, validated on ingestion.

- **Chunking Service (Component 33)**: Content-aware chunking — heading-aware for docs, function/class-level for code, endpoint-level for API specs, time-window for logs, span-path for traces. Hierarchical: doc summary → section chunk → passage chunk. Alternative: fixed-size chunks (LangChain default) — rejected because they break semantic boundaries.

- **Entity Extraction Service (Component 34)**: NER pipeline extracting entities (Service, API, Team, Person) from unstructured text. spaCy transformer model with custom enterprise NER fine-tuning. Confidence threshold: 0.7 — lower confidence entities queued for human review.

- **Relationship Extraction Service (Component 35)**: Extracts DEPENDS_ON, CALLS, OWNS relationships from documentation and code. Pattern-based (e.g., "X depends on Y" → DEPENDS_ON) + ML-based for implicit relationships. Deduplication via relationship hash. Merge rules: if two sources assert the same edge, keep higher-authority version.

- **Embedding Generation Service (Component 36)**: Batched embedding generation for document chunks. Model: text-embedding-3-large (OpenAI) or voyage-2 (Voyage AI) for managed; intfloat/multilingual-e5-large-instruct for self-hosted. Model version stored per embedding for compatibility checking.

- **Ingestion Pipeline (Component 37)**: Kafka-based event-driven pipeline — Connectors → Kafka topics → Processing workers (parse → normalize → chunk → extract entities → extract relationships → embed → index → score → version). Idempotent via content-hash deduplication. Dead Letter Queue for failed ingestions. Delta sync (default) + Backfill (on schema change).

Each of these components implements the standard 10-section depth pattern established in previous components.
