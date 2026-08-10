# 08 — Glossary of Canonical Terminology

This glossary defines the canonical terms used throughout the encyclopedia and the platform. All components, documentation, APIs, and discussions must use these terms consistently. Do not introduce synonymous terms unless a genuinely new concept is being defined.

---

## A

**A2A (Agent-to-Agent) Protocol**: The open standard (Linux Foundation, v1.0) for AI agent interoperability. Agents publish Agent Cards describing their capabilities; other agents discover and delegate tasks via A2A. Complements MCP — MCP connects agents to tools (vertical), A2A connects agents to agents (horizontal). 150+ supporting organizations.

**ABAC (Attribute-Based Access Control)**: Authorization model where access decisions are based on attributes of the principal (clearance level, team, project), the resource (sensitivity, owner, type), and the environment (time, location). Implemented via OPA/Cedar policies.

**ACL (Access Control List)**: Per-document permissions specifying which principals can read, edit, or administer a resource. Mapped from source system permissions during ingestion. Enforced by the Policy Agent at retrieval time.

**Activity (Temporal)**: A discrete, retryable step within a Temporal workflow. Each activity has configured retry policy, timeout, and heartbeat. Examples: retrieve_traces, analyze_graph, synthesize_rca.

**AdaGATE**: A 2026 research framework (arXiv:2605.05245) for gap-aware, token-budgeted evidence assembly. Detects information gaps in retrieved evidence, fires gap-anchored queries, and replaces low-utility evidence with gap-filling evidence. Implemented in the Context Assembler's Stage 6.

**Agent Card**: A JSON document (signed with JWS/RFC 7515) describing an A2A agent's identity, capabilities, supported tasks, input/output schemas, and endpoint. Published to the Agent Registry for discovery.

**AP2 (Agent Payments Protocol)**: A2A extension for agent-driven economic transactions. 60+ supporting financial organizations.

**Assistive (Autonomy Level)**: Agent provides information only. No actions taken. Example: answering a dependency query.

**Audit Trail**: Immutable, append-only log of all significant platform events — authentication, authorization, retrieval, policy decisions, agent actions. Merkle tree chained for tamper detection. 7-year retention.

**Authority Score**: A 0-1 score assigned to each source during ingestion, reflecting its trustworthiness. Official architecture documentation (0.9), personal wiki (0.3), unverified external source (0.1). Used in RRF fusion weighting.

**Autonomous (Autonomy Level)**: Agent executes within pre-approved policy boundaries. No human approval required. Example: nightly architecture drift scan. High-impact autonomous actions require audit.

---

## B

**Backfill**: Full historical re-ingestion of a source system. Triggered by schema changes, model upgrades, or corruption recovery. Uses Kafka compaction for idempotent replay.

**BM25**: The standard lexical (keyword) retrieval algorithm. Computes relevance based on term frequency, inverse document frequency, and field length normalization. Implemented in OpenSearch.

**Blast Radius**: The set of services, capabilities, and teams affected by a change or failure. Computed by the Graph Reasoner via multi-hop dependency traversal.

---

## C

**Cedar**: AWS's open-source policy language for ABAC. Used alongside OPA/Rego for attribute-heavy authorization scenarios.

**Chunking**: The process of dividing ingested documents into retrievable segments. Content-aware strategies per source type: heading-aware for docs, function-level for code, endpoint-level for APIs, time-window for logs, span-path for traces.

**Circuit Breaker**: A resilience pattern — if a service exceeds an error/timeout threshold, the circuit opens and requests are rejected immediately rather than waiting for timeouts. Prevents cascading failures. Implemented in API Gateway and Retrieval Strategist.

**Context Assembler**: The 8-stage pipeline that transforms retrieval results into a token-budgeted, deduplicated, gap-repaired Evidence Pack. Stages: Intent Analysis → Query Rewriting → Parallel Retrieval → RRF Fusion → Cross-Encoder Reranking → Gap-Aware Assembly → Token Budget Audit → Structured Evidence Pack.

**Cross-Encoder Reranker**: A transformer model that scores document-query pairs for relevance by reading both together. More precise but more expensive than bi-encoder retrieval. Used as Stage 5 of context assembly.

**Cypher**: Neo4j's graph query language. Used by the Graph Reasoner for all graph traversals.

---

## D

**Deep Search**: Live query to source systems (Dynatrace, Splunk, Jira, Git) when cached/indexed knowledge is insufficiently fresh. Higher latency but provides real-time data. Triggered by freshness confidence below threshold.

**Delta Sync**: Incremental data synchronization — only changed entities are ingested since the last sync point. Default sync strategy; webhook-triggered for real-time, polling with checkpointing for API-based sources.

**Domain Agent**: A use-case-specific autonomous service in the Domain Intelligence Plane. Owns local Mini-Memory and workflow state. Examples: Architecture Copilot, Incident Investigator.

**Drift Detection**: Continuous monitoring for three types of degradation: embedding drift (distribution shift), retrieval drift (Recall@k degradation), and agent behavior drift (tool selection changes). Statistical tests against 30-day baseline.

---

## E

**Enterprise Brain**: The shared cognition services (Enterprise Cognition Plane) — retrieval, reasoning, orchestration, and policy. The "OS for enterprise intelligence."

**Enterprise Memory**: Long-term organizational memory shared across agents. Knowledge promoted from Mini-Memory after human validation. Available for future queries.

**Evaluation Pipeline**: Automated quality assessment using LLM-as-Judge with calibrated multi-model consensus. Scores groundedness, faithfulness, citation accuracy, and relevance. CI/CD-gated.

**Evidence Pack**: Structured retrieved evidence used for reasoning. Contains ranked documents (with metadata and citations), graph traversal results, analytical results, identified gaps, and budget report. Output of the Context Assembler; input to Synthesis/Critic.

---

## F

**Federated Cognition**: The architectural pattern where domain agents own local context and workflows, while the enterprise brain owns shared reasoning and long-term knowledge. Enables independent scaling, clear governance, and agent isolation.

**Freshness Score**: A 0-1 score indicating how recently a Knowledge Unit was updated or verified. Decays over time; refreshed on source update. Thresholds trigger Deep Search.

**Fusion (RRF)**: Reciprocal Rank Fusion — an algorithm that combines ranked results from multiple retrieval strategies. Score = Σ(1 / (k + rank_i)). k=60 (standard). With source authority weighting.

---

## G

**Graph Reasoner**: The service that executes multi-hop graph traversals against Neo4j. Translates natural language relationship queries into optimized Cypher. Computes blast radius, dependency chains, and ownership propagation.

**Groundedness**: An evaluation metric — are all claims in a response traceable to the provided evidence? Perfect 1.0 Groundedness = zero claims without source support. Non-negotiable metric for high-stakes systems.

**Guided (Autonomy Level)**: Agent suggests actions but does not execute. Human reviews and decides. Example: recommending architecture changes.

---

## H

**Hallucination**: A generated claim not supported by the provided evidence. Detected by the Critic during the verification loop. Flagged for removal or regeneration.

**Harness Paradigm**: The production architecture pattern where an AI system uses structured execution plans, scoped tool access, fresh verify windows, human approval gates, and full audit logging — rather than free-form agent conversations.

**HNSW (Hierarchical Navigable Small World)**: The graph-based approximate nearest neighbor algorithm used by Qdrant for vector similarity search. Balances recall vs. latency via configurable parameters.

---

## I

**Ingestion Pipeline**: The Kafka-based event-driven pipeline that processes raw source data into Knowledge Units. Stages: parse → normalize → chunk → entity extraction → relationship extraction → embedding → indexing → quality scoring → versioning.

**Intent Taxonomy**: The hierarchical classification of query types. architecture_query → impact_analysis, dependency_map, drift_detection. incident_query → root_cause, pattern_match, blast_radius. code_query → symbol_lookup, call_graph, api_usage.

---

## K

**Knowledge Fabric**: The collection of processed enterprise knowledge stores — vector, graph, lexical, document, metadata, feature, and lineage. All knowledge is stored in multiple complementary representations.

**Knowledge Graph**: The Neo4j graph database storing entities and their relationships. Node labels: Service, API, Team, Person, BusinessCapability, Incident, Deployment, Document, etc. Relationship types: DEPENDS_ON, CALLS, OWNS, SUPPORTS, AFFECTED_BY, etc.

**Knowledge Unit (KU)**: The canonical processed knowledge object. Contains: ku_id, source_type, source_uri, version, content (raw + normalized), metadata (title, authors, freshness_score, authority_score, acl), entities[], relationships[], embeddings[], lineage, quality_score. Validated against JSON Schema draft-2020-12.

---

## L

**LLM-as-Judge**: The evaluation methodology where one LLM scores the output of another. Our implementation uses calibrated multi-model consensus — three judges from different providers, weighted aggregation, confidence intervals — to overcome single-judge unreliability.

---

## M

**MCP (Model Context Protocol)**: Anthropic's open protocol (November 2024) for connecting AI agents to tools and data. 97M+ monthly SDK downloads. Our MCP Server exposes enterprise brain tools to any MCP-compatible client.

**Mini-Memory**: Short-lived local memory owned by a single domain agent. Contains: session context, workflow checkpoints, pending approvals, cached evidence. TTL: hours-days. Promotion to Enterprise Memory requires human validation.

**MRR (Mean Reciprocal Rank)**: An evaluation metric for retrieval quality — the average of 1/rank for the first relevant result across queries.

---

## N

**nDCG (Normalized Discounted Cumulative Gain)**: An evaluation metric for ranking quality — measures how well the retrieved results match the ideal ranking, with position-discounted relevance.

---

## O

**OPA (Open Policy Agent)**: The CNCF-standard policy engine. Policies written in Rego language, deployed as sidecars. Evaluates authorization policies with sub-5ms latency.

**OTel (OpenTelemetry)**: The CNCF-standard observability framework. Traces, metrics, and logs emitted by every platform component, collected by the OTel collector, and exported to Tempo/Jaeger, Prometheus, and Loki/OpenSearch.

---

## P

**Planner/Router**: The entry point to the shared brain. Classifies query intent, selects tools, builds structured execution graphs, and manages budget policy. Produces machine-readable plans written to Temporal.

**Policy Agent**: The authorization enforcement service. Evaluates OPA/Cedar policies in three phases: pre-retrieval check, post-retrieval ACL trimming, pre-delivery content check. Never relies on the LLM to hide unauthorized content.

**Precomputed Joins**: Materialized relationship paths in the knowledge graph, refreshed on updates. Common traversals (DEPENDS_ON transitive closure) are computed during ingestion rather than at query time. 30% lower token usage per Glean benchmarks.

**Promotion Gate**: The validation checkpoint for promoting knowledge from Mini-Memory (agent-local, ephemeral) to Enterprise Memory (shared, permanent). Requires human validation of the agent's findings.

---

## Q

**Quality Score**: A 0-1 aggregate score per Knowledge Unit combining: completeness, authority, freshness, and accuracy. Updated on each re-ingestion. Low scores trigger re-processing or human review.

---

## R

**RBAC (Role-Based Access Control)**: Authorization based on principal roles (developer, architect, sre, admin). Implemented as one tier of the Policy Agent's evaluation.

**Recall@k**: An evaluation metric — what fraction of all relevant documents appear in the top-k retrieved results?

**Rego**: The policy language for OPA. Declarative, purpose-built for authorization rules. Policies are code — versioned in Git, tested, and deployed via CI/CD.

**Retrieval Strategist**: The query orchestration service that executes parallel retrieval across 5 strategies (BM25, dense vector, sparse semantic, graph traversal, SQL/analytics), fuses results with RRF + authority weighting, and passes ranked candidates to the Context Assembler.

**RRF (Reciprocal Rank Fusion)**: See Fusion.

---

## S

**Shared Brain**: See Enterprise Brain.

**SPIFFE/SPIRE**: The CNCF standard for service identity. Provides short-lived mTLS certificates for service-to-service authentication. Eliminates long-lived API keys for internal communication.

**Supervised (Autonomy Level)**: Agent executes after human approval. Default autonomy level for all agents. Example: create Jira ticket only after SRE reviews the RCA.

**Synthesis/Critic Agent**: The service that generates grounded responses from evidence packs. Planner-Scorer hybrid: Synthesizer generates, Critic verifies every claim, regeneration loop for unsupported claims.

---

## T

**Temporal**: The durable execution platform for long-running agent workflows. Workflows survive restarts, failures, and deployments. Provides retry, timeout, checkpointing, and human-in-the-loop signals.

**Token Budget**: The per-query allocation of context window tokens for evidence. Enforced by the Context Assembler's Token Budget Audit stage. Configurable per query type: 4K (simple), 8K (complex), 16K (deep analysis).

---

## W

**Workflow (Temporal)**: A durable, long-running agent process defined as Temporal workflow code. Consists of Activities with retry policies and checkpoints. Examples: incident investigation, architecture impact analysis, drift detection.

---

## Z

**Zero-Trust Retrieval**: The security model where no content reaches the LLM without explicit authorization. ACL trimming at the retrieval layer — before context assembly and model inference. The LLM is treated as an uncontrolled information channel.
