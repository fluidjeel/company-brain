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
