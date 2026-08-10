import Image from "next/image";
import { SixPlaneStack, RequestFlowSVG, ZeroTrustSVG, ContextPipelineSVG } from "@/components/app/ArchitectureSVGs";

const NavLink = ({ href, children }: { href: string; children: string }) => (
  <a href={href} className="text-sm text-[#94A3B8] hover:text-white transition-colors font-medium">{children}</a>
);

export default function Home() {
  return (
    <>
      {/* ═══════════════ TOP NAV ═══════════════ */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-[#0B1020]/80 backdrop-blur-xl border-b border-[#1E2D4A]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            </div>
            <span className="font-bold text-white text-sm tracking-tight">Company Brain</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <NavLink href="#why">Why</NavLink>
            <NavLink href="#reference">Reference</NavLink>
            <NavLink href="#architecture">Architecture</NavLink>
            <NavLink href="#journey">Request Journey</NavLink>
            <NavLink href="#fabric">Knowledge Fabric</NavLink>
            <NavLink href="#trust">Trust</NavLink>
            <NavLink href="#roadmap">Roadmap</NavLink>
          </div>
          <a href="#" className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-medium text-white transition-colors border border-white/10">
            Download Whitepaper
          </a>
        </div>
      </nav>

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#6366F1]/5 via-transparent to-transparent" />
        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-12 py-24 lg:py-32 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">
              Enterprise Cognition Platform · 2026
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6">
              <span className="text-white">The Enterprise</span><br/>
              <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">Cognition Platform</span>
            </h1>
            <p className="text-lg lg:text-xl text-[#94A3B8] leading-relaxed mb-8 max-w-[540px]">
              A federated intelligence substrate that connects your tools, maps your systems, and answers
              questions no single source can — for developers, SREs, architects, and leaders.
            </p>
            <div className="flex items-center gap-4">
              <a href="#architecture" className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold text-sm hover:opacity-90 transition-opacity">Explore Architecture</a>
              <a href="#why" className="px-6 py-3 rounded-lg border border-[#1E2D4A] text-[#94A3B8] font-medium text-sm hover:border-[#6366F1]/40 hover:text-white transition-colors">Why This Exists</a>
            </div>
          </div>
          <div className="animate-fade-up lg:block hidden">
            <Image src="/images/01-architecture-overview.png" alt="Enterprise Cognition Platform" width={800} height={457} className="w-full h-auto rounded-xl" unoptimized priority />
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY THIS EXISTS ═══════════════ */}
      <section id="why" className="py-24 lg:py-32 bg-[#0F1729]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-16 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">The Problem</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Your company's knowledge is trapped in silos</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">When an incident hits, an SRE spends 30+ minutes jumping between Dynatrace, Splunk, Jira, and GitHub to piece together what happened. When an architect proposes a change, nobody can confidently answer "what will break?" Your best engineers carry critical context in their heads — and it walks out the door when they leave.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "4+", label: "Tools an SRE jumps between during one incident" },
              { n: "30min", label: "Average time to piece together root cause across silos" },
              { n: "0", label: "Systems that can answer 'what depends on this API?' today" },
            ].map((s, i) => (
              <div key={i} className="p-8 rounded-2xl bg-[#111827] border border-[#1E2D4A] animate-fade-up">
                <div className="text-5xl font-extrabold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent mb-3">{s.n}</div>
                <div className="text-[#94A3B8] text-sm leading-relaxed">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHAT IT ENABLES ═══════════════ */}
      <section className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">What It Enables</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Answers no single tool can provide</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">Specialized AI agents — each an expert at one domain — powered by a shared enterprise brain that connects knowledge across all your systems.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: "🏗️", title: "Architecture Copilot", desc: "Impact analysis, dependency mapping, architecture drift detection. Knows what breaks before you change it." },
              { icon: "🚨", title: "Incident Investigator", desc: "Automated RCA correlating traces, logs, and deployments. From alert to root cause in under 60 seconds." },
              { icon: "📊", title: "Business Flow Analyzer", desc: "Traces business capabilities across microservices. Maps customer journeys to technical dependencies." },
              { icon: "💻", title: "Code Assistant", desc: "Symbol-level code intelligence across 500+ repositories. Knows every caller of every function." },
              { icon: "📋", title: "Executive Briefing", desc: "Translates technical complexity into business terms. Board-ready summaries with KPIs and citations." },
              { icon: "🎯", title: "Skills Fitment", desc: "Maps team capabilities to modernization needs. Data-driven workforce planning." },
            ].map((a, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#111827] border border-[#1E2D4A] hover:border-[#6366F1]/30 transition-colors group">
                <div className="text-2xl mb-4">{a.icon}</div>
                <h3 className="text-white font-bold mb-2 group-hover:text-[#A78BFA] transition-colors">{a.title}</h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ COMPONENT REFERENCE & FLOWS ═══════════════ */}
      <section id="reference" className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Platform Reference</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Every component, explained</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">Before diving into architecture, understand what each piece does and why it exists. Then see how they work together in two complete enterprise flows.</p>
          </div>

          {/* ── Component Reference Grid ── */}
          <div className="space-y-8 mb-16">
            {[
              { plane: 'Experience Plane', color: '#A78BFA', comps: [
                { name: 'Web UI', role: 'Browser dashboard for interactive exploration. Renders structured evidence packs — dependency graphs, timelines, citations — not raw text.' },
                { name: 'IDE Plugins', role: 'VS Code & JetBrains extensions. Right-click a symbol → "Explain with Enterprise Brain." Pre-commit impact analysis catches breaking changes before CI.' },
                { name: 'API Gateway', role: 'Single entry point (Kong). Authenticates every request via OAuth2/JWT. Rate limiting, circuit breaking, centralized audit logging.' },
                { name: 'MCP Server', role: 'Exposes enterprise brain tools to external AI clients (Claude, ChatGPT, Gemini) via the Model Context Protocol. Same security as any other surface.' },
                { name: 'CLI + SDKs', role: 'Go binary + Python/Go/TypeScript SDKs for CI/CD pipelines, Terraform providers, and automation scripts.' },
                { name: 'Notifications', role: 'Proactive alerts via webhooks, Slack, email. Architecture drift detected → team lead notified. RCA ready → on-call SRE alerted.' },
              ]},
              { plane: 'Domain Intelligence Plane', color: '#60A5FA', comps: [
                { name: 'Architecture Copilot', role: 'Impact analysis, dependency mapping, drift detection. Answers: "What breaks if we change this API?" Autonomy: Supervised (default), Autonomous (nightly scans).' },
                { name: 'Incident Investigator', role: 'Triggered by PagerDuty. Correlates traces, logs, deployments. Produces RCA in <60s. Creates Jira ticket after SRE approval.' },
                { name: 'Business Flow Analyzer', role: 'Traces business capabilities across microservices. Maps customer journeys to technical dependencies. KPI impact analysis.' },
                { name: 'Code Assistant', role: 'Symbol-level code intelligence across all repositories. Knows every caller of every function. Powers the IDE "Explain" action.' },
                { name: 'Executive Briefing', role: 'Translates technical complexity into business terms. Board-ready summaries with KPI context and citations.' },
                { name: 'Skills Fitment', role: 'Maps team capabilities to modernization needs. Weighted scoring: code contributions (0.5) + HR data (0.3) + work history (0.2).' },
                { name: 'Mini-Memory', role: 'Per-agent local storage (Redis). Session context (24h TTL), workflow checkpoints (30d), pending approvals (7d), cached evidence (1h, invalidated by Kafka).' },
              ]},
              { plane: 'Enterprise Cognition Plane', color: '#22D3EE', comps: [
                { name: 'Planner / Router', role: 'Classifies intent (fine-tuned Llama 3.1 8B, P99 <100ms). Builds structured execution graph. Writes plan to Temporal for durable execution.' },
                { name: 'Retrieval Strategist', role: '5 parallel strategies: BM25 (OpenSearch), dense vector (Qdrant), graph traversal (Neo4j), SQL (ClickHouse), log/trace. Fused with RRF + authority weighting.' },
                { name: 'Graph Reasoner', role: 'Multi-hop Neo4j traversals. Precomputed transitive closure for DEPENDS_ON. Blast radius scoring. Cycle detection.' },
                { name: 'Context Assembler', role: '8-stage pipeline: Intent → Rewrite → Retrieve → Fuse → Rerank → Gap Repair (AdaGATE) → Token Budget Audit → Structured Evidence Pack.' },
                { name: 'Synthesis / Critic', role: 'Planner-Scorer adversarial loop. Synthesizer generates from evidence. Critic (different model) verifies every claim. Unsupported claims trigger regeneration (max 2 attempts).' },
                { name: 'Policy Agent', role: 'Three-phase security: pre-retrieval (can this principal query?), post-retrieval (ACL trim — remove unauthorized docs BEFORE LLM), pre-delivery (content scan).' },
                { name: 'Workflow Engine', role: 'Temporal-based durable execution. Workflows survive crashes, restarts, deployments. Human-in-the-loop via signal pattern (no polling).' },
              ]},
              { plane: 'Knowledge Fabric', color: '#34D399', comps: [
                { name: 'Vector Store (Qdrant)', role: 'Dense embeddings for semantic similarity. HNSW index with quantization. Per-tenant collections.' },
                { name: 'Knowledge Graph (Neo4j)', role: 'Entities + relationships as first-class objects. 13 node types, 8 relationship types. Source of truth for structural queries.' },
                { name: 'Lexical Index (OpenSearch)', role: 'BM25 full-text search. Field boosting (title 3×). Freshness decay (Gaussian, 30d). Per-source analyzers.' },
                { name: 'Document Store (S3)', role: 'Canonical source content with versioning. Every citation links to original document. Enables reprocessing.' },
                { name: 'Metadata Store (PostgreSQL)', role: 'Structured metadata: ACLs, ownership, quality scores, authority weights. Fast indexed lookups for policy decisions.' },
                { name: 'Lineage Store (Iceberg)', role: 'Immutable provenance tracking. Which source → which KU → which transformations → which time. Full audit trail.' },
              ]},
              { plane: 'Trust & Operations', color: '#F87171', comps: [
                { name: 'Identity & Auth', role: 'OAuth2/OIDC SSO. JWT (RS256, 1h expiry). Service-to-service mTLS via SPIFFE/SPIRE. Token propagation across all services.' },
                { name: 'Policy Engine (OPA/Cedar)', role: 'Policy-as-code (Rego). Git-based CI/CD. Sidecar deployment — sub-5ms evaluation, no network call. Fails CLOSED.' },
                { name: 'ACL Filter', role: 'Document-level access control. Evaluates every candidate document against principal. ALLOW / DENY / MASK classification.' },
                { name: 'Audit Service', role: 'Immutable append-only log. Merkle tree chaining for tamper detection. 7-year retention. SOC 2, HIPAA, GDPR compliant.' },
                { name: 'Evaluation Pipeline', role: '3 judge models (Claude, GPT-4o, Gemini). Calibrated weighted consensus with 95% CI. CI/CD gates block quality regressions.' },
                { name: 'Drift Detection', role: 'Three monitors: embedding drift (distribution shift), retrieval drift (Recall@k degradation), agent behavior drift (tool selection changes).' },
              ]},
            ].map((plane, pi) => (
              <div key={pi}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{color: plane.color}}>
                  <span className="w-2 h-2 rounded-full" style={{backgroundColor: plane.color}}/>
                  {plane.plane}
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {plane.comps.map((c, ci) => (
                    <div key={ci} className="p-4 rounded-xl bg-[#111827] border border-[#1E2D4A] hover:border-[#334155] transition-colors">
                      <div className="text-white font-semibold text-sm mb-1">{c.name}</div>
                      <div className="text-[#94A3B8] text-xs leading-relaxed">{c.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* ── Flow 1: Knowledge Creation Pipeline ── */}
          <div className="mb-16">
            <div className="max-w-[720px] mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#34D399]/10 border border-[#34D399]/20 text-[#34D399] text-xs font-semibold mb-6 tracking-wide uppercase">Flow 1 · Background Pipeline</div>
              <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-4">How raw enterprise data becomes trusted organizational memory</h2>
              <p className="text-[#94A3B8] leading-relaxed">This pipeline runs continuously in the background. It is the foundation of the entire platform — converting raw systems into a governed, trust-weighted, semantically connected knowledge fabric. Mental model: <span className="text-[#CBD5E1] font-medium">Raw systems → Structured knowledge → Connected graph → Searchable memory → Future-ready intelligence</span>.</p>
            </div>
            <div className="space-y-3">
              {([
                ['1. Source Systems', 'Plane 5 · Systems of Record', '#FBBF24', 'Confluence, Jira, Git, Dynatrace, Splunk, OTel, CMDB, Data Warehouse. Original enterprise truth. No AI processing yet. Establishes provenance root for every future answer.'],
                ['2. Ingestion', 'Plane 5 · Connectors', '#FBBF24', 'REST APIs, webhooks, Git scanners, Kafka consumers, file watchers. Converts isolated systems into a unified ingestion stream while preserving source identity and change history.'],
                ['3. Validate & Clean', 'Plane 5 · Processing Pipeline', '#FBBF24', 'Removes corrupted documents, normalizes encodings, validates required fields, deduplicates, repairs malformed JSON/YAML. Poor input propagates errors through the entire pipeline.'],
                ['4. Transform & Canonicalize', 'Plane 5 · Processing Pipeline', '#FBBF24', 'Converts source-specific formats into a common representation. Confluence HTML → structured sections. Git repo → file/class/function objects. Dynatrace trace → service interaction events.'],
                ['5. Entity Extraction', 'Plane 4 · Semantic Processing', '#34D399', 'Identifies services, APIs, databases, teams, epics, applications, environments, capabilities, customer journeys. Entities become graph anchors. Confidence scores attached.'],
                ['6. Relationship Extraction', 'Plane 4 · Semantic Processing', '#34D399', 'Discovers DEPENDS_ON, CALLS, OWNS, IMPLEMENTS, SUPPORTS, AFFECTED_BY edges. Enables multi-hop reasoning: "Which customer journeys are affected if FraudService fails?"'],
                ['7. Context-Aware Chunking', 'Plane 4 · Chunk & Embed', '#34D399', 'Splits by semantic boundaries (headings, procedures, tables, code blocks, API boundaries) — not arbitrary token windows. Good chunk boundaries dramatically improve retrieval precision.'],
                ['8. Embedding Generation', 'Plane 4 · Chunk & Embed', '#34D399', 'Vector representations for each chunk. "Payment orchestration redesign" and "Checkout modernization initiative" receive nearby vectors despite different wording.'],
                ['9. Metadata Enrichment', 'Plane 4 · Knowledge Services', '#34D399', 'Adds application, capability, team, environment, sensitivity classification, owner, freshness timestamp. Enables filtered retrieval: "only production, only checkout domain."'],
                ['10. Entity Resolution', 'Plane 4 · Knowledge Services', '#34D399', 'Merges duplicates — CheckoutService / checkout-service / CHKOUT-SVC → single canonical entity. Prevents fragmented graphs and inconsistent answers.'],
                ['11. Taxonomy Alignment', 'Plane 4 · Knowledge Services', '#34D399', 'Maps entities to enterprise vocabularies. CheckoutService → Capability: Checkout. FraudService → Capability: Risk Management. Enables cross-team reasoning.'],
                ['12. Relationship Builder', 'Plane 4 · Knowledge Services', '#34D399', 'Combines evidence from docs, code, API contracts, and telemetry. Runtime-confirmed edges get highest weight. Builds graph from reality, not only documented intent.'],
                ['13. Quality Check & Governance', 'Plane 4 · Quality & Publishing', '#34D399', 'Minimum text quality, entity confidence thresholds, embedding success, ACL propagation, lineage completeness, PII detection. Prevents bad knowledge from entering memory.'],
                ['14. Publish to Knowledge Fabric', 'Plane 4 · Persistent Memory', '#34D399', 'Writes to all 7 stores simultaneously. This is where ingested data becomes reusable enterprise memory — available for any current or future use case.'],
                ['15. Build Retrieval Indexes', 'Plane 4 · Knowledge Fabric', '#34D399', 'Creates optimized indexes: vector (semantic search), BM25 (exact search), metadata (filtered search). Future query for "E123" uses lexical; "checkout modernization" uses vector.'],
                ['16. Long-Term Memory Curation', 'Plane 3 · Shared Brain (Offline)', '#22D3EE', 'Promotes durable knowledge: architectural decisions, migration patterns, operational playbooks, capability ownership. Separates enduring from transient.'],
                ['17. Learning & Feedback', 'Plane 3 · Evaluation & Feedback', '#22D3EE', 'User behavior signals — accepted answers, ignored documents, correction events — adjust retrieval weighting. The brain improves continuously without manual retuning.'],
                ['18. Observability', 'Plane 6 · Cross-Cutting Operations', '#F87171', 'Logs, metrics, traces, dead letter queue + replay, deployment versioning, model management. Enables operational troubleshooting and reliability engineering.'],
                ['19. Governance & Audit', 'Plane 6 · Governance', '#F87171', 'Records provenance, access, transformations, model processing. Immutable lineage. Enterprise-grade compliance evidence for every knowledge object.'],
              ] as [string, string, string, string][]).map(([step, plane, color, desc], i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-[#111827] border border-[#1E2D4A]">
                  <div className="shrink-0 w-44">
                    <div className="text-sm font-bold text-[#34D399]">{step}</div>
                    <div className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold" style={{backgroundColor: color+'18', color: color, border: '1px solid '+color+'30'}}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{backgroundColor: color}}/>{plane}
                    </div>
                  </div>
                  <div className="text-[#CBD5E1] text-sm leading-relaxed">{desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Flow 2: Runtime Query Execution ── */}
          <div className="mb-12">
            <div className="max-w-[720px] mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#60A5FA]/10 border border-[#60A5FA]/20 text-[#60A5FA] text-xs font-semibold mb-6 tracking-wide uppercase">Flow 2 · Runtime Execution</div>
              <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-4">How a real enterprise question gets answered</h2>
              <p className="text-[#CBD5E1] text-lg font-medium mb-4">"I'm trying to understand the intent of Epic E123, what dependencies it has, which systems it can impact, and what risks may exist."</p>
              <p className="text-[#94A3B8] leading-relaxed">This walkthrough traces a single query through all 26 steps — from the moment it hits the surface to the final grounded response delivered back to the user. It demonstrates trust-weighted evidence, evidence reconciliation, and multi-source reasoning in action.</p>
            </div>
            <div className="space-y-3">
              {([
                ['1. Query Entry', 'Plane 1 · Surface Layer', '#A78BFA', 'User query enriched with identity, role, team, tenant, project, repository context, session ID. Same query from a PM vs Security Engineer gets different evidence visibility and answer style.'],
                ['2. Agent Selection', 'Plane 2 · Business Flow Analyzer', '#60A5FA', 'Recognizes this as enterprise planning + impact analysis (not coding, debugging, or incident response). Sets domain: Checkout. Audience: Architect/PM. Scope: Enterprise impact.'],
                ['3. Session Memory', 'Plane 2 · Agent Mini-Memory', '#60A5FA', 'Checks: Was Epic E123 already discussed? Are dependency graphs cached? Does user prefer concise or detailed? Avoids redundant retrievals and preserves conversational continuity.'],
                ['4. Intent Understanding', 'Plane 3 · Shared Brain', '#22D3EE', 'Identifies four simultaneous intents: understand epic purpose, identify technical dependencies, identify downstream impacted systems, identify operational and implementation risks.'],
                ['5. Trust Policy', 'Plane 3 · Planner/Router', '#22D3EE', 'Establishes evidence hierarchy before any retrieval: Runtime telemetry > Source code > API contracts > CMDB > Jira > Confluence. If docs conflict with code, prefer code but report the discrepancy.'],
                ['6. Task Decomposition', 'Plane 3 · Task Decomposition', '#22D3EE', 'Breaks into 9 investigative tasks spanning epic metadata, business objectives, code deps, runtime deps, ownership, downstream impact, historical issues, evidence reconciliation, and synthesis.'],
                ['7. Workflow Orchestration', 'Plane 3 · Workflow Engine (Temporal)', '#22D3EE', 'Runs Jira + Confluence + Git + API registry + Runtime topology + CMDB queries in parallel. After dependencies known: graph expansion → risk analysis → evidence reconciliation → final synthesis.'],
                ['8. Tool Selection', 'Plane 3 · Tool Selection', '#22D3EE', 'Epic metadata → Jira. Business intent → ADR Repository. Service calls → Git Code Index. API deps → OpenAPI Registry. Runtime topology → OTel/Dynatrace. Ownership → CMDB. Historical → Splunk.'],
                ['9-14. Multi-Source Retrieval', 'Plane 5 · Systems of Record', '#FBBF24', 'Jira: Epic title, description, linked stories, labels. Confluence: Architecture pages, ADRs (marked advisory — freshness uncertain). Git: imports, gRPC stubs, REST clients, Kafka topics (strongest code evidence). API Registry: OpenAPI/protobuf contracts. OTel/Dynatrace: Actual production call graph — highest-confidence operational evidence. CMDB: Owners, criticality, escalation contacts.'],
                ['15-17. Hybrid Retrieval + Graph', 'Plane 3 · Retrieval + Graph Reasoner', '#22D3EE', 'BM25 finds exact identifiers ("E123", service names). Vector search finds semantically related content ("checkout modernization" even without E123). Graph traversal discovers transitive dependencies — PaymentService → SettlementService, FraudService → Risk Event Pipeline — that no documentation lists.'],
                ['18. Reranking', 'Plane 3 · Cross-Encoder Reranker', '#22D3EE', 'Architecture overview drops from rank #1→#4. Dependency graph rises #5→#1. Runtime impact analysis rises #8→#2. Pushes dependency + runtime evidence above generic pages before the LLM sees context.'],
                ['19. Context Assembly', 'Plane 3 · Context Assembler', '#22D3EE', 'Builds evidence package ordered by confidence: Tier 1 (runtime-confirmed), Tier 2 (code-confirmed), Tier 3 (organizational metadata), Tier 4 (documentation). LLM reasons from strongest evidence first.'],
                ['20-21. Reasoning + Reconciliation', 'Plane 3 · Synthesis/Critic', '#22D3EE', 'Specialist agents verify completeness, explain downstream impact, detect contradictions. Key finding: Confluence says "Checkout integrates only with PaymentService." Code imports FraudClient. Runtime shows FraudService called in production. System marks documentation as stale and records the discrepancy.'],
                ['22-23. Policy + Quality', 'Plane 3 · Policy Agent + Evaluation', '#22D3EE', 'RBAC check, environment visibility, sensitive service names, compliance policies. Scores groundedness, completeness, contradiction handling, policy compliance, evidence coverage.'],
                ['24-25. Observability + Audit', 'Plane 6 · Trust & Operations', '#F87171', 'Records execution trace, tool calls, retrieval sources, reranking scores, latency, token usage. Records who asked, what evidence was used, which systems were accessed, final confidence, policy decisions.'],
                ['26. Response', 'Plane 1 · Surface Layer', '#A78BFA', 'Delivers: Epic E123 modernizes checkout orchestration. Highest-confidence dependencies: PaymentService, FraudService, SettlementService (code + runtime confirmed). Operational risk: FraudService has elevated incident frequency in last 30 days. Documentation note: Current Confluence diagrams do not reflect active FraudService and SettlementService integrations.'],
              ] as [string, string, string, string][]).map(([step, plane, color, desc], i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-[#111827] border border-[#1E2D4A]">
                  <div className="shrink-0 w-52">
                    <div className="text-sm font-bold text-[#60A5FA]">{step}</div>
                    <div className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold" style={{backgroundColor: color+'18', color: color, border: '1px solid '+color+'30'}}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{backgroundColor: color}}/>{plane}
                    </div>
                  </div>
                  <div className="text-[#CBD5E1] text-sm leading-relaxed">{desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Download ── */}
          <div className="p-8 rounded-2xl bg-gradient-to-r from-[#6366F1]/10 to-[#8B5CF6]/10 border border-[#6366F1]/20 text-center">
            <h3 className="text-xl font-bold text-white mb-2">Download the complete flow documentation</h3>
            <p className="text-[#94A3B8] text-sm mb-4">Both flows in detail — 19-step knowledge creation pipeline and 26-step runtime query execution — as a reference document for your team.</p>
            <a href="/Brain-Overall-Logic.docx" download className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold text-sm hover:opacity-90 transition-opacity">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download Brain-Overall-Logic.docx
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════ ARCHITECTURE CENTERPIECE ═══════════════ */}
      <section id="architecture" className="py-24 lg:py-32 bg-[#0F1729]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Architecture</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Six planes. Federated cognition. Trust by construction.</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">Each plane scales independently with clear interface boundaries. The Trust & Operations plane spans all layers as a side rail — security is never retrofitted.</p>
          </div>
          <div className="p-6 lg:p-10 bg-[#111827] border border-[#1E2D4A] rounded-2xl mb-10">
            <SixPlaneStack />
          </div>
          <Image src="/images/lld-panoramic-system-design.png" alt="Low-Level Design Panoramic" width={1792} height={1024} className="w-full h-auto rounded-2xl" unoptimized />
        </div>
      </section>

      {/* ═══════════════ REQUEST JOURNEY ═══════════════ */}
      <section id="journey" className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Request Journey</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">How a question travels through the brain</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">Every query flows through secure channels — authenticated, authorized, retrieved, verified, and cited — before reaching the user.</p>
          </div>
          <div className="p-6 lg:p-10 bg-[#111827] border border-[#1E2D4A] rounded-2xl mb-10">
            <RequestFlowSVG />
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { t: "Retrieve", d: "5 parallel strategies — BM25, dense vector, graph traversal, SQL, log/trace — fused with authority-weighted RRF." },
              { t: "Assemble", d: "8-stage context pipeline with AdaGATE gap repair. Token-budgeted. Every claim traceable to source." },
              { t: "Verify", d: "Synthesis/Critic adversarial loop. Claims verified against evidence. Unsupported claims trigger regeneration." },
            ].map((c, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#111827] border border-[#1E2D4A]">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white font-bold text-sm mb-4">{i+1}</div>
                <h3 className="text-white font-bold mb-2">{c.t}</h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed">{c.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 p-6 lg:p-10 bg-[#111827] border border-[#1E2D4A] rounded-2xl">
            <ContextPipelineSVG />
          </div>
        </div>
      </section>

      {/* ═══════════════ KNOWLEDGE FABRIC ═══════════════ */}
      <section id="fabric" className="py-24 lg:py-32 bg-[#0F1729]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Knowledge Fabric</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Every artifact lives in seven representations simultaneously</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">A single vector database cannot answer relationship questions. A graph database cannot do fuzzy semantic matching. The Knowledge Fabric uses the right representation for the right query — graph-first, vectors complementing, precomputed joins over runtime resolution.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mb-10">
            <Image src="/images/05-knowledge-fabric.png" alt="Knowledge Fabric" width={896} height={512} className="w-full h-auto rounded-2xl" unoptimized />
            <Image src="/images/comp-retrieval-mechanism.png" alt="Retrieval Mechanism" width={896} height={512} className="w-full h-auto rounded-2xl" unoptimized />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Image src="/images/comp-chunking-strategy.png" alt="Chunking Strategy" width={896} height={512} className="w-full h-auto rounded-2xl" unoptimized />
            <Image src="/images/comp-data-pipeline-detailed.png" alt="Data Pipeline" width={896} height={512} className="w-full h-auto rounded-2xl" unoptimized />
          </div>
        </div>
      </section>

      {/* ═══════════════ TRUST & GOVERNANCE ═══════════════ */}
      <section id="trust" className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Trust & Governance</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Security is not a feature. It is a construction property.</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">The cardinal rule: ACL trimming happens BEFORE the LLM context window is assembled. Never rely on the model to self-censor unauthorized content. Every access decision is logged immutably with Merkle chain tamper detection.</p>
          </div>
          <div className="p-6 lg:p-10 bg-[#111827] border border-[#1E2D4A] rounded-2xl mb-10">
            <ZeroTrustSVG />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { t: "Zero-Trust Retrieval", d: "8 candidates → Policy Agent evaluates ACLs → 5 unauthorized removed → 3 authorized reach the LLM. Denied documents never enter the context window." },
              { t: "Calibrated Evaluation", d: "Three judge models from different providers. Weighted consensus with 95% confidence intervals. CI/CD gates block quality regressions." },
              { t: "Immutable Audit", d: "Every access decision logged. Merkle tree chaining for tamper detection. 7-year retention. SOC 2, HIPAA, GDPR compliant." },
            ].map((g, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#111827] border border-[#1E2D4A]">
                <h3 className="text-white font-bold mb-2">{g.t}</h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed">{g.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ EXECUTIVE QUESTIONS ═══════════════ */}
      <section className="py-24 lg:py-32 bg-[#0F1729]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Executive Questions</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Questions your platform should answer</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { q: "What systems are impacted if we change the Payment API?", a: "Architecture Copilot traverses the dependency graph — 12 downstream services, 3 upstream. Order Service, Fraud Detection, Billing Engine. Blast radius scored by traffic volume and criticality." },
              { q: "Which customer journeys were affected by last night's incident?", a: "Incident Investigator correlates traces and deployments. Business Flow Analyzer maps the affected services to customer-facing capabilities. Checkout flow latency spiked 200ms for 47 minutes. 3,200 customer sessions impacted." },
              { q: "Which teams own the services involved in the checkout flow?", a: "Graph Reasoner traverses Service → OWNS → Team. 4 teams across 2 business units. On-call schedules retrieved. Contact information linked. Escalation path mapped." },
              { q: "Do we have the skills required for the Java 21 modernization?", a: "Skills Fitment Engine analyzes 47 services across 8 teams. 3 teams ready. 2 teams need training (6-week estimate). 1 team has critical gap requiring hiring. Risk-adjusted timeline: 14 weeks." },
            ].map((ex, i) => (
              <div key={i} className="p-8 rounded-2xl bg-[#111827] border border-[#1E2D4A] hover:border-[#6366F1]/20 transition-colors">
                <div className="text-lg font-bold text-white mb-4 leading-snug">"{ex.q}"</div>
                <div className="w-8 h-[1px] bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] mb-4" />
                <p className="text-[#94A3B8] text-sm leading-relaxed">{ex.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ OPERATING MODEL ═══════════════ */}
      <section className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Operating Model</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Treat the platform as a product</h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">Six specialized platform teams owning distinct capabilities. A shared backlog. Measurable product KPIs. The platform is not a project — it is ongoing infrastructure.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              ["Enterprise AI Platform", "Overall architecture, API contracts, cross-cutting standards, platform roadmap"],
              ["Search & Retrieval", "Hybrid retrieval, ranking, OpenSearch, Qdrant, Context Assembly pipeline"],
              ["Knowledge Graph", "Neo4j ontology, entity resolution, relationship extraction, graph traversal APIs"],
              ["Observability Intelligence", "Dynatrace & Splunk connectors, trace normalization, anomaly detection, RCA automation"],
              ["Developer Productivity", "IDE plugins, CLI/SDKs, code intelligence, CI/CD integration, developer documentation"],
              ["AI Governance", "Policy engine, ACL trimming, audit, evaluation pipeline, drift detection, compliance"],
            ].map(([t, d], i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#111827] border border-[#1E2D4A]">
                <h3 className="text-white font-bold mb-2">{t}</h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ ROADMAP ═══════════════ */}
      <section id="roadmap" className="py-24 lg:py-32 bg-[#0F1729]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="max-w-[720px] mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#A78BFA] text-xs font-semibold mb-6 tracking-wide uppercase">Roadmap</div>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Five phases. Twelve months. Incremental value at every step.</h2>
          </div>
          <div className="space-y-4">
            {[
              ["Phase 1 · 0–3 months", "Foundation", "Confluence, Jira, Git connectors. Hybrid retrieval MVP. Basic Architecture Copilot for dependency mapping and impact analysis."],
              ["Phase 2 · 3–6 months", "Graph & Developer Tools", "Neo4j knowledge graph. Code intelligence via Sourcegraph/Zoekt. VS Code extension. Automated evaluation pipeline with CI/CD gates."],
              ["Phase 3 · 6–9 months", "Observability Intelligence", "Dynatrace + Splunk ingestion. Incident Investigator with automated RCA. Business Flow Analyzer. Trace correlation and anomaly detection."],
              ["Phase 4 · 9–12 months", "Autonomy & Governance", "Executive Briefing agent. Skills Fitment engine. RBAC/ABAC governance hardening. Autonomous workflows for nightly drift scans."],
              ["Phase 5 · 12+ months", "Predictive Intelligence", "Predictive insights and architecture risk scoring. Multi-region deployment. A2A protocol for cross-organization agent coordination."],
            ].map(([phase, title, desc], i) => (
              <div key={i} className="flex gap-6 p-6 rounded-2xl bg-[#111827] border border-[#1E2D4A]">
                <div className="shrink-0 w-40">
                  <div className="text-sm font-bold text-[#A78BFA]">{phase}</div>
                  <div className="text-white font-semibold text-sm mt-1">{title}</div>
                </div>
                <p className="text-[#94A3B8] text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA / FOOTER ═══════════════ */}
      <section className="py-24 lg:py-32">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-6">Ready to build your enterprise cognition platform?</h2>
          <p className="text-lg text-[#94A3B8] mb-10 max-w-[600px] mx-auto">Download the complete technical encyclopedia — 59 components across 6 planes, detailed architecture decisions, and implementation guidance.</p>
          <div className="flex items-center justify-center gap-4">
            <a href="#" className="px-8 py-4 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold hover:opacity-90 transition-opacity">Download Whitepaper</a>
            <a href="https://github.com/fluidjeel/company-brain" className="px-8 py-4 rounded-lg border border-[#1E2D4A] text-[#94A3B8] font-medium hover:border-[#6366F1]/40 hover:text-white transition-colors">View on GitHub</a>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-[#1E2D4A]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            </div>
            <span className="text-sm text-[#64748B]">Company Brain — Enterprise Cognition Platform · 2026</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#64748B]">
            <span>59 Components</span><span>·</span><span>6 Planes</span><span>·</span><span>28 Architecture Diagrams</span><span>·</span><span>MCP + A2A</span>
          </div>
        </div>
      </footer>
    </>
  );
}
