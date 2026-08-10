# 02 — Domain Intelligence Plane

## Overview

The Domain Intelligence Plane hosts use-case-specific autonomous agents. Each agent encapsulates domain-specific reasoning and maintains local **Mini-Memory** — session context, workflow checkpoints, pending approvals, and cached evidence. Agents own local context; the Enterprise Cognition Plane owns shared reasoning and long-term knowledge.

This plane has **eight components**: seven domain agents plus the Mini-Memory System shared by all agents.

---

## Component 8: Architecture Copilot Agent

### What It Is
An autonomous agent specialized in software architecture analysis. It answers questions about system dependencies, change impact, architecture drift, and ownership propagation. Its primary users are architects, principal engineers, and platform engineers making structural decisions about the technology estate.

### How It Works
The Architecture Copilot receives queries via the API Gateway from any surface (Web UI, IDE plugin, CLI, MCP client). On receiving a query, it first checks Mini-Memory for cached evidence relevant to the query pattern. If the cache is warm and evidence is fresh (freshness_score > 0.8), it skips expensive retrieval and proceeds directly to synthesis.

If cache is cold or stale, the agent calls the Planner/Router (Component 16) with an `architecture_query` intent. The Planner builds a structured execution plan: typically a graph traversal for dependency mapping, a retrieval fanout for documentation, and optionally an observability query for recent incidents affecting the target service.

The agent receives a token-budgeted Evidence Pack from the Context Assembler (Component 23) and passes it to the Synthesis/Critic Agent (Component 22) to produce a grounded answer. The answer includes: (a) a natural language impact summary, (b) a structured dependency list with relationship types and ownership, (c) affected business capabilities, (d) related incidents, (e) confidence scores per claim, and (f) citations for every assertion.

For autonomous operations (nightly drift scans), the agent runs on a Temporal schedule. It queries the Graph Reasoner for the current architecture state, compares with the previous snapshot, and publishes drift events to the Notification Service if undocumented dependencies or ownership changes are detected.

### What Value It Brings
- **Pre-change impact analysis**: Before modifying any API, the copilot shows exactly what depends on it — preventing breaking changes from reaching production
- **Architecture drift detection**: Undocumented dependencies are detected within 24 hours, not discovered during incidents
- **Ownership propagation**: When a team is reassigned, the copilot identifies every service, API, and document affected by the change
- **Onboarding acceleration**: New architects can query the actual system topology instead of outdated wiki diagrams

### Technical Implementation
- **Language**: Python 3.12+ — chosen for the ML/AI ecosystem (LangGraph, LangChain, instructor library for structured outputs)
- **Orchestration**: LangGraph state graph with checkpointing via Temporal
- **Autonomy**: Default Supervised for change-impact queries (human reviews before action), Autonomous for nightly drift scans (pre-approved policy boundary)
- **Mini-Memory**: Cached dependency graphs (TTL: 1 hour, invalidated on deployment events via Kafka), session conversation context (TTL: 24 hours)
- **Tools used**: search_enterprise_knowledge, analyze_service_impact, trace_business_flow (from Enterprise Cognition Plane)
- **Response format**: Structured JSON with natural language summary, dependency list, capability map, incident list, citations, confidence scores

### Alternatives Considered
1. **Manual architecture reviews (status quo)**: No automation means drift goes undetected for months, reviews are subjective and inconsistent, tribal knowledge is lost when architects leave
2. **Static architecture documentation (Structurizr, C4 plugins)**: Captures intended architecture but not actual state — drift between docs and reality is invisible
3. **APM-based dependency detection (Dynatrace, Datadog)**: Discovers runtime dependencies but not build-time or logical dependencies, misses ownership and capability mapping

### Why Alternatives Are Discouraged
Manual reviews and static docs are necessary but insufficient — they capture intent, not reality. APM tools capture runtime reality but miss the architectural context (why does this dependency exist? who owns it? what capability does it serve?). The Architecture Copilot bridges both worlds: it compares intended architecture (docs, ADRs) with actual state (code, traces) and explains the gaps.

### Failure Modes
1. **Knowledge Graph is stale (last index > 7 days)**: Agent warns user and offers Deep Search path — live queries to source systems instead of indexed graph
2. **Circular dependency detected**: Agent flags the cycle explicitly in the response with a warning — "This analysis may be incomplete due to circular dependency between Service A and Service B"
3. **Service not found in any source**: Agent reports "Unknown service — not found in graph, code, or CMDB. Verify the service name or register it in the service catalog."
4. **Query too broad (would produce > 500 dependency edges)**: Agent asks for narrowing — "This query would return 847 dependencies. Would you like the direct dependencies only, or the top 50 by traffic volume?"

### Observability
- **Metrics**: query_count, cache_hit_rate, drift_detection_events, avg_dependency_depth, confidence_distribution
- **Traces**: Full trace from query receipt through Planner → Retrieval → Graph → Synthesis → Response
- **Alerts**: Cache hit rate < 50%, drift detection finds > 10 undocumented dependencies in one scan

### Dependencies
- **Depends on**: Planner/Router (16), Retrieval Strategist (17), Graph Reasoner (18), Context Assembler (23), Synthesis/Critic (22), Mini-Memory System (15)
- **Depended on by**: Web UI, IDE Plugins, CLI (for architecture queries), Drift Detection Service (53, consumes drift events)

### Evolution Path
- **Phase 1**: Direct dependency mapping (DEPENDS_ON, CALLS), text-based impact analysis
- **Phase 2**: Transitive impact analysis (n-hop traversal), ownership propagation, drift detection
- **Phase 3**: Business capability impact mapping, KPI impact prediction, interactive dependency graphs
- **Phase 4**: Predictive architecture risk scoring ("these 3 services are likely to cause incidents based on change frequency + dependency complexity")
- **Phase 5**: Autonomous architecture optimization suggestions with trade-off analysis

---

## Component 9: Incident Investigator Agent

### What It Is
An autonomous agent specialized in production incident investigation. It correlates traces, logs, deployments, and historical incidents to produce root cause analyses, blast radius assessments, and remediation recommendations. Its primary users are SREs, DevOps engineers, and on-call developers.

### How It Works
The Incident Investigator is triggered by monitoring alerts (PagerDuty webhook, Prometheus AlertManager, or manual invocation). On activation, it retrieves the alert context (service name, symptom, time window, severity) and builds an investigation plan via the Planner/Router.

The investigation follows a structured workflow as a Temporal workflow with human-in-the-loop approval gates:

1. **Triage** (automatic, < 10s): Retrieve recent deployments for the affected service, check for correlated error spikes in traces and logs, query the knowledge graph for direct dependencies. If a recent deployment correlates temporally with the symptom onset, flag as primary hypothesis.

2. **Deep Analysis** (automatic, 10–60s): Fan out to all dependency services — check their health, recent changes, and error patterns. Retrieve similar historical incidents from Enterprise Memory (pattern matching on symptom + service + topology). If the initial hypothesis is insufficient, expand to transitive dependencies.

3. **RCA Synthesis**: The agent produces a structured RCA with: (a) most likely root cause ranked by evidence strength, (b) contributing factors, (c) blast radius (affected services, capabilities, users), (d) timeline of events, (e) recommended remediation with confidence scores.

4. **Approval Gate**: For Supervised actions (default), the RCA is presented to the on-call SRE for review. They can approve, reject, or modify. For Autonomous level (pre-approved for low-severity incidents), the RCA is automatically published and a Jira ticket is created.

5. **Learning**: After resolution, the validated RCA (with human corrections if any) is promoted to Enterprise Memory for future incident pattern matching. This is the knowledge promotion gate — Mini-Memory → Enterprise Memory after validation.

### What Value It Brings
- **MTTR reduction**: Correlating traces, logs, and deployments that would take a human 30+ minutes across 4 tools happens automatically in under 60 seconds
- **Knowledge retention**: Validated RCAs become organizational memory — junior SREs can query past incidents instead of depending on tribal knowledge
- **Consistent investigation quality**: Every incident gets the same thorough investigation workflow, not dependent on which SRE is on-call or how tired they are
- **Automated ticket creation**: RCA → Jira ticket with full context, reducing post-incident administrative burden

### Technical Implementation
- **Language**: Python 3.12+ with Temporal SDK for durable workflow execution
- **Orchestration**: Temporal workflow with activities for each investigation step; workflow survives agent restarts
- **Autonomy**: Default Supervised (RCA requires approval before ticketing). Autonomous for P3/P4 incidents with known patterns (confidence > 0.9). Assistive for P1 incidents (information only, no actions).
- **Mini-Memory**: Investigation state, intermediate findings, hypothesis tracking, pending approvals
- **Tools used**: search_enterprise_knowledge, retrieve_incident_history, analyze_service_impact (from Enterprise Cognition Plane), plus direct Observability Analyst queries for trace/log correlation
- **Response format**: Structured RCA JSON + natural language summary + timeline visualization data + remediation steps

### Alternatives Considered
1. **Manual investigation (status quo)**: Slow (30–120 min MTTR), inconsistent quality, knowledge walks out the door when SREs leave
2. **APM-based automated RCA (Dynatrace Davis, Datadog Watchdog)**: Good at detecting anomalies but limited to their own telemetry — can't correlate with code changes (Git), recent tickets (Jira), or architecture docs (Confluence)
3. **Runbook automation (Rundeck, Ansible)**: Automates remediation steps but doesn't do investigation — still needs a human to figure out what to run

### Why Alternatives Are Discouraged
APM-based RCA tools are excellent data sources but operate in a silo. The Incident Investigator's key advantage is cross-system correlation: it can connect a deployment in Git (3 minutes ago), a config change in Jira (yesterday), and a latency spike in Dynatrace (2 minutes ago) into one coherent RCA. No single-source tool can do this. Runbook automation is complementary — it executes the remediation the Investigator recommends.

### Failure Modes
1. **No correlated signal found**: Agent reports "Insufficient evidence for automated RCA. Top 3 hypotheses with confidence < 0.5 attached. Recommend manual investigation." This is an honest "I don't know" — better than fabricating a plausible but wrong RCA.
2. **Too many signals (noisy environment)**: Agent applies Occam's razor — ranks hypotheses by simplicity and evidence strength, presents top 5, flags the rest as "additional factors"
3. **Graph Reasoner times out during blast radius calculation**: Agent reports partial blast radius with timeout indicator; SRE can request deeper analysis as follow-up
4. **Approval gate times out (SRE unresponsive)**: Escalation policy — after 15 minutes, escalate to secondary on-call; after 30 minutes, for P2 and below, auto-approve and create ticket with "auto-approved" flag for post-incident review

### Observability
- **Metrics**: investigation_count, time_to_rca_p50/p95, approval_rate, rca_accuracy (validated post-incident), pattern_match_rate
- **Traces**: Full investigation trace from alert receipt through each analysis step to RCA publication
- **Alerts**: Investigation failure rate > 10%, RCA confidence < 0.5 rate > 20%, approval gate timeout rate > 5%

### Dependencies
- **Depends on**: Planner/Router (16), Retrieval Strategist (17), Graph Reasoner (18), Observability Analyst (20), Context Assembler (23), Synthesis/Critic (22), Policy Agent (21), Mini-Memory System (15), Workflow Engine (24)
- **Depended on by**: Notification Service (7, for RCA publication alerts), Enterprise Memory (for validated RCA promotion)

### Evolution Path
- **Phase 1**: Manual-triggered investigation, deployment correlation, text RCA output
- **Phase 2**: Alert-triggered (PagerDuty webhook), trace + log correlation, structured RCA
- **Phase 3**: Historical pattern matching, automated blast radius, Jira auto-ticketing
- **Phase 4**: Autonomous for low-severity, predictive incident detection ("this pattern matches 87% of pre-incident conditions")
- **Phase 5**: Cross-team incident coordination, automated remediation execution for known patterns

---

## Component 10: Business Flow Analyzer Agent

### What It Is
An agent that traces business capabilities across the technology estate. It maps customer journeys to microservice architectures, identifies which systems support which business functions, and analyzes the business impact of technical changes. Primary users: product managers, business analysts, and operations leaders.

### How It Works
The Business Flow Analyzer maintains a mapping between business capabilities (defined in the capability taxonomy stored in the Knowledge Graph) and the technical services that implement them. This mapping is built during ingestion — when a service is registered, it is linked to capabilities via the SUPPORTS relationship in the knowledge graph.

On receiving a query (e.g., "Show me the complete technical flow for the Order-to-Cash capability"), the agent performs a multi-hop graph traversal starting from the capability node, following SUPPORTS → DEPENDS_ON → CALLS edges to build the full dependency tree. It enriches each node with ownership (Team OWNS Service), health status (recent incidents AFFECTED_BY Service), and documentation (Document DOCUMENTED_IN Service).

For KPI impact analysis ("How would changing the Payment API affect our checkout conversion rate?"), the agent traces the capability hierarchy upward from the technical service to the business KPI it supports, identifying the blast radius in business terms: "Payment API → Payment Processing capability → Checkout journey → Conversion Rate KPI. 3 services affected. Estimated impact: checkout latency could increase 50-200ms based on similar changes."

### What Value It Brings
- **Business-technical translation**: Product managers can understand technical changes without learning the architecture
- **KPI impact prediction**: Before changing a service, understand which business metrics might be affected
- **Capability gap analysis**: Identify business capabilities with insufficient or overly complex technical support
- **M&A integration planning**: Map acquired company's capabilities to existing technical estate

### Technical Implementation
- **Language**: Python 3.12+
- **Orchestration**: LangGraph for multi-hop traversal with conditional branching
- **Capability taxonomy**: Hierarchical tree stored in Knowledge Graph — Business Capability → Sub-Capability → Technical Service
- **KPI mapping**: KPI nodes in Knowledge Graph linked to capabilities via INFLUENCES relationship
- **Autonomy**: Default Guided (suggests analysis, doesn't take action)
- **Tools used**: trace_business_flow, search_enterprise_knowledge (from Enterprise Cognition Plane)

### Alternatives Considered
1. **Manual capability mapping (spreadsheets, Confluence pages)**: Static, goes stale immediately, no traversal, no KPI linkage
2. **APM business flow monitoring (Dynatrace Business Flow, AppDynamics)**: Good for real-time flow monitoring but focuses on transaction paths, not capability-to-code mapping
3. **Enterprise architecture tools (LeanIX, Ardoq)**: Excellent for capability modeling but disconnected from live technical state — manual updates required

### Why Alternatives Are Discouraged
The gap between enterprise architecture tools and live systems is the core problem this agent solves. EA tools model what the business thinks exists. The Business Flow Analyzer shows what actually exists — and the delta between them. APM tools monitor transactions but don't connect them to business capabilities. Neither alone answers "what business outcomes does this technical change affect?"

### Failure Modes
1. **Capability mapping incomplete (new service not tagged)**: Agent flags services without capability mappings and suggests mapping them; shows partial results with "incomplete mapping" warning
2. **KPI linkage missing**: Agent can trace technical dependencies but warns "KPI impact unknown — no KPI linkage found for this capability"
3. **Cyclic capability dependencies**: Agent detects and breaks cycles with explicit notation — "Capability A → Capability B → Capability A (cycle detected)"

### Observability, Dependencies, Evolution Path
Follows the same patterns as Architecture Copilot (Component 8) and Incident Investigator (Component 9). Key dependency on Graph Reasoner (18) for multi-hop traversal and Knowledge Graph (26) for capability taxonomy.

---

## Component 11: Code Assistant Agent

### What It Is
A developer-focused agent providing symbol-level code intelligence — function definitions, call graphs, API usage patterns, and repository-aware code search. It is the agent behind the "Explain with Enterprise Brain" action in IDE plugins. Primary users: all developers.

### How It Works
The Code Assistant receives queries enriched with repository context (git remote URL, branch, current file path, cursor position). It routes to the Code Intelligence Agent (Component 19) for symbol resolution and call graph traversal. Unlike generic code LLMs, it grounds every response in the actual enterprise codebase — it retrieves the real function definition, the real callers, and the real API usage examples from the indexed repositories.

For code understanding queries ("How is the PaymentService.charge() method used across the codebase?"), the agent queries the Code Intelligence Agent for all call sites, groups them by usage pattern (direct calls, interface implementations, test mocks), and presents a structured analysis with code snippets and repository links.

For impact analysis ("What tests should I run after changing this function?"), the agent traverses the call graph upward to find all callers, cross-references with the test database to find related test files, and returns a prioritized test list.

### What Value It Brings
- **Codebase onboarding**: New developers can query the actual codebase instead of reading thousands of files
- **Safe refactoring**: Know every caller before changing a function signature
- **API usage discovery**: Find real usage examples of internal APIs — not outdated wiki examples, but actual production code
- **Cross-repository intelligence**: Understand how a service is called across dozens of repositories

### Technical Implementation
- **Language**: Go (for low-latency code search routing) + Python (for LLM-based analysis)
- **Code indexing**: Sourcegraph/Zoekt for repository-scale trigram indexing; Tree-sitter for AST-level symbol extraction
- **Cache**: Frequently queried symbols cached in Redis with 30-minute TTL (invalidated on git push events via webhook)
- **Autonomy**: Assistive only — provides information, never modifies code
- **Streaming**: Results streamed token-by-token to IDE for real-time display

### Alternatives Considered
1. **GitHub Copilot / Cursor**: Excellent for code generation but don't understand enterprise-specific architecture, ownership, or business context
2. **OpenGrok / Hound**: Good code search but text-only — no semantic understanding, no call graph, no usage pattern analysis
3. **Custom grep/ripgrep scripts**: Fast but shallow — can find text matches but can't resolve symbols, traverse call graphs, or understand usage patterns

### Why Alternatives Are Discouraged
The Code Assistant's key differentiator is grounding in enterprise context. GitHub Copilot knows about generic code patterns; the Code Assistant knows about YOUR codebase — YOUR internal APIs, YOUR architecture patterns, YOUR team's conventions. It combines the semantic understanding of an LLM with the precision of a symbol-level search engine (Sourcegraph/Zoekt) and the relationship awareness of the knowledge graph.

### Failure Modes
1. **Repository not indexed**: Agent returns "Repository not indexed. Indexing takes ~10 minutes for repositories under 100K LOC. Request indexing or try again later."
2. **Symbol resolution ambiguous (same function name in 3 packages)**: Agent asks for disambiguation — shows all 3 with their full paths and asks user to select
3. **Call graph too large (> 1000 callers)**: Agent returns top 100 by recency/frequency with "Showing top 100 of 1,247 callers" and pagination link

### Observability, Dependencies, Evolution Path
Key dependency on Code Intelligence Agent (19) and Knowledge Graph (26) for repository-to-service mapping. Evolution from text-only responses → inline code lenses → automated PR description generation → autonomous refactoring suggestions.

---

## Component 12: Executive Briefing Agent

### What It Is
An agent that translates technical complexity into business-language summaries for leadership audiences. It generates executive briefings, initiative status reports, and strategic analyses with appropriate language, KPI context, and citation rigor. Primary users: CTO, VP Engineering, product leadership, business executives.

### How It Works
The Executive Briefing Agent receives high-level queries ("Summarize the Payment Modernization initiative status," "What's the architectural risk profile for Q3?," "Explain our microservices architecture to a board member"). It decomposes these into multiple sub-queries dispatched to domain agents — Architecture Copilot for dependency analysis, Incident Investigator for reliability history, Business Flow Analyzer for capability impact — and synthesizes the results into executive-appropriate language.

Key transformation rules: (a) replace technical jargon with business terms using the capability taxonomy, (b) structure output with BLUF (Bottom Line Up Front), (c) include KPI impact for every technical finding, (d) cite sources for every claim (with audience-appropriate citation format), (e) provide confidence scores, (f) flag areas of uncertainty explicitly — "We have high confidence in the Payment API analysis but low confidence in the Fraud Detection impact — the Fraud service has incomplete documentation."

### What Value It Brings
- **Bridges the technical-business communication gap**: Executives get accurate technical information without needing technical translators
- **Consistent briefing quality**: Every executive briefing follows the same rigorous evidence-grounded methodology
- **Traceable claims**: Every statement in an executive summary can be traced to its source — a Confluence page, a Jira ticket, a code analysis, or an incident report
- **Time savings**: What takes a principal engineer 2 days to prepare (gathering data, writing, formatting) the agent produces in minutes

### Technical Implementation
- **Language**: Python 3.12+ with LangGraph for multi-agent orchestration
- **Audience templates**: Configurable templates per audience — Board (high-level, KPI-focused, 1-page), VP Engineering (technical depth + business impact, 3-5 pages), Product Leadership (capability + roadmap focused)
- **Citation rules**: Configurable — inline for technical readers, footnotes for executives, appendix for board
- **Autonomy**: Guided (suggests briefing structure, human reviews before distribution)
- **Tools used**: All Enterprise Cognition Plane tools — it's a meta-agent that orchestrates other agents

### Alternatives Considered
1. **Manual executive briefing preparation**: Accurate but slow (2-5 days per briefing), inconsistent quality, expensive (principal engineer time)
2. **BI dashboards (Tableau, Looker)**: Good for metrics but can't answer narrative questions — "What's our risk?" isn't a dashboard query
3. **Generic LLM summarization**: Can summarize text but can't retrieve enterprise-specific data, verify claims, or trace sources

### Failure Modes
1. **Incomplete data for a sub-query**: Agent flags the gap explicitly in the briefing — "Fraud Detection impact: UNKNOWN (incomplete code indexing)"
2. **Conflicting information from different sources**: Agent surfaces the conflict — "Architecture docs say Payment API has 5 consumers; code analysis shows 12. This discrepancy should be investigated."
3. **Briefing too long for audience template**: Agent offers to truncate with "Expand section X" links for each section

### Dependencies, Evolution Path
Depends on ALL domain agents (8-14) as sub-query targets. Evolution from text-only briefings → interactive briefings with expandable sections → auto-scheduled weekly briefings → predictive "briefing before you ask."

---

## Component 13: Skills Fitment Engine

### What It Is
An agent that maps team capabilities to technology portfolio requirements, identifying skill gaps, modernization readiness, and workforce planning needs. Primary users: engineering leadership, HR business partners, and program managers planning modernization initiatives.

### How It Works
The Skills Fitment Engine maintains a skill taxonomy linked to technology components in the Knowledge Graph. When a modernization initiative is proposed (e.g., "migrate 12 services from Java 8 to Java 21"), the engine analyzes: (a) which teams own those services (Team OWNS Service), (b) what skills each team has (Person HAS_SKILL, Team includes Person), (c) what skills the modernization requires (Technology REQUIRES_SKILL), and (d) the gap between current and required skills.

It produces a readiness assessment: "Payment team: 3/5 required skills, 2 developers need Java 21 training. Fraud team: 5/5 skills, ready. Billing team: 1/5 skills, significant upskilling or staffing needed. Estimated training time: 6 weeks. Estimated staffing gap: 2 senior Java developers."

### What Value It Brings
- **Data-driven workforce planning**: Skill gaps are identified from actual code and team data, not manager surveys
- **Modernization risk assessment**: Before committing to a timeline, know whether your teams have the skills to execute
- **Targeted training investment**: Identify exactly which skills are needed for which teams — no generic "Java training for everyone"
- **M&A integration**: Assess acquired team capabilities against your technology stack

### Technical Implementation
- **Language**: Python 3.12+
- **Skill taxonomy**: Configurable hierarchy stored in PostgreSQL — Technical Skills → Languages, Frameworks, Tools, Domains
- **Data sources**: Git commit history (inferred skills from code contributions), HR systems (declared skills), Jira (completed work types), Confluence (documentation authorship)
- **Scoring**: Weighted algorithm: declared skills (0.3) + demonstrated skills from code (0.5) + inferred skills from work history (0.2)
- **Autonomy**: Supervised — recommendations reviewed by engineering leadership before action

### Failure Modes
1. **Skill data incomplete (new hires not yet in system)**: Engine flags "Incomplete data" for individuals with < 3 months of contribution history
2. **Skill inference incorrect (developer wrote Java code but isn't a Java expert)**: Confidence scores on inferred skills; low-confidence skills flagged for manager verification
3. **Technology requirements unclear (new technology, no historical data)**: Engine uses industry benchmark data for skill requirements when enterprise data is unavailable

### Dependencies, Evolution Path
Key dependency on Knowledge Graph (26) for Team-Person-Service relationships. Evolution from static gap analysis → training recommendation → automated learning path generation → predictive workforce planning.

---

## Component 14: Competitive Intelligence Agent (Pluggable)

### What It Is
A pluggable agent slot for competitive and market intelligence analysis. Unlike the six core agents, this agent is designed as an extension point — it can be customized per organization's competitive landscape. It analyzes external market data (when available), internal technology portfolio, and industry trends to provide strategic recommendations.

### How It Works
The Competitive Intelligence Agent is an extension slot — it implements the same agent interface (Mini-Memory, workflow state, tool access) but its internal logic is organization-specific. A default implementation queries: (a) internal technology portfolio from the Knowledge Graph, (b) industry technology trends from configured external sources (Gartner, ThoughtWorks Radar, Stack Overflow survey data, GitHub Octoverse), (c) competitive intelligence databases if licensed, and produces technology fitment analyses.

Example query: "Should we adopt GraphQL for our new platform?" → Agent analyzes: internal API complexity (from code intelligence), team GraphQL skills (from Skills Fitment Engine), industry adoption trends (from external data), competitive positioning (from competitive database), and produces a recommendation with trade-offs.

### What Value It Brings
- **Evidence-based technology decisions**: Technology adoption recommendations grounded in internal readiness AND external market data
- **Pluggable architecture**: Each organization customizes without modifying the core platform
- **Strategic context**: Answers not just "can we build it?" but "should we build it?"

### Technical Implementation
- **Language**: Python 3.12+ (default implementation)
- **Extension point**: Implements the Agent interface — `receive_query()`, `check_mini_memory()`, `execute_plan()`, `synthesize_response()`
- **Customization**: Organization provides a Python module implementing the interface; hot-loaded by the agent runtime
- **External data**: Configured via admin panel; API keys stored in secrets manager, never in code

### Failure Modes
1. **External data source unavailable**: Agent degrades to internal-only analysis with "External market data unavailable — analysis based on internal data only" warning
2. **Custom agent module fails to load**: Runtime falls back to default implementation; alerts platform administrators

### Dependencies, Evolution Path
As a pluggable agent, dependencies are organization-specific. Evolution driven by organization needs, not platform roadmap.

---

## Component 15: Mini-Memory System

### What It Is
The per-agent local storage layer that maintains session context, workflow checkpoints, pending approvals, and cached evidence. Every domain agent has its own isolated Mini-Memory instance. This is the "federated" part of Federated Cognition — agents own their local context; the Enterprise Cognition Plane owns shared knowledge.

### How It Works
The Mini-Memory System is a Redis instance (per-agent partition, logically isolated) that stores four categories of data:

1. **Session Context**: Conversation history (user/assistant/system/tool messages), active workflow ID, user preferences. Stored as a Redis list with per-session keys. TTL: 24 hours after last access. Max entries per session: 500 messages (older messages compacted into summaries).

2. **Workflow Checkpoints**: Temporal workflow state snapshots. Stored as serialized JSON blobs keyed by workflow ID. TTL: 30 days (workflows may span multiple sessions). Checkpoints include: current step, completed steps with outputs, pending state, retry count.

3. **Pending Approvals**: Queue of actions awaiting human sign-off. Stored as Redis sorted set with timestamp scores. Each entry: approval_id, agent_type, action, payload, requested_at, status (pending/approved/rejected/expired), approver. TTL: 7 days (approvals expire if not actioned).

4. **Cached Evidence**: Recently retrieved evidence packs. Stored as Redis hashes keyed by query_hash (SHA-256 of normalized query). Contains: evidence_pack JSON, retrieved_at timestamp, ttl_seconds, source_authority score. TTL: configurable per evidence type — 1 hour for operational data (traces, logs), 24 hours for documentation, 7 days for architectural data. Invalidated on source update events via Kafka — when a Confluence page is updated, all cached evidence from that page is purged.

Eviction policy: TTL-based primary (entries expire after their configured TTL), LRU secondary (when Redis memory limit is reached, least-recently-used entries evicted within TTL boundary). Encryption: AES-256-GCM at rest, key per agent type, rotated weekly via KMS.

### What Value It Brings
- **Latency reduction**: Cached evidence serves in < 1ms vs. 200-800ms for full retrieval pipeline — critical for conversational experiences
- **Cost reduction**: Avoids re-retrieving the same evidence for follow-up questions — 3-10x reduction in retrieval costs
- **Isolation**: One agent's cache pollution doesn't affect another — the Architecture Copilot's evidence cache is separate from the Incident Investigator's
- **Workflow durability**: Checkpoints survive agent restarts, enabling long-running investigation workflows that span hours

### Technical Implementation
- **Storage**: Redis 7.x with RedisJSON and RediSearch modules
- **Isolation**: Per-agent Redis database number or key prefix; configurable to use separate Redis instances for high-security environments
- **Serialization**: MessagePack for binary efficiency (30% smaller than JSON for conversation data)
- **Compaction**: Background process that summarizes conversation history older than 50 messages into a single summary message, preserving context while controlling memory
- **Invalidation**: Kafka consumer group listening to source update events; matches evidence pack source_uri against updated source; purges stale entries within 5 seconds of source change
- **Encryption**: AES-256-GCM; encryption key per agent type stored in KMS (AWS KMS or HashiCorp Vault); key rotation every 7 days with automatic re-encryption

### Alternatives Considered
1. **Shared Redis for all agents**: Simpler operations but no isolation — one agent's heavy cache usage starves others; security domains blur
2. **In-memory only (no persistence)**: Fastest but loses all context on restart — unacceptable for workflow checkpoints and pending approvals
3. **PostgreSQL for all Mini-Memory data**: Strong consistency and SQL queries but 10-100x slower than Redis for simple get/set operations; poor fit for cache semantics

### Why Alternatives Are Discouraged
Redis is chosen because: (a) sub-millisecond latency for cache operations, (b) TTL-based eviction is native — no application-level cleanup, (c) RedisJSON enables partial updates to evidence packs without full serialization, (d) per-agent logical isolation without operational complexity of separate databases, (e) Kafka-based invalidation solves the cache staleness problem that pure-TTL approaches miss.

### Failure Modes
1. **Redis OOM (memory limit reached)**: LRU eviction kicks in; if eviction rate spikes, alert triggers scaling of Redis instance
2. **Redis instance unavailable**: Agents fall back to stateless mode — no caching, no session continuity; user warned that context may be lost; workflow checkpoints also stored in Temporal so investigation state survives
3. **Kafka invalidation consumer lag**: Cached evidence may be stale for up to 30 seconds; agent freshness check catches staleness and re-retrieves if evidence age exceeds query tolerance
4. **Encryption key rotation fails**: Previous key remains active; rotation retried; if failing for > 24 hours, alerts platform security team

### Observability
- **Metrics**: cache_hit_rate, cache_size_mb, eviction_rate, invalidation_lag_seconds, checkpoint_count, approval_queue_depth
- **Traces**: Mini-Memory access spans in the agent trace — cache hit/miss, read latency, write latency
- **Alerts**: Cache hit rate < 50%, eviction rate > 100/min, invalidation lag > 30s, approval queue > 100 pending

### Dependencies
- **Depends on**: Redis Cache Layer (Component 57), Kafka Event Bus (Component 55), KMS (external)
- **Depended on by**: All domain agents (Components 8-14)

### Evolution Path
- **Phase 1**: Basic Redis caching with TTL eviction, no invalidation
- **Phase 2**: Kafka-based invalidation, workflow checkpoint persistence
- **Phase 3**: Conversation compaction, partial evidence pack updates, encryption at rest
- **Phase 4**: Predictive pre-caching (pre-fetch evidence for likely follow-up questions), cross-agent cache sharing for shared evidence
- **Phase 5**: Federated Mini-Memory across regions with CRDT-based conflict resolution
