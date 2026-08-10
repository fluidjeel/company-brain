# 07 — Cross-Cutting Concerns

## Overview

Cross-cutting concerns span all six planes — deployment infrastructure, event bus, workflow engine, caching, MCP gateway, and A2A agent registry. These are the platform's "circulatory system" — they connect everything.

This section has **six components**.

---

## Component 54: Kubernetes Deployment

### What It Is
The Kubernetes-based deployment topology for all platform services. Defines namespaces, autoscaling, pod disruption budgets, node pools, and service mesh configuration.

### How It Works
The platform runs on a multi-AZ Kubernetes cluster with four node pools: (1) General — API Gateway, domain agents, standard services (HPA: 2-10 replicas), (2) GPU — LLM inference (vLLM on NVIDIA T4/L4), (3) Memory-Optimized — Neo4j, OpenSearch, Kafka (high-memory workloads), (4) Spot — ingestion workers, batch processing (cost-optimized, fault-tolerant via Temporal retries).

Service mesh (Istio) provides mTLS for all pod-to-pod communication. Network policies restrict cross-namespace traffic: only the API Gateway namespace can receive external traffic; domain agents can only talk to enterprise cognition services; knowledge fabric can only be accessed by cognition services.

Autoscaling: HPA (CPU/memory) for stateless services, KEDA (Kafka consumer lag) for event-driven workers, GPU node autoscaler with warm pool for LLM workloads (keep 2 GPUs warm to avoid cold-start).

### What Value It Brings
Separation of planes into namespaces with network policies enforces the architectural boundaries at the infrastructure level. Multi-AZ with PDBs ensures availability during node failures and zone outages. GPU node pool ensures LLM inference has dedicated compute.

### Technical Implementation
- **Kubernetes**: v1.29+ with containerd runtime
- **Node pools**: General (c5.2xlarge equivalent), GPU (g5.2xlarge with T4), Memory (r5.4xlarge), Spot (any, spot instances)
- **Service mesh**: Istio with mTLS, circuit breaking, retry policies
- **GitOps**: Flux CD — all Kubernetes manifests in Git, synced automatically
- **Secrets**: External Secrets Operator → AWS Secrets Manager / HashiCorp Vault

### Dependencies, Evolution Path
Evolution from single-AZ → multi-AZ → multi-region → edge (Cloudflare Workers for experience plane) + regional (compute) + global (knowledge fabric replication).

---

## Component 55: Kafka Event Bus

### What It Is
The Apache Kafka cluster that serves as the platform's central nervous system — connecting connectors to ingestion pipelines, publishing source update events for cache invalidation, delivering notifications, and streaming audit events.

### How It Works
Kafka 3.7+ cluster (3 brokers minimum, 5 for production). Topic taxonomy: raw.* (raw ingested data from connectors), processed.* (processed Knowledge Units), events.source.update (source change events for cache invalidation), events.platform.notification (notification events), events.platform.audit (audit events), events.platform.drift (drift detection events).

Partitioning: tenant_id for isolation, source_type for ingestion parallelism. Retention: 7 days for raw topics (replayable from source systems if needed), 30 days for events, infinite for audit (compacted). Schema registry (Confluent or Apicurio) with Avro for all messages — schema evolution enforced.

### What Value It Brings
Decouples producers from consumers — connectors don't know about ingestion workers, agents don't know about notification delivery. Enables replay for recovery. Provides backpressure (consumer lag buffers during load spikes).

### Technical Implementation
- **Kafka 3.7+**: 5-broker cluster, multi-AZ, rack-aware replication (RF=3)
- **Schema registry**: Apicurio Registry (Apache 2.0) with Avro schemas
- **Monitoring**: Kafka Lag Exporter → Prometheus; Burrow for consumer group health
- **Security**: mTLS for broker-client, SASL/SCRAM for auth, ACLs for topic access

### Failure Modes, Dependencies, Evolution Path
Key dependency for ALL event-driven components. Evolution from single cluster → multi-region with MirrorMaker 2 → hierarchical topics with tiered storage.

---

## Component 56: Temporal Workflow Engine

### What It Is
The Temporal Server deployment that executes durable, long-running agent workflows. Every stateful agent operation — incident investigation, impact analysis, drift detection — runs as a Temporal workflow that survives restarts, failures, and deployments.

### How It Works
Temporal Server deployed on Kubernetes with MySQL/PostgreSQL backend for persistence. Workers per agent type consume activity tasks from task queues. Workflow definitions in Python (Temporal SDK). Each workflow step is an Activity with: retry policy (exponential backoff, max attempts), timeout (step must complete or heartbeat), heartbeat (long steps report progress). Checkpointing after each activity — if worker crashes, workflow resumes from last checkpoint on another worker.

### What Value It Brings
Durable execution removes failure-handling code from application logic. Visibility UI shows all workflows. Human-in-the-loop via Temporal signals — workflows wait efficiently for approvals.

### Technical Implementation
- **Temporal Server**: v1.23+ on Kubernetes, MySQL 8.0 persistence
- **Workers**: Per-agent-type worker pools; GPU workers for LLM activities
- **Task queues**: Per-agent-type queues for isolation
- **Visibility**: Temporal UI + Elasticsearch advanced visibility

### Dependencies, Evolution Path
Depended on by ALL domain agents and Planner/Router. Evolution from single cluster → multi-region failover → cross-org federation.

---

## Component 57: Redis Cache Layer

### What It Is
The centralized caching infrastructure providing sub-millisecond data access for Mini-Memory, policy decisions, graph traversal results, rate limiting, and feature storage.

### How It Works
Redis 7.x cluster mode (3+ shards, each with replica) with RedisJSON, RediSearch, and RedisTimeSeries modules. Logical database separation by use case: DB0 = Mini-Memory (per-agent), DB1 = policy decisions, DB2 = graph traversal cache, DB3 = rate limiting, DB4 = feature store, DB5 = general cache.

Key strategy: hierarchical with colons — `tenant:{id}:agent:{type}:session:{id}:messages`. TTL per key type; default TTL depends on use case. Invalidation: explicit on source update events (Kafka consumer removes stale keys), TTL-based passive cleanup. Max memory: configurable per database; eviction policy = allkeys-lru.

### What Value It Brings
10-100x latency reduction for cached data vs. recomputing or re-retrieving. Without caching, every follow-up query would re-traverse the entire retrieval pipeline.

### Technical Implementation
- **Redis 7.x**: Cluster mode, 3+ shards, TLS encryption
- **Modules**: RedisJSON (structured data), RediSearch (indexed queries), RedisTimeSeries (rate limit counters)
- **High availability**: Redis Sentinel for failover; automatic replica promotion
- **Backup**: RDB snapshots every 6 hours + AOF for point-in-time recovery

### Failure Modes, Dependencies, Evolution Path
Depended on by: Mini-Memory (15), Policy Agent (21), Graph Reasoner (18), API Gateway (4). Evolution: single instance → sentinel → cluster → multi-region with CRDTs.

---

## Component 58: MCP Gateway

### What It Is
The centralized administration, security, and observability layer for all MCP tool access. External AI clients connect through the MCP Gateway — not directly to internal services.

### How It Works
The MCP Gateway is the production deployment of the MCP Server (Component 5). It provides: tool registry (which tools are available, their schemas, rate limits), OAuth2 authentication (with PKCE) for external AI clients, prompt injection detection (input validation), rate limiting and quotas per client, usage dashboards (which tools are most used, by which clients, at what cost), and audit logging for all tool invocations.

### Technical Implementation
- Deployed as a Kubernetes service behind the API Gateway
- Tool registry stored in Git, hot-reloaded
- Rate limiting via Redis counters
- Usage analytics in ClickHouse
- See Component 5 (MCP Server) for detailed tool definitions

### Dependencies, Evolution Path
Evolution from single gateway → multi-region gateways → cross-org MCP federation via A2A.

---

## Component 59: A2A Agent Registry

### What It Is
The Agent-to-Agent (A2A) protocol implementation for the platform — enabling domain agents to discover each other, negotiate capabilities, and delegate tasks. Implements the Linux Foundation A2A v1.0 specification.

### How It Works
Each domain agent publishes an Agent Card (JSON with JWS signature per RFC 7515) to the Agent Registry. The Agent Card describes: agent identity, capabilities, supported tasks, input/output schemas, endpoint URL, authentication requirements, and version. Other agents query the registry to discover available agents and their capabilities.

Agent discovery flow: Agent A → Registry: "find agents capable of architecture_impact_analysis" → Registry returns Agent Cards for matching agents → Agent A delegates task to Agent B via A2A protocol (task-oriented messaging with streaming). The registry supports version negotiation (A2A-Version header) for backward-compatible upgrades.

### What Value It Brings
Enables the internal agent mesh — agents discover and delegate to each other without hardcoded service discovery. Standard protocol ensures interoperability even if agents are built on different frameworks (LangGraph, Google ADK, CrewAI).

### Technical Implementation
- **Specification**: A2A v1.0 (Linux Foundation)
- **Agent Cards**: JSON + JWS (RFC 7515) with JSON Canonicalization (RFC 8785)
- **Auth**: OAuth 2.0 with Device Code flow and PKCE
- **Multi-tenancy**: Native tenant field in Agent Card — one endpoint serves multiple agents
- **SDKs**: Python, JavaScript, Java, Go, .NET (A2A-provided)

### Dependencies, Evolution Path
Depended on by: ALL domain agents (for inter-agent discovery). Evolution from internal-only → cross-team → cross-org federation → public agent marketplace.
