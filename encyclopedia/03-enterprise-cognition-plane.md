# 03 — Enterprise Cognition Plane (Shared Brain)

## Overview

The Enterprise Cognition Plane is the **intellectual core** of the platform — an operating system for enterprise intelligence. It provides shared retrieval, reasoning, orchestration, and policy services consumed by all domain agents. Domain agents are thin orchestrators; this plane does the heavy lifting.

This plane has **nine components**.

---

## Component 16: Planner/Router

### What It Is
The entry point to the shared brain. It classifies incoming query intent, selects appropriate tools and retrieval strategies, builds a structured execution plan, and manages the execution graph. It produces a machine-readable plan written to durable storage — not free-form chat.

### How It Works
The Planner receives a query with context (user identity, agent type, session state) from a domain agent. It performs:

1. **Intent Classification**: An LLM classifier (fine-tuned Llama 3.1 8B for sub-100ms inference) classifies the query into the intent taxonomy: architecture_query, incident_query, code_query, business_query, governance_query, or talent_query. Classification includes sub-intent (impact_analysis, root_cause, symbol_lookup, etc.). Confidence < 0.7 triggers clarification request back to the agent.

2. **Tool Selection**: Based on intent, the Planner maps to required tools. architecture_query → Graph Reasoner + Retrieval Strategist + Context Assembler. incident_query → Observability Analyst + Graph Reasoner + Retrieval Strategist. code_query → Code Intelligence Agent + Retrieval Strategist. Each tool has declared input/output schemas and latency profiles.

3. **Execution Graph Construction**: The Planner builds a directed graph of tool executions with dependencies and parallelism. Independent tools (retrieval strategies, multiple graph queries) are marked for parallel execution. Dependent tools (synthesis depends on retrieval) are sequenced. The graph is written to Temporal for durable execution with checkpointing.

4. **Budget Policy**: Token budget is allocated per execution node based on query complexity and user tier. Default budget: 8K tokens for the execution plan, split across tools. Budget overrun triggers early termination with partial results.

5. **Fallback Policy**: If the primary execution path fails (tool timeout, empty results, error), the Planner has pre-configured fallback chains. Example: Graph Reasoner timeout → fallback to cached graph snapshot. Retrieval Strategist empty results → trigger Deep Search. Synthesis confidence < 0.5 → escalate for human review.

### What Value It Brings
- **Structured execution over free-form agent chat**: The Planner produces a deterministic execution plan — every step is auditable, retryable, and debuggable
- **Separation of planning from execution**: The Planner decides what to do; tools execute. This separation enables independent optimization of planning (better classification) and execution (faster tools)
- **Durable execution**: Plans written to Temporal survive agent crashes — the workflow resumes from the last checkpoint
- **Budget control**: Token budgets prevent runaway costs on complex queries

### Technical Implementation
- **Language**: Rust (for planning engine — sub-millisecond graph construction) + Python (for LLM intent classifier)
- **Intent classifier**: Fine-tuned Llama 3.1 8B, served via vLLM on GPU node pool, P99 < 100ms
- **Execution graph**: Directed Acyclic Graph (DAG) with typed nodes and edges; serialized as JSON, stored in Temporal workflow state
- **Tool registry**: YAML-based tool definitions with input/output JSON Schema, latency profiles, failure modes, and fallback chains
- **Budget management**: Token counter per node; budget exceeded → partial results returned with budget_exceeded flag

### Alternatives Considered
1. **Single LLM call (no planner)**: Query → one big prompt → answer. Simple but: no audit trail, can't parallelize retrieval, can't checkpoint/resume, token costs explode on complex queries
2. **Hardcoded routing rules (if/else tree)**: Deterministic but can't handle novel queries, requires constant rule updates, can't learn from outcomes
3. **ReAct agent loop (think-act-observe)**: Flexible but unbounded — can loop indefinitely, hard to budget, no parallelism

### Why Alternatives Are Discouraged
The Planner/Router hybrid is chosen because it combines: (a) the flexibility of LLM-based intent classification with the determinism of structured execution graphs, (b) the parallelism of graph-based execution (LangGraph, Temporal) with the budget control of pre-allocated token limits, (c) the durability of Temporal workflows with the audit trail of structured plans. This is the "Harness" paradigm that separates production systems from AI demos.

### Failure Modes
1. **Intent classifier confidence < 0.7**: Planner returns clarification request to the domain agent with top-3 possible intents
2. **No tools match the intent**: Planner returns "Unable to plan — no tools available for intent: X. Available intents: [list]"
3. **Execution graph construction fails (circular dependency)**: Planner detects cycle, logs error, returns "Plan construction failed — internal error. Trace ID: X"
4. **Temporal workflow fails to start**: Planner retries with exponential backoff (3 attempts); if all fail, falls back to synchronous execution with no checkpointing

### Observability
- **Metrics**: intent_classification_latency_p95, plan_construction_latency_p95, budget_utilization_p50, plan_success_rate, clarification_request_rate
- **Traces**: Planner span as parent of all tool execution spans; intent, tools_selected, budget_allocated in span attributes
- **Alerts**: Clarification request rate > 20%, plan failure rate > 5%, intent classifier latency > 500ms

### Dependencies
- **Depends on**: Intent classifier model (internal), Temporal Workflow Engine (56)
- **Depended on by**: All domain agents (8-14) — EVERY query routes through the Planner

### Evolution Path
- **Phase 1**: LLM classifier (GPT-4o-mini, API-based), simple sequential plans, no budget policy
- **Phase 2**: Fine-tuned local classifier, parallel execution graphs, basic budget tracking
- **Phase 3**: Temporal-backed durable execution, fallback chains, budget enforcement
- **Phase 4**: Learned plan optimization (which strategies work best for which query types), adaptive budgeting
- **Phase 5**: Multi-region plan routing (execute retrieval near data locality), federated planning across orgs

---

## Component 17: Retrieval Strategist

### What It Is
The query orchestration service that executes parallel retrieval across 5 strategies (BM25, dense vector, sparse semantic, graph traversal, SQL/analytics), fuses results using Reciprocal Rank Fusion with source authority weighting, and passes ranked candidates to the Context Assembler.

### How It Works
The Retrieval Strategist receives a structured retrieval plan from the Planner — a set of queries with target strategies, timeout per strategy, and fusion configuration. It executes:

1. **Query Decomposition**: A single user query is decomposed into strategy-specific sub-queries. "What services depend on Payment API?" becomes: BM25 query ("Payment API dependency"), dense vector query (semantic embedding of the full question), graph traversal (Cypher: MATCH (s:Service)-[:DEPENDS_ON]->(p:Service {name:'payment-api'}) RETURN s), SQL query (SELECT service_name FROM service_dependencies WHERE dependency = 'payment-api').

2. **Parallel Fanout**: All strategy queries execute concurrently via async gRPC calls to the respective Knowledge Fabric stores (OpenSearch, Qdrant, Neo4j, PostgreSQL/ClickHouse). A circuit breaker per strategy prevents cascading failures — if a strategy errors or exceeds its timeout, it's excluded from fusion rather than blocking the entire retrieval.

3. **Reciprocal Rank Fusion (RRF) with Authority Weighting**: Results from each strategy are fused using RRF — score = Σ(1 / (k + rank_i)), where k=60 (standard) and rank_i is the document's rank in strategy i's results. Source authority scores (computed during ingestion and stored in Metadata Store) multiply each strategy's contribution: a Confluence page from the official architecture team has authority 0.9; a personal wiki page has authority 0.3. This means an authoritative document ranked #5 can outrank a low-authority document ranked #1.

4. **Cross-Encoder Reranking**: The top-N fused candidates (N=50 by default) pass through a cross-encoder reranker (mixedbread-ai/mxbai-rerank-base, hosted on GPU) that scores each candidate for relevance to the original query. This is more expensive but more precise than the fusion step — it reads the full candidate text, not just ranks.

5. **Output**: Ranked candidate set (default: top 20) with per-candidate metadata: source, authority score, fusion score, reranker score, retrieval strategy that found it. Passed to the Context Assembler.

### What Value It Brings
- **No single strategy answers all queries**: BM25 finds exact API names. Dense vectors find semantically related concepts. Graph traversal finds relationships. SQL finds aggregates. Without all five, retrieval is incomplete.
- **Authority weighting prevents SEO-like gaming**: Authoritative sources rank higher regardless of keyword density
- **Cross-encoder reranking turns "good enough" into "precise"**: RRF gives broad coverage; the reranker gives precision
- **Strategy-level circuit breaking prevents one slow index from blocking the entire query**

### Technical Implementation
- **Language**: Rust (retrieval orchestration), Python (cross-encoder reranker)
- **gRPC service definition**: `rpc Retrieve(RetrievalPlan) returns (CandidateSet)`
- **RRF k-constant**: 60 (standard from TREC research)
- **Authority decay function**: `authority_score * e^(-λ * days_since_last_update)` where λ = 0.01 (configurable)
- **Timeout per strategy**: BM25: 100ms, Dense: 200ms, Graph: 300ms (multi-hop), SQL: 500ms, Log/Trace: 1000ms
- **Cross-encoder model**: mxbai-rerank-base (mixedbread.ai), hosted on GPU (NVIDIA T4 or better), P99 latency < 150ms for top-50

### Alternatives Considered
1. **Single unified retriever (OpenSearch-only)**: One index, one query. Simple but cannot answer multi-hop relationship queries ("all transitive dependencies") or analytical queries ("services with > 100 incidents in Q3")
2. **LLM-based retrieval (let the LLM decide relevance)**: Reads all candidates and picks the best. Unbounded token costs (processing all candidates), slow (sequential processing), can hallucinate relevance
3. **Federated search (per-source query, no fusion)**: Each source returns its own results independently. No cross-source ranking, user must interpret multiple result sets

### Why Alternatives Are Discouraged
The multi-strategy approach is chosen because enterprise knowledge is heterogeneous — relationships are in the graph, exact matches are in the lexical index, semantic similarity is in the vector store, and aggregates are in SQL. No single index can answer all query types. The fusion approach is proven — RRF won the TREC 2023 Deep Learning track for hybrid retrieval. The Llama reranker gives precision that fusion alone can't achieve.

### Failure Modes
1. **All strategies timeout**: Fallback to cached results from Mini-Memory if available; if not, return "Unable to retrieve — all strategies timed out. Retry with a narrower query or contact platform ops."
2. **One strategy returns poisoned results (e.g., all relevance scores = 1.0)**: Statistical outlier detection — if a strategy's score distribution is anomalous (all scores identical, or mean diverging > 3σ from historical), exclude from fusion and alert
3. **Fusion produces empty set (no results from any strategy)**: Trigger Deep Search — live query to source systems bypassing indexes
4. **Cross-encoder GPU OOM**: Falls back to RRF-only ranking with "Reranker unavailable — results may be less precise" warning

### Observability
- **Metrics**: retrieval_latency_p95{strategy}, candidates_per_strategy, fusion_drop_rate, reranker_latency_p95, timeout_rate{strategy}
- **Traces**: One span per strategy with sub-spans for each index query; fusion span; reranker span
- **Alerts**: Any strategy timeout rate > 10%, fusion returns empty > 5% of queries, reranker latency > 500ms

### Dependencies
- **Depends on**: Knowledge Fabric (all stores — 25-31), Metadata Store (29) for authority scores
- **Depended on by**: Context Assembler (23), Planner/Router (16)

### Evolution Path
- **Phase 1**: BM25 + dense vector, simple RRF, no authority weighting
- **Phase 2**: Add graph traversal strategy, cross-encoder reranker, authority weighting
- **Phase 3**: Add SQL/analytics strategy, streaming retrieval for large result sets (>1000 candidates)
- **Phase 4**: Learned fusion weights per query type, adaptive timeout tuning based on query complexity
- **Phase 5**: Multi-region retrieval with latency-aware routing (query nearest region's fabric)

---

## Component 18: Graph Reasoner

### What It Is
The service that executes multi-hop graph traversals, impact propagation, ownership resolution, and relationship queries against the Neo4j Knowledge Graph. It translates natural language relationship questions into optimized Cypher queries.

### How It Works
The Graph Reasoner receives traversal requests from the Retrieval Strategist with a query type (dependency_chain, impact_propagation, ownership_lookup, capability_mapping, blast_radius) and parameters (source node, relationship types, max depth, filters).

For a dependency chain query ("all services that Payment API depends on, transitively"), the Reasoner generates a parameterized Cypher query:
```
MATCH path = (s:Service {name: $source})-[:DEPENDS_ON|CALLS*1..$max_depth]->(target:Service)
WHERE ALL(r IN relationships(path) WHERE r.status = 'active')
RETURN target.name, target.team, length(path) AS depth, [rel IN relationships(path) | type(rel)] AS relationship_path
```

For impact propagation ("what breaks if Service X goes down?"), it traverses in the reverse direction — all services that DEPENDS_ON or CALLS Service X, recursively. The result includes blast radius scoring based on dependency depth, traffic volume, and service criticality.

For ownership resolution ("who owns all services involved in capability Y?"), it traverses Capability → SUPPORTS → Service → OWNS → Team, collecting unique teams with their contact information and on-call schedules.

The Reasoner implements query optimization: (a) precomputed joins — common traversal patterns are materialized during ingestion and refreshed on updates, reducing runtime traversal depth, (b) traversal depth limits (default 5 hops, configurable) prevent runaway queries on densely connected graphs, (c) result caching — identical traversals within a freshness window return cached results.

### What Value It Brings
- **Answers questions impossible with text search alone**: "Show me every service, transitively, that depends on the authentication module" requires graph traversal, not keyword matching
- **Blast radius calculation**: Before changing any service, know exactly what ripples outward — 1-hop, 2-hop, up to 5-hop impacts
- **Ownership propagation**: Trace responsibility through the graph — "who ultimately owns every component involved in processing a payment?"
- **Graph is the source of truth for relationships**: Unlike embeddings which capture similarity, the graph captures actual structural relationships verified during ingestion

### Technical Implementation
- **Graph database**: Neo4j 5.x Enterprise Edition (clustered, 3+ nodes with read replicas)
- **Query language**: Cypher with APOC library for path expansion and utility functions
- **Indexes**: Composite indexes on (Service.name, Service.namespace), (Team.name), (Capability.name); relationship property indexes on (status, criticality)
- **Precomputed joins**: Materialized relationship paths for common traversals (DEPENDS_ON*, SUPPORTS chain), refreshed on graph update via Neo4j triggers
- **Caching**: Redis cache for identical traversals within 5-minute freshness window; cache key = hash(query_type + params)
- **Performance**: Single-hop traversal < 10ms; 5-hop transitive traversal < 200ms; full blast radius (all services) < 500ms

### Alternatives Considered
1. **SQL recursive CTEs (PostgreSQL graph)**: Works for simple traversals but exponential complexity on multi-hop queries, no graph-specific optimizations, hard to express path-based queries
2. **Amazon Neptune / Azure Cosmos DB Gremlin**: Managed graph databases but vendor-locked, less mature Cypher ecosystem, higher latency for complex traversals
3. **NetworkX / igraph (in-memory graph processing)**: Fast for analytical workloads but requires loading entire graph into memory, no persistence, no concurrent query support

### Why Alternatives Are Discouraged
Neo4j is chosen because: (a) Cypher is the most mature and readable graph query language, (b) native graph storage and index-free adjacency for O(1) edge traversal, (c) APOC library provides battle-tested path expansion, (d) enterprise clustering with read replicas for scale, (e) largest graph database community and tooling ecosystem.

### Failure Modes
1. **Traversal exceeds depth limit (5 hops)**: Returns partial results up to depth limit with "Results truncated at depth 5. Full traversal may contain additional dependencies. Expand depth limit to continue."
2. **Graph partition unavailable (cluster node down)**: Read replica handles query; if all replicas down, returns cached results with staleness indicator
3. **Cyclic dependency causes infinite loop**: Cycle detection at query time — Neo4j's path expansion with uniqueness constraint on nodes prevents revisiting nodes
4. **Cypher injection via user-provided service name**: Parameterized queries only — all inputs are bound as parameters, never interpolated into query strings

### Observability
- **Metrics**: traversal_latency_p95{query_type}, traversal_depth_p50, cache_hit_rate, cycle_detection_rate
- **Traces**: Graph Reasoner span with attributes: query_type, depth, nodes_visited, cache_hit
- **Alerts**: Traversal latency > 1s, cache hit rate < 70%, cycle detection rate spike

### Dependencies
- **Depends on**: Knowledge Graph (Neo4j — Component 26), Redis Cache Layer (57)
- **Depended on by**: Retrieval Strategist (17), Architecture Copilot (8), Incident Investigator (9), Business Flow Analyzer (10)

### Evolution Path
- **Phase 1**: Basic single-hop traversals, hardcoded Cypher templates
- **Phase 2**: Multi-hop with depth limits, parameterized queries, impact scoring
- **Phase 3**: Precomputed joins for common patterns, traversal caching, blast radius scoring
- **Phase 4**: Learned traversal optimization (predict which paths are most relevant), real-time graph updates via Kafka
- **Phase 5**: Cross-graph federation (query multiple org graphs as one virtual graph via A2A)

---

## Component 19: Code Intelligence Agent

### What It Is
The service that provides symbol-level code understanding — resolving function/class/interface definitions, traversing call graphs, finding usages, and analyzing API patterns across repositories. It integrates with Sourcegraph or Zoekt for repository-scale code search and Tree-sitter for AST-level symbol extraction.

### How It Works
The Code Intelligence Agent runs a hybrid code search architecture:

1. **Symbol Indexing**: During ingestion, every code repository is indexed by Zoekt (Go-native trigram search engine) for full-text code search AND by Tree-sitter for AST-level symbol extraction. Symbols (functions, classes, interfaces, methods) are stored in the Knowledge Graph as CodeSymbol nodes linked to Service and Repository nodes.

2. **Symbol Resolution**: A query specifying a symbol name resolves via Zoekt (finds all occurrences) and Knowledge Graph (finds the canonical definition). The agent uses heuristics to identify the definition vs. usages: definition files typically have the symbol name as the primary declaration, import paths match the symbol's package path.

3. **Call Graph Traversal**: Starting from a resolved symbol, the agent traverses the Tree-sitter call graph: CALLS edges to all directly called symbols (outgoing) and CALLED_BY edges from all callers (incoming). For transitive call graphs, traversal depth is limited to 3 hops for performance.

4. **API Usage Analysis**: For a given API, the agent collects all call sites across all indexed repositories, groups by usage pattern (direct invocation, interface implementation, test mock, configuration reference), and produces structured usage reports.

5. **Repository Routing**: Queries include git remote URL and branch. The agent uses the Knowledge Graph to resolve the repository → service mapping, enabling cross-repository intelligence.

### What Value It Brings
- **Codebase understanding at scale**: Query "how is AuthService.verify() called?" across 500+ repositories in under 2 seconds
- **Safe refactoring confidence**: Know every call site before changing a function signature
- **Cross-repository dependency intelligence**: Understand how services connect at the code level, not just the declared-API level
- **Onboarding acceleration**: New developers explore the actual codebase through structured queries, not grep

### Technical Implementation
- **Search engine**: Zoekt (sourcegraph/zoekt) — Go-native, trigram-indexed, regex-capable, designed for repository-scale search
- **AST parser**: Tree-sitter with language grammars for all supported languages (Java, Go, Python, TypeScript, Rust, C#, Kotlin)
- **Graph integration**: CodeSymbol nodes in Neo4j with CALLS, IMPLEMENTS, DEFINED_IN relationships
- **Indexing**: Incremental — git push webhook triggers reindex of changed files only; full reindex on demand
- **Performance**: Symbol resolution < 200ms; single-hop call graph < 500ms; cross-repo usage search < 2s

### Alternatives Considered
1. **Sourcegraph (managed)**: Best-in-class code intelligence but expensive at enterprise scale, requires separate infrastructure, another vendor to manage
2. **OpenGrok**: Free but text-only — no AST, no symbol resolution, no call graph. grep with a web UI.
3. **GitHub Code Search**: Good for GitHub-hosted repos but limited to GitHub, can't search across GitLab/Bitbucket/on-prem, no call graph

### Why Alternatives Are Discouraged
Zoekt + Tree-sitter is chosen because: (a) Zoekt is the engine behind Sourcegraph — same power, self-hosted, no per-seat pricing, (b) Tree-sitter provides AST-level precision without the overhead of language servers, (c) integration with the Knowledge Graph connects code symbols to services, teams, and capabilities — something no standalone code search tool does.

### Failure Modes
1. **Repository not indexed**: Agent returns "Repository not indexed. Estimated indexing time: X minutes. Request indexing?"
2. **Symbol not found in any repository**: Agent suggests alternative symbols (fuzzy match on name), or asks user to verify symbol name and repository
3. **Call graph too large (> 500 callers)**: Returns top 100 by recency with pagination
4. **Language grammar not available**: Agent falls back to text-based search (Zoekt only, no AST) with "AST analysis unavailable — language not supported. Results are text-based and may include false positives."

### Observability, Dependencies, Evolution Path
Key dependency on Knowledge Graph (26) for symbol-service mapping and Git repositories (Component 40 for indexing). Evolution from text-based → symbol-level → cross-repo call graph → automated refactoring suggestions → autonomous safe refactoring.

---

## Component 20: Observability Analyst

### What It Is
The service that normalizes, correlates, and analyzes operational telemetry — traces, logs, metrics — for incident investigation, anomaly detection, and reliability insights. It consumes data from Dynatrace, Splunk, and OpenTelemetry connectors.

### How It Works
The Observability Analyst operates as a query-time analysis service (not a real-time stream processor — that's the Observability Pipeline, Component 51). When the Incident Investigator or a direct user query requires telemetry analysis, the Analyst:

1. **Trace Normalization**: Retrieves traces from the Knowledge Fabric (indexed from Dynatrace and OTel connectors). Normalizes heterogeneous trace formats (OTel, Dynatrace proprietary, custom) into a canonical trace model: trace_id, spans[{span_id, parent_span_id, service, operation, start_time, duration_ms, status, attributes}].

2. **Service Graph Construction**: From normalized traces, builds a time-windowed service dependency graph: Service A → Service B with edge weight = call_count, avg_latency_ms, error_rate. This is the runtime truth that the Architecture Copilot compares against the declared architecture to detect drift.

3. **Error Clustering**: Groups error spans by error message similarity (embedding-based clustering) to identify error patterns. "500 Internal Server Error" appearing in 3 different services with the same root cause is clustered as one incident pattern.

4. **Hotspot Detection**: Statistical outlier detection on latency and error rates across the service graph. Services with p95 latency > 3σ from their 7-day baseline are flagged as hotspots.

5. **Correlation Engine**: Cross-references telemetry with deployment events (from Git connector) and incident records (from Jira connector) to find temporal correlations. "Latency spike in Payment API at 14:03 → Deployment #8472 at 14:01 → DB connection pool change."

### What Value It Brings
- **Cross-signal correlation**: Connects traces to deployments to incidents — the full picture no single monitoring tool provides
- **Service graph from reality**: The runtime service graph shows actual dependencies, not documented ones
- **Pattern recognition**: Similar incidents from the past matched to current symptoms
- **Reduced cognitive load**: SREs don't jump between Dynatrace, Splunk, and Grafana — the Analyst correlates across all three

### Technical Implementation
- **Language**: Python 3.12+ (NumPy, SciPy for statistical analysis; scikit-learn for clustering)
- **Trace storage**: ClickHouse (Columnar, designed for trace analytics) for aggregated trace data; raw traces in S3/MinIO with Parquet format
- **Normalization**: Streaming normalization via Apache Flink (real-time) + batch normalization for historical queries
- **Anomaly detection**: Isolation Forest for multivariate anomaly detection; rolling z-score for univariate
- **Service graph**: Time-windowed aggregation (5-min windows), materialized hourly, 30-day retention

### Alternatives Considered
1. **Dynatrace Davis AI**: Excellent anomaly detection but proprietary, can't correlate with non-Dynatrace data (Splunk logs, Jira tickets, Git deployments)
2. **Honeycomb**: Excellent for explorative trace analysis but designed for interactive use, not automated investigation
3. **Custom ELK stack**: Flexible but requires massive engineering investment to match purpose-built observability tools

### Why Alternatives Are Discouraged
The Observability Analyst is NOT replacing Dynatrace, Splunk, or Honeycomb — it is a query-time analysis layer ON TOP of them. Its unique value is cross-signal correlation: connecting a trace anomaly (Dynatrace) to a log pattern (Splunk) to a deployment event (Git) to an incident ticket (Jira). No single observability tool does this across data sources.

### Failure Modes
1. **Trace data incomplete (sampling rate too low)**: Analyst reports "Analysis based on 10% trace sample — results are statistically significant with ±5% margin of error"
2. **Anomaly detection false positive (seasonal pattern misidentified)**: Analyst includes confidence score; low-confidence anomalies flagged as "Possible anomaly — requires human verification"
3. **Correlation engine finds too many candidates**: Ranks by temporal proximity and strength of correlation; returns top 5

### Observability, Dependencies, Evolution Path
Key dependencies on Observability Pipeline (51) for trace data and Kafka (55) for events. Evolution from reactive analysis → proactive anomaly detection → predictive incident warning → autonomous remediation recommendations.

---

## Component 21: Policy Agent

### What It Is
The authorization and policy enforcement service that evaluates OPA/ Cedar policies at retrieval time, performs ACL trimming before the LLM sees any content, enforces data masking rules, and logs every policy decision for audit. This is THE security enforcement point — no content reaches the LLM without passing through the Policy Agent.

### How It Works
The Policy Agent is deployed as a sidecar to the Context Assembler and Synthesis/Critic Agent. It intercepts every evidence pack before assembly and every response before delivery. It evaluates policies in three phases:

1. **Pre-Retrieval Policy Check**: Before retrieval executes, the agent evaluates whether the principal (user or service) is allowed to query the specified domain. RBAC: "user.role IN ['developer', 'architect', 'sre'] → allow architecture_query". ABAC: "principal.clearance_level >= query.sensitivity_level → allow". If denied at this stage, retrieval never happens.

2. **Post-Retrieval ACL Trimming**: After retrieval but BEFORE the evidence pack reaches the Context Assembler, the agent evaluates each candidate document's ACL against the principal. Documents are classified: ALLOW (pass through), DENY (remove), MASK (pass through with PII/confidential fields redacted). The LLM NEVER sees unauthorized documents. This is the cardinal security rule — ACL trimming before LLM, not after.

3. **Pre-Delivery Content Check**: Before the synthesized response is delivered to the user, the agent scans for policy violations: (a) does the response contain information that should have been trimmed? (detected via embedding similarity to denied documents), (b) does the response contain unmasked PII? (regex + NER-based PII detection), (c) does the response comply with the output format policy?

### What Value It Brings
- **The single most important security control**: ACL trimming before the LLM prevents unauthorized information leakage through paraphrasing, translation, summarization, or prompt injection
- **Defense in depth**: Three-phase evaluation (pre-retrieval, post-retrieval, pre-delivery) means a failure at one phase is caught by another
- **Fine-grained policies**: RBAC for role-based access, ABAC for attribute-based (clearance level, data sensitivity, time-of-day, location), Rego/Cedar policies for complex conditions
- **Immutable audit**: Every policy decision — allow, deny, mask — is logged immutably for compliance

### Technical Implementation
- **Policy engine**: OPA (Open Policy Agent) v1.x with Rego policy language + AWS Cedar as alternative for attribute-based policies
- **Deployment**: OPA sidecar container alongside Context Assembler and Synthesis pods
- **Policy storage**: Git repository with CI/CD pipeline — policies are code, reviewed, tested, and deployed
- **Decision cache**: Redis cache for policy decisions (TTL: 60 seconds for user attributes, 300 seconds for service attributes) to reduce OPA evaluation latency
- **PII detection**: Presidio (Microsoft) for structured PII + custom regex patterns for organization-specific confidential data
- **Performance**: Pre-retrieval check < 5ms (cached), post-retrieval ACL trim < 20ms per 10 documents

### Alternatives Considered
1. **Prompt-based safety ("The LLM will filter sensitive content")**: Fundamentally unsafe — LLMs are uncontrolled information channels that leak through paraphrasing. Rejected on security grounds.
2. **Application-level authorization (check at API Gateway only)**: Coarse-grained — can control who accesses the platform but not which documents they see within a query. Rejected because document-level ACLs are required for enterprise data.
3. **Zanzibar-based auth (Google's consistent, global auth system)**: Excellent for large-scale fine-grained auth but complex to operate, requires dedicated infrastructure, overkill for our scale

### Why Alternatives Are Discouraged
OPA is chosen because: (a) Rego is purpose-built for policy evaluation with a decade of production use, (b) OPA sidecar deployment fits our Kubernetes architecture — no external dependency at query time, (c) policy-as-code with Git-based CI/CD aligns with our infrastructure practices, (d) decision caching gives sub-5ms evaluation for repeated checks, (e) Cedar is available as alternative for ABAC-heavy use cases.

### Failure Modes
1. **OPA sidecar unavailable**: Agent fails CLOSED — all requests denied with 503 until OPA recovers. This is deliberate: failing open would allow unauthorized access.
2. **Policy contains logic error (allows unintended access)**: Pre-deployment policy testing catches syntax errors; canary deployment catches logic errors. Policy rollback is instant via Git revert.
3. **Decision cache serves stale policy (policy updated but cache not invalidated)**: Policy version is included in cache key; policy update increments version, implicitly invalidating all cached decisions
4. **PII detection false negative (misses novel PII format)**: Periodic red-team testing with synthetic PII; missed detections feed back into pattern updates

### Observability
- **Metrics**: policy_evaluation_latency_p95, acl_trim_count, deny_rate, mask_rate, decision_cache_hit_rate
- **Traces**: Policy evaluation span in every query trace with attributes: policy_version, decision, documents_trimmed
- **Logs**: Immutable audit log entry per decision: timestamp, principal, query_hash, documents_evaluated, documents_allowed, documents_denied, documents_masked, policy_version
- **Alerts**: Deny rate spike (> 3σ from baseline), OPA unavailability > 30s, PII detection false negative rate increase

### Dependencies
- **Depends on**: Identity & Auth Service (46) for principal attributes, OPA engine (internal), Redis Cache Layer (57)
- **Depended on by**: Context Assembler (23 — consumes ACL-trimmed documents), Synthesis/Critic (22 — receives policy-cleared evidence), ALL components that handle content

### Evolution Path
- **Phase 1**: Basic RBAC with hardcoded rules, pre-retrieval checks only
- **Phase 2**: OPA Rego policies, post-retrieval ACL trimming, basic PII masking
- **Phase 3**: ABAC with attribute-based rules, decision caching, pre-delivery content check
- **Phase 4**: ML-based content leak detection (embedding similarity to denied docs), dynamic data masking
- **Phase 5**: Federated policies across organizations (policy federation via A2A), real-time policy simulation ("what would this principal see?")

---

## Component 22: Synthesis/Critic Agent

### What It Is
The service that produces grounded, evidence-backed responses from token-budgeted evidence packs. It implements a Planner-Scorer hybrid pattern: the Synthesizer generates a response; the Critic verifies every claim against the evidence; unsupported claims trigger regeneration with stricter grounding. This adversarial loop produces higher-quality, lower-hallucination outputs than single-pass generation.

### How It Works
The Synthesis/Critic Agent receives a typed Evidence Pack from the Context Assembler containing: ranked documents with citations, graph traversal results, and a structured query plan with the original user intent.

1. **Synthesizer Phase**: The Synthesizer (LLM call with system prompt enforcing evidence-grounding) generates a response that answers the user query using ONLY the evidence in the pack. The system prompt explicitly instructs: "You may ONLY use information from the provided evidence pack. If the evidence is insufficient to answer fully, state what is known and what is unknown. Cite sources for every factual claim."

2. **Claim Extraction**: The response is parsed into individual factual claims. Each claim is tagged with its source pointer (which document/section/paragraph supports it). Claims without source pointers are flagged for verification.

3. **Critic Phase**: The Critic (separate LLM call with a different model for adversarial diversity) evaluates each claim against its purported source. Verdict: SUPPORTED (source explicitly confirms the claim), REFUTED (source contradicts), UNSUPPORTED (source doesn't address), PARTIAL (source partially supports but claim overstates).

4. **Regeneration Loop**: If any claim is REFUTED or UNSUPPORTED, the response is regenerated with stricter grounding instructions and the Critic's feedback. Maximum 2 regeneration attempts (cost control). If after 2 attempts unsupported claims remain, they are flagged in the response: "[UNSUPPORTED: This claim could not be verified against the provided evidence.]"

5. **Confidence Calibration**: Each claim receives a confidence score based on: source authority (0-1), evidence directness (is the source directly stating this, or is it inferred?), and Critic verdict. The overall response confidence is the weighted average.

### What Value It Brings
- **Hallucination reduction**: The Critic catches claims the Synthesizer invents — before the user sees them
- **Evidence grounding**: Every factual claim has a citation to a specific source document
- **Honest uncertainty**: When evidence is insufficient, the response says so — rather than fabricating plausible-sounding filler
- **Quality improvement through adversarial feedback**: The regeneration loop produces measurably better responses than single-pass generation

### Technical Implementation
- **Language**: Python 3.12+ with LangGraph for the synthesis-critic loop
- **Models**: Synthesizer: Claude Sonnet (high-quality generation). Critic: GPT-4o (adversarial diversity — different architecture, different failure modes)
- **Claim extraction**: Instructor library for structured output — claims extracted as typed objects with source pointers
- **Regeneration**: LangGraph conditional edge — if unsupported_claims > 0 and retry_count < 2, loop back to Synthesizer
- **Response format**: Structured JSON: { answer: string, claims: [{ text, source_citation, verdict, confidence }], overall_confidence: number, citations: [{ text, source_uri, relevance }] }

### Alternatives Considered
1. **Single-pass generation (no critic)**: Faster (1 LLM call vs 2-4) but 2-3x higher hallucination rate on enterprise data. Rejected because groundedness is a non-negotiable metric.
2. **Critic-only (LLM judges its own output)**: Self-evaluation bias — the same model that hallucinated a claim is unlikely to catch its own error. Needs a different model for adversarial diversity.
3. **Human review for every response**: Gold standard for accuracy but doesn't scale to 1000+ queries/day. Used as escalation for low-confidence responses.

### Why Alternatives Are Discouraged
The Planner-Scorer hybrid is chosen because: (a) adversarial diversity (different models for generation and criticism) catches hallucinations that self-review misses, (b) the regeneration loop is cost-controlled (max 2 retries) while measurably improving quality, (c) structured claim extraction with source pointers enables automated evaluation, (d) confidence calibration gives users transparency into answer reliability.

### Failure Modes
1. **Critic and Synthesizer both hallucinate consistently**: Unlikely with different model architectures, but monitored via evaluation pipeline; detected when human acceptance rate drops
2. **Regeneration loop max retries exceeded**: Response delivered with unsupported claims flagged; triggers evaluation pipeline review for quality degradation
3. **Critic is overly strict (flags stylistic paraphrasing as UNSUPPORTED)**: Calibration — Critic threshold tuned against human-labeled dataset; known limitation from 2026 ACM CHIIR research (LLM-as-Judge flags stylistic differences as errors)

### Observability
- **Metrics**: synthesis_latency_p95, regeneration_rate, unsupported_claim_rate, confidence_distribution, human_acceptance_rate
- **Traces**: Synthesizer span + Critic span per generation attempt; regeneration loop iterations in span attributes
- **Alerts**: Regeneration rate > 30%, unsupported claim rate > 10%, human acceptance rate < 80%

### Dependencies
- **Depends on**: Context Assembler (23) for evidence packs, Policy Agent (21) for content checks
- **Depended on by**: All domain agents (8-14) — every agent's final output passes through Synthesis/Critic

### Evolution Path
- **Phase 1**: Single-pass generation, basic citations, no critic
- **Phase 2**: Critic with supported/unsupported verdicts, 1 regeneration attempt, confidence scores
- **Phase 3**: Adversarial diversity (different models), calibrated confidence, 2 regeneration attempts
- **Phase 4**: Learned critic thresholds per query type, adaptive regeneration based on query criticality
- **Phase 5**: Real-time human-in-the-loop for high-stakes responses (financial, legal, safety-critical)

---

## Component 23: Context Assembler

### What It Is
The 8-stage pipeline that transforms raw retrieval results into a token-budgeted, deduplicated, gap-repaired, structured Evidence Pack. It is the bridge between "here are 50 relevant documents" and "here is a coherent, citable context ready for synthesis."

### How It Works
The Context Assembler implements the following pipeline:

1. **Intent Analysis** (< 20ms): Receives the structured retrieval plan from the Planner. Confirms the intent classification and required context shape (what types of evidence are needed, what format, what budget).

2. **Query Rewriting** (< 50ms): Generates 3-5 semantically varied rewrites of the original query to improve recall diversity. Each rewrite targets a different retrieval strategy.

3. **Parallel Retrieval** (100-300ms): Dispatches all strategy queries to the Retrieval Strategist. Results stream back asynchronously.

4. **RRF Fusion** (< 30ms): Fuses ranked results from all strategies using Reciprocal Rank Fusion with source authority weighting. Produces a unified ranked list.

5. **Cross-Encoder Reranking** (50-150ms): Precision boost — reranks the top-50 fused candidates with a cross-encoder model for relevance to the original query.

6. **Gap-Aware Assembly** (50-100ms): AdaGATE-inspired gap detection. Analyzes the reranked candidate set for information gaps — entities mentioned but not explained, relationships implied but not documented, facts asserted but not sourced. Fires gap-anchored micro-queries to fill these gaps. Scores replacements by utility (gap_coverage + corroboration - redundancy). Replaces lowest-utility candidates with gap-filling candidates. This is "replace, don't expand" — stays within token budget.

7. **Token Budget Audit** (< 10ms, MUST PASS): Counts total tokens across all selected documents. If over budget: (a) trim lowest-utility documents until within budget, (b) if trimming would remove critical evidence, flag for budget expansion. If under budget: consider expanding with lower-ranked but relevant candidates.

8. **Structured Evidence Pack** (< 10ms): Assembles the final evidence pack — a typed structure with: ranked documents (with metadata, citations, relevance scores), graph traversal results (structured as nodes + edges), analytical results (tables, aggregates), identified gaps (for the Synthesis/Critic to acknowledge), and a budget report (tokens used, documents included, documents trimmed with reasons).

### What Value It Brings
- **Token efficiency**: Delivers the most relevant evidence within a strict token budget — 30% lower token usage than naive top-K retrieval (per Glean benchmarks)
- **Gap awareness**: Detects and repairs information gaps BEFORE synthesis — the Synthesizer doesn't have to guess what's missing
- **Structure preserves meaning**: A typed evidence pack (documents, graph results, analytics separated) preserves the structure of enterprise data — unlike a flat text dump
- **Budget audit as a CI/CD gate**: Every evidence pack is audited for token usage — no unbounded context windows

### Technical Implementation
- **Language**: Rust (pipeline orchestration — latency-critical path) + Python (gap analysis — ML/NLP)
- **Pipeline**: Event-driven with backpressure — each stage signals downstream readiness; slow stages buffer; timeout per stage triggers partial assembly
- **Gap detection**: Fine-tuned model that classifies evidence gaps: MISSING_ENTITY, MISSING_RELATIONSHIP, MISSING_ATTRIBUTE, INSUFFICIENT_DETAIL
- **Budget**: Configurable per query type — 4K tokens for simple queries, 8K for complex, 16K for deep analysis. Budget utilization tracked via OpenTelemetry.
- **Deduplication**: Hash-based exact dedup + MinHash near-dedup (Jaccard similarity > 0.85 → dedup, keep higher-authority version)

### Alternatives Considered
1. **Naive top-K (no pipeline)**: Fastest but wasteful — redundant documents, missed gaps, no budget control. 30-50% of tokens wasted on duplicate or irrelevant content.
2. **LLM-based context selection**: "Ask the LLM to pick the best documents." Unbounded cost (processing all candidates), sequential (can't parallelize), can hallucinate relevance.
3. **Static prompt template**: Pre-defined context structure per query type. Rigid — can't adapt to novel queries or unexpected evidence.

### Why Alternatives Are Discouraged
The 8-stage pipeline is chosen because enterprise context assembly has hard constraints that naive approaches ignore: (a) budget limits (LLM context windows are finite and expensive), (b) evidence diversity (need documents + graph data + analytics — not just documents), (c) structure preservation (a table shouldn't be flattened into paragraphs), (d) gap awareness (what's missing is as important as what's present). AdaGATE research (2026) validates the gap-aware approach — better answer quality with fewer tokens.

### Failure Modes
1. **Pipeline stage timeout**: Stage returns partial results; downstream stages operate on available data; timeout indicator propagated to evidence pack
2. **Budget audit fails (token count over limit after assembly)**: Emergency trim — remove lowest-utility documents until within budget; if critical evidence removed, flag in evidence pack
3. **Gap analysis finds too many gaps**: Addresses high-priority gaps (entity/relationship level) within budget; low-priority gaps listed for the Synthesizer to acknowledge
4. **All stages succeed but evidence quality is low**: Quality score in evidence pack metadata; Synthesizer can request re-retrieval with modified parameters

### Observability
- **Metrics**: per_stage_latency_p95, documents_ingested, documents_retained, token_utilization_p50, gap_detection_rate, dedup_rate
- **Traces**: Span per stage with attributes: documents_in, documents_out, tokens, latency, timeout (if any)
- **Alerts**: Token utilization > 95% (budget too tight), dedup > 50% (too much redundant content), any stage timeout rate > 10%

### Dependencies
- **Depends on**: Planner/Router (16) for execution plan, Retrieval Strategist (17) for candidate documents, Policy Agent (21) for ACL-trimmed documents
- **Depended on by**: Synthesis/Critic Agent (22) — consumes evidence packs

### Evolution Path
- **Phase 1**: Simple RRF fusion + top-K selection, no gap analysis, basic dedup
- **Phase 2**: 8-stage pipeline, gap detection, token budget audit, structured evidence packs
- **Phase 3**: AdaGATE gap repair (replace, don't expand), learned utility scoring per query type
- **Phase 4**: Adaptive budget allocation per query complexity, predictive pre-assembly for frequent query patterns
- **Phase 5**: Cross-region assembly (assemble evidence from nearest fabric region for latency, merge cross-region for completeness)

---

## Component 24: Workflow Engine (Temporal)

### What It Is
The durable execution engine that runs long-lived, multi-step agent workflows with checkpointing, retry policies, compensation logic, and human-in-the-loop approval gates. Built on Temporal — workflows survive service restarts, infrastructure failures, and deployment rollbacks.

### How It Works
Temporal provides the execution substrate for all stateful agent workflows. Each domain agent's workflow (incident investigation, architecture impact analysis, drift detection) is defined as a Temporal workflow with activities for each step.

Workflow execution: (a) the domain agent starts a workflow via Temporal SDK, (b) Temporal persists the workflow state and dispatches activities to workers, (c) each activity has a configured retry policy (exponential backoff, max attempts), timeout (activity must complete or heartbeat within N seconds), and heartbeat (long-running activities report progress), (d) workflow state is checkpointed after each activity — if a worker crashes, the workflow resumes from the last checkpoint on another worker, (e) human-in-the-loop gates use Temporal's signal/query pattern — workflow waits for an external signal (approval) before continuing.

Key Temporal primitives used: Workflows (long-running business logic), Activities (discrete steps with retry/timeout), Signals (external events — "approval granted"), Queries (read workflow state without modifying it), Child Workflows (compose workflows — investigation spawns sub-investigations per service).

### What Value It Brings
- **Durable execution**: Workflows survive ANY failure — process crash, node restart, Kubernetes reschedule, deployment. The workflow resumes exactly where it stopped.
- **Built-in retry and timeout**: Every activity gets configurable retry policies without application code
- **Visibility**: Temporal UI shows every workflow execution, activity status, input/output, and failure reason — operational visibility without building custom dashboards
- **Human-in-the-loop**: Temporal's signal pattern elegantly handles approval gates — workflow waits efficiently (no polling) for human action

### Technical Implementation
- **Technology**: Temporal Server (self-hosted on Kubernetes) + Temporal SDK (Go for worker, Python for workflow definitions)
- **Worker deployment**: Per-agent worker pools; GPU workers for LLM activities; standard workers for API calls
- **Retry policies**: Default — initial interval 1s, backoff coefficient 2.0, max interval 100s, max attempts 5. Critical activities — max attempts 10.
- **Timeouts**: Activity timeout: 30s (simple API calls) to 300s (complex LLM reasoning). Workflow timeout: 1 hour (most workflows) to 24 hours (human-in-the-loop investigations).
- **Persistence**: Temporal stores workflow state in MySQL/PostgreSQL; supports multi-region replication for disaster recovery

### Alternatives Considered
1. **AWS Step Functions / Azure Durable Functions**: Managed, no ops, but vendor-locked, limited SDK language support, weaker visibility tooling
2. **Camunda / Zeebe**: Excellent for BPMN workflows but designed for business process automation, not AI agent workflows; heavier, more complex
3. **Custom workflow engine (Redis/Kafka + application code)**: Full control but building retry, timeout, checkpointing, and visibility from scratch is a massive engineering investment

### Why Alternatives Are Discouraged
Temporal is chosen because: (a) purpose-built for durable execution with 7+ years of production use at Uber, Netflix, Snap, Stripe (as Cadence, its predecessor), (b) SDKs in Go, Python, Java, TypeScript — covers all our stack languages, (c) built-in visibility UI eliminates the need for custom workflow monitoring, (d) open-source with enterprise support, (e) supports the human-in-the-loop pattern natively via signals — this is critical for our Supervised autonomy level.

### Failure Modes
1. **Temporal Server unavailable**: Workers continue executing current activities but can't start new workflows or checkpoint progress. On recovery, workflows resume from last checkpoint. In-flight activities that complete before recovery may be replayed — activities MUST be idempotent.
2. **Workflow non-determinism (replay fails)**: Temporal detects non-deterministic workflow code via replay testing. Workflow must use Temporal APIs for random, time, and external calls. CI/CD pipeline runs replay tests on workflow code changes.
3. **Activity worker pool exhausted**: Backpressure — workflows queue waiting for worker slots; alert if queue depth > 100
4. **Workflow timeout before completion**: Workflow returns partial results with timeout indicator; caller can start a new workflow to continue

### Observability
- **Metrics**: workflow_start_rate, workflow_completion_rate, workflow_failure_rate, activity_retry_rate, workflow_execution_time_p95, worker_pool_utilization
- **Traces**: Temporal workflow span as parent of all activity spans; full visibility via Temporal UI
- **Alerts**: Workflow failure rate > 5%, worker pool utilization > 80%, Temporal Server lag > 1 minute

### Dependencies
- **Depends on**: Temporal Server (Component 56), PostgreSQL (for persistence)
- **Depended on by**: ALL domain agents (Components 8-14) for stateful workflows, Planner/Router (16) for durable execution plans

### Evolution Path
- **Phase 1**: Basic Temporal deployment, simple sequential workflows, default retry policies
- **Phase 2**: Human-in-the-loop signals, child workflows for complex investigations, custom activity timeouts
- **Phase 3**: Multi-region Temporal with cross-region workflow failover, workflow versioning for safe deployment
- **Phase 4**: Workflow analytics — optimize retry policies from historical data, predict workflow completion time
- **Phase 5**: Cross-org workflow federation (workflow spans multiple organizations via A2A)
