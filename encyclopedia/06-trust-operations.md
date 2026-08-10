# 06 — Trust & Operations Plane

## Overview

The Trust & Operations Plane provides governance, security, observability, evaluation, and audit spanning all other planes. Trust by construction — every component in every other plane depends on services in this plane for authorization, observability, and compliance.

This plane has **eight components**.

---

## Component 46: Identity & Auth Service

### What It Is
The centralized authentication and identity management service. Handles SSO (OAuth2/OIDC), service accounts (client credentials + mTLS), token propagation across services, and principal attribute resolution for policy evaluation. Every request to the platform, from any surface, is authenticated here.

### How It Works
The Identity Service integrates with the enterprise identity provider (Okta, Azure AD, Google Workspace, or custom OIDC provider). It acts as an OAuth2 Authorization Server: issues access tokens (JWT, RS256-signed, 1-hour expiry) and refresh tokens (opaque, 30-day expiry). Service-to-service authentication uses mTLS with short-lived client certificates (24-hour validity, auto-rotated via SPIFFE/SPIRE).

Token propagation: When a user authenticates, the Identity Service issues a JWT containing: sub (user ID), roles (developer, architect, sre, admin), clearance_level (L1-L5), tenant_id, and allowed_scopes. This JWT is passed through every service call in the Authorization header. Each service validates the JWT locally using the Identity Service's public JWKS endpoint (cached with 5-minute TTL).

Principal attribute resolution: When the Policy Agent needs user attributes (team membership, clearance level, project assignments), it queries the Identity Service's `/userinfo` endpoint. These attributes drive ABAC policy decisions.

### What Value It Brings
Single authentication point — no service implements its own auth. Token propagation enables end-to-end principal tracking. Local JWT validation avoids auth-service call on every request. mTLS for service-to-service prevents token theft.

### Technical Implementation
- **Identity provider integration**: OAuth2/OIDC with Okta, Azure AD, Google Workspace, or custom provider
- **Token format**: JWT (RS256), 1-hour access token + 30-day refresh token
- **Service auth**: mTLS with SPIFFE/SPIRE for certificate lifecycle management
- **JWKS endpoint**: Public key endpoint for local JWT validation; cached per service with 5-min TTL
- **Performance**: Token validation < 5ms (local, cached JWKS); userinfo query < 20ms

### Alternatives Considered
**Keycloak**: Open-source IAM, feature-rich, but operational overhead to run at scale. **AWS Cognito**: Managed but vendor-locked, limited customization. **Custom auth service**: Full control but massive security risk — don't build your own auth.

### Why OAuth2/OIDC + SPIFFE
Industry-standard protocols. OAuth2/OIDC is universally supported by identity providers. SPIFFE/SPIRE is the CNCF standard for service identity. JWT enables local validation with no auth-service dependency at request time.

### Failure Modes
Auth service unavailable → existing valid JWTs continue working (1-hour window); new auth requests fail with 503. JWKS cache stale → services fall back to auth service for validation. Token signing key compromised → key rotation via JWKS endpoint; existing tokens invalidated.

### Dependencies, Evolution Path
Depended on by: EVERY component that receives requests. Evolution from basic OAuth2 → mTLS → SPIFFE → passwordless/WebAuthn → continuous auth (behavior-based re-authentication).

---

## Component 47: Policy Engine (OPA/Cedar)

### What It Is
The policy evaluation service that enforces authorization rules at every level — who can query what, which documents they can see, and what actions they can take. Uses Open Policy Agent (OPA) with Rego policy language as primary engine and AWS Cedar as alternative for attribute-based policies.

### How It Works
Policies are written in Rego and stored in Git as code. CI/CD pipeline validates syntax, runs unit tests, and deploys to OPA instances. OPA runs as a sidecar alongside the Policy Agent (Component 21), Context Assembler (23), and Synthesis/Critic (22). Policy evaluation is local (sidecar) — no network call, sub-5ms latency.

Three policy tiers: (1) Access policies — who can use which agent/API, (2) Content policies — which documents a principal can see (ACL trimming), (3) Action policies — what actions an agent can take autonomously vs. requires approval.

### What Value It Brings
Policy-as-code means policies are versioned, reviewed, tested, and deployed. Sidecar deployment means sub-5ms policy evaluation with no external dependency. Decoupling policy from application code means policy changes don't require application redeployment.

### Technical Implementation
- **OPA**: v1.x with Rego; sidecar deployment on Kubernetes
- **Cedar**: AWS Cedar SDK for ABAC-heavy policies; evaluated in-process
- **Policy storage**: Git repository; CI/CD pipeline with OPA test framework
- **Decision cache**: Redis with policy-version-aware keys; invalidation on policy update
- **Performance**: Policy evaluation < 5ms (cached), < 20ms (uncached)

### Alternatives Considered
**Casbin**: Simpler, Golang-native, but less expressive policy language. **OpenFGA**: Zanzibar-based, excellent for relationship-based auth, but requires dedicated infrastructure. **Hardcoded auth rules**: Fastest but can't evolve without code changes — defeats the purpose.

### Why OPA + Cedar
OPA is the CNCF standard for policy evaluation with a decade of production use. Rego is purpose-built for policy. Cedar adds ABAC capabilities. Both are open-source with strong communities.

### Failure Modes
OPA sidecar unavailable → Policy Agent fails CLOSED (all access denied) — security-first. Policy update introduces regression → CI/CD tests catch; canary deployment limits blast radius; rollback via Git revert. Decision cache serves stale decision → policy version in cache key; version change auto-invalidates.

### Dependencies, Evolution Path
Depended on by: Policy Agent (21), all authorization decisions. Evolution from RBAC → RBAC+ABAC → relationship-based (ReBAC) → risk-adaptive policies.

---

## Component 48: Retrieval-Time ACL Filter

### What It Is
The mechanism that enforces document-level access control during retrieval. After the Retrieval Strategist finds candidate documents, the ACL Filter evaluates each document's permissions against the requesting principal — removing unauthorized documents BEFORE the LLM sees them. This is the cardinal security rule of the entire platform.

### How It Works
The ACL Filter operates as a stage within the Context Assembler pipeline, after RRF Fusion and before Token Budget Audit. For each candidate document, it: (1) extracts the document's ACL from the Metadata Store, (2) evaluates the principal's identity (role, clearance, team, tenant) against the ACL via the Policy Agent, (3) classifies each document: ALLOW, DENY, or MASK (allow but redact PII/confidential fields), (4) removes DENY documents, applies MASK transformation to MASK documents, and passes ALLOW documents unchanged.

Cache segregation: retrieval caches are partitioned by principal clearance level. A developer (L2 clearance) and an architect (L4 clearance) querying the same thing hit different cache partitions — preventing cross-clearance leakage through cache timing.

### What Value It Brings
The single most important security mechanism in the platform. Without it, the LLM could see unauthorized documents and leak content through paraphrasing, translation, summarization, or prompt injection. The LLM is an uncontrolled information channel — ACL trimming MUST happen before the LLM context window receives data.

### Technical Implementation
- **Location**: Context Assembler pipeline, between RRF Fusion and Token Budget Audit
- **Evaluation**: Per-document via Policy Agent (OPA sidecar)
- **Classification**: ALLOW (pass), DENY (remove), MASK (redact fields, pass)
- **Cache segregation**: Per-clearance-level Redis partitions
- **Performance**: < 20ms for 10-document batch (parallel evaluation)

### Alternatives Considered
**Post-LLM filtering (scan output for secrets)**: Fundamentally unsafe — the LLM already saw the content and can leak it. **Trust the LLM to self-censor**: Even more unsafe — LLMs are probabilistic, not deterministic security controls. **Application-level only (API Gateway)**: Can control who accesses the platform but not which documents they see.

### Failure Modes, Dependencies, Evolution Path
See Policy Agent (Component 21) — ACL Filter is the enforcement arm of the Policy Agent's decisions.

---

## Component 49: Data Masking Service

### What It Is
The service that detects and redacts sensitive information (PII, secrets, confidential business data) from documents before they reach the LLM. Operates on the MASK classification from the ACL Filter.

### How It Works
The Data Masking Service uses Microsoft Presidio for structured PII detection (credit card numbers, SSNs, phone numbers, email addresses) plus custom regex patterns for organization-specific confidential data. It can operate in three modes: REDACT (replace with [REDACTED]), FORMAT-PRESERVING (replace with same-length fake data), or PSEUDONYMIZE (replace with consistent pseudonym for correlation). Mode selection per data type, configurable.

### Technical Implementation
- **PII detection**: Presidio with custom recognizers; regex patterns for org-specific data
- **Modes**: REDACT (default), FORMAT-PRESERVING (for data where length matters), PSEUDONYMIZE (for correlated analysis)
- **Performance**: < 50ms per document

### Dependencies, Evolution Path
Key dependency on Policy Agent (21) for mask/don't-mask decisions. Evolution from regex → ML-based PII detection → context-aware masking (mask differently based on query context).

---

## Component 50: Audit Service

### What It Is
The immutable event logging service that records every significant action in the platform — authentication, authorization, retrieval, policy decisions, agent actions, and human approvals. Provides the evidentiary foundation for compliance, security investigation, and operational forensics.

### How It Works
The Audit Service consumes a dedicated Kafka topic (`platform.audit`). Every auditable component publishes structured audit events with: timestamp (ISO 8601 with microseconds), event_type (enum: auth, policy_decision, retrieval, agent_action, approval, data_access, config_change), principal (user or service ID), action, resource, result (allow/deny/error), metadata (JSON blob with event-specific fields), trace_id, and event_id (UUID for deduplication).

Events are consumed by the Audit Service, validated against the audit schema, and written to an immutable append-only log (PostgreSQL with append-only table, or Kafka with infinite retention for the audit topic). Retention: 7 years minimum (configurable per compliance requirements). Tamper detection: Merkle tree chaining — each event includes hash of previous event; tampering with any event invalidates all subsequent hashes.

### What Value It Brings
Compliance (SOC 2, ISO 27001, GDPR, HIPAA) requires immutable audit trails. Security forensics — "who accessed this document and when?" Operational debugging — "why was this query denied?" Non-repudiation — Merkle tree chaining proves events haven't been tampered with.

### Technical Implementation
- **Storage**: PostgreSQL with append-only table (partitioned by month) + Kafka topic with infinite retention
- **Tamper detection**: SHA-256 Merkle tree chain across events
- **Retention**: 7 years (configurable); automatic archival to cold storage after 1 year
- **Query**: Audit query API with time-range, principal, event_type, and resource filters

### Failure Modes
Audit log write failure → audit events buffered in Kafka; if consumer down > 1 hour, alert triggers. Audit storage full → automatic archival of old partitions; alert if capacity < 10%.

---

## Component 51: Observability Pipeline

### What It Is
The OpenTelemetry + Langfuse-based observability infrastructure that collects, processes, and exposes metrics, traces, and logs from every platform component. Treats the AI platform as a production system — because it IS one.

### How It Works
Every service emits OpenTelemetry spans, metrics, and logs. Spans follow the OTel GenAI semantic conventions: gen_ai.request (parent), gen_ai.retrieval (retrieval steps), gen_ai.inference (LLM calls), gen_ai.content_safety (policy checks). Langfuse extends this for LLM-specific observability — prompt templates, token usage, cost tracking, evaluation scores.

Metrics are scraped by Prometheus, visualized in Grafana dashboards. Logs are structured JSON, aggregated in Loki or OpenSearch. Traces are sampled: 100% for errors and high-latency requests, 10% for normal traffic.

### Technical Implementation
- **Traces**: OpenTelemetry SDKs (Go, Python, TypeScript) + OTLP exporter to collector → Tempo or Jaeger
- **LLM observability**: Langfuse SDK for prompt tracking, token usage, cost attribution
- **Metrics**: Prometheus + Grafana; per-service RED metrics (Rate, Errors, Duration)
- **Logs**: Structured JSON → stdout → Fluentd → Loki/OpenSearch

### What Value It Brings
Without observability, the platform is a black box — you can't debug failures, optimize performance, track costs, or detect drift. Every component's observability section defines what metrics, traces, and alerts it emits. This component is the infrastructure that collects them all.

---

## Component 52: Evaluation Pipeline

### What It Is
The automated quality evaluation system that assesses every agent response for groundedness, faithfulness, citation accuracy, and relevance. Uses LLM-as-Judge with calibrated multi-model consensus. Failing evaluations block CI/CD deployment. This treats evaluation as production infrastructure, not a research exercise.

### How It Works
The Evaluation Pipeline runs asynchronously — it does NOT block response delivery to users. A sample of responses (configurable: 10% baseline + 100% of low-confidence responses) is routed to the evaluation pipeline. Three judge models (Claude Sonnet, GPT-4o, Gemini) independently score each response on: groundedness (are claims traceable to evidence?), faithfulness (does the response accurately represent the evidence?), citation accuracy (do citations point to the correct source?), and relevance (does the response answer the query?).

Scores are aggregated by a Calibrator that computes weighted consensus (judge models weighted by historical agreement with human evaluators) and 95% confidence intervals. If consensus score < 0.85 threshold, the response is flagged for human review. If overall pass rate drops below 90%, CI/CD pipeline blocks deployment.

### What Value It Brings
Without automated evaluation, quality regressions go undetected until users complain. Manual evaluation doesn't scale. Multi-model consensus overcomes single-judge unreliability (55-85% human agreement). CI/CD gates prevent deploying quality regressions.

### Technical Implementation
- **Judge models**: Claude Sonnet, GPT-4o, Gemini — different architectures for adversarial diversity
- **Metrics**: groundedness, faithfulness, citation_accuracy, relevance (0-1 scales)
- **Calibration**: Weighted consensus with 95% CI; weights from historical human agreement
- **Sampling**: 10% baseline + 100% low-confidence; configurable per agent
- **CI/CD gate**: Overall pass rate < 90% → block deployment

### Failure Modes, Dependencies, Evolution Path
Detailed in the Encyclopedia. Key dependency on Synthesis/Critic (22) for evaluation targets. Evolution from single-judge → multi-model consensus → learned calibration weights → predictive quality alerts.

---

## Component 53: Drift Detection Service

### What It Is
The service that continuously monitors for three types of drift: embedding drift (are query/answer embeddings shifting distribution?), retrieval drift (is Recall@k degrading?), and agent behavior drift (are agents selecting different tools, taking longer, or producing lower-confidence outputs?). Detects degradation before users notice.

### How It Works
The Drift Detection Service runs on a schedule (hourly for embedding/retrieval drift, daily for agent behavior drift). It compares current metrics against a 30-day rolling baseline using statistical tests (Kolmogorov-Smirnov for distribution drift, z-score for metric drift). A drift score > threshold triggers investigation: (1) log alert to platform operations, (2) publish event to Notification Service for on-call, (3) if embedding drift detected, compare current embeddings to baseline to identify affected models, (4) if retrieval drift detected, run diagnostic suite to identify which strategies are degrading.

### What Value It Brings
Silent degradation is the worst failure mode — the platform seems to work but produces worse answers over time. Drift detection catches it within hours, not weeks. Provides leading indicators for model updates, index refreshes, and configuration changes.

### Technical Implementation
- **Detection methods**: Kolmogorov-Smirnov test (distribution drift), z-score (metric drift), Isolation Forest (multivariate anomaly)
- **Baseline**: 30-day rolling window with weekly aggregation
- **Schedule**: Embedding/retrieval drift: hourly. Agent behavior drift: daily.
- **Response**: Alert → diagnostic suite → auto-rollback trigger (configurable)

### Failure Modes, Dependencies, Evolution Path
Key dependency on Observability Pipeline (51) for metrics. Evolution from statistical → ML-based → predictive (predict drift before it happens) → autonomous remediation.
