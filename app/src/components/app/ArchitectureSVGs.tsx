"use client";

/* Precise inline SVG diagrams — crisp text, theme-aware, zero dependencies.
   These render sharper than any generated image for technical diagrams. */

export function SixPlaneStack() {
  return (
    <svg viewBox="0 0 960 620" className="w-full h-auto" role="img" aria-label="Six-plane federated cognition architecture">
      <defs>
        <marker id="arr" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
          <path d="M0,0 L7,2.5 L0,5" fill="currentColor" opacity="0.4"/>
        </marker>
      </defs>

      {/* External */}
      <rect x="60" y="8" width="840" height="30" rx="5" fill="var(--muted)" stroke="var(--border)" strokeWidth="1"/>
      <text x="480" y="28" textAnchor="middle" fontSize="11" fill="var(--muted-fg)" fontWeight="500">Users · External AI Agents (MCP + A2A) · CI/CD Pipelines · Autonomous Workflows</text>

      {/* Plane 1 */}
      <g transform="translate(60,48)">
        <rect width="840" height="74" rx="8" fill="rgb(var(--p1))" fillOpacity="0.06" stroke="rgb(var(--p1))" strokeWidth="1.5"/>
        <text x="16" y="22" fontSize="12" fontWeight="700" fill="rgb(var(--p1))">Experience Plane</text>
        <text x="16" y="38" fontSize="10" fill="var(--muted-fg)">Thin replaceable surfaces — no business logic embedded</text>
        <rect x="16" y="48" width="110" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="71" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Web UI</text>
        <rect x="132" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="182" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">IDE Plugins</text>
        <rect x="238" y="48" width="120" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="298" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">REST/GraphQL</text>
        <rect x="364" y="48" width="110" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="419" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">MCP Server</text>
        <rect x="480" y="48" width="90" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="525" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">CLI / SDKs</text>
        <rect x="576" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="626" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Notifications</text>
      </g>

      {/* Plane 2 */}
      <g transform="translate(60,132)">
        <rect width="840" height="74" rx="8" fill="rgb(var(--p2))" fillOpacity="0.06" stroke="rgb(var(--p2))" strokeWidth="1.5"/>
        <text x="16" y="22" fontSize="12" fontWeight="700" fill="rgb(var(--p2))">Domain Intelligence Plane</text>
        <text x="16" y="38" fontSize="10" fill="var(--muted-fg)">Use-case agents with local Mini-Memory — session context, checkpoints, cached evidence</text>
        <rect x="16" y="48" width="120" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="76" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Architecture Copilot</text>
        <rect x="142" y="48" width="115" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="199" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Incident Investigator</text>
        <rect x="263" y="48" width="120" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="323" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Business Flow Analyzer</text>
        <rect x="389" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="439" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Code Assistant</text>
        <rect x="495" y="48" width="115" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="552" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Executive Briefing</text>
        <rect x="616" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="666" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Skills Fitment</text>
        <rect x="722" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)" strokeDasharray="3,2"/><text x="772" y="62" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">+ Pluggable</text>
      </g>

      {/* Plane 3 */}
      <g transform="translate(60,216)">
        <rect width="840" height="74" rx="8" fill="rgb(var(--p3))" fillOpacity="0.06" stroke="rgb(var(--p3))" strokeWidth="1.5"/>
        <text x="16" y="22" fontSize="12" fontWeight="700" fill="rgb(var(--p3))">Enterprise Cognition Plane · Shared Brain</text>
        <text x="16" y="38" fontSize="10" fill="var(--muted-fg)">Shared reasoning services — OS for enterprise intelligence</text>
        <rect x="16" y="48" width="110" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="71" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Planner / Router</text>
        <rect x="132" y="48" width="115" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="189" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Retrieval Strategist</text>
        <rect x="253" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="303" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Graph Reasoner</text>
        <rect x="359" y="48" width="115" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="416" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Context Assembler</text>
        <rect x="480" y="48" width="110" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="535" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Synthesis/Critic</text>
        <rect x="596" y="48" width="90" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="641" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Policy Agent</text>
        <rect x="692" y="48" width="110" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="747" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Workflow Engine</text>
      </g>

      {/* Plane 4 */}
      <g transform="translate(60,300)">
        <rect width="840" height="74" rx="8" fill="rgb(var(--p4))" fillOpacity="0.06" stroke="rgb(var(--p4))" strokeWidth="1.5"/>
        <text x="16" y="22" fontSize="12" fontWeight="700" fill="rgb(var(--p4))">Knowledge Fabric</text>
        <text x="16" y="38" fontSize="10" fill="var(--muted-fg)">Processed enterprise knowledge — multiple complementary representations</text>
        <rect x="16" y="48" width="95" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="63" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Vector Store</text>
        <rect x="117" y="48" width="110" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="172" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Knowledge Graph</text>
        <rect x="233" y="48" width="95" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="280" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Lexical Index</text>
        <rect x="334" y="48" width="105" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="386" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Document Store</text>
        <rect x="445" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="495" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Metadata Store</text>
        <rect x="551" y="48" width="90" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="596" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Feature Store</text>
        <rect x="647" y="48" width="100" height="20" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="697" y="62" textAnchor="middle" fontSize="9" fill="var(--fg)">Lineage Store</text>
      </g>

      {/* Plane 5 */}
      <g transform="translate(60,384)">
        <rect width="840" height="62" rx="8" fill="rgb(var(--p5))" fillOpacity="0.06" stroke="rgb(var(--p5))" strokeWidth="1.5"/>
        <text x="16" y="22" fontSize="12" fontWeight="700" fill="rgb(var(--p5))">Systems of Record</text>
        <text x="16" y="38" fontSize="10" fill="var(--muted-fg)">Authoritative enterprise systems — augmented, never replaced</text>
        <rect x="16" y="44" width="90" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="61" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">Confluence</text>
        <rect x="110" y="44" width="65" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="142" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">Jira</text>
        <rect x="179" y="44" width="80" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="219" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">Git</text>
        <rect x="263" y="44" width="90" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="308" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">Dynatrace</text>
        <rect x="357" y="44" width="75" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="394" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">Splunk</text>
        <rect x="436" y="44" width="70" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="471" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">OTel</text>
        <rect x="510" y="44" width="70" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="545" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">CMDB</text>
        <rect x="584" y="44" width="100" height="18" rx="4" fill="var(--card)" stroke="var(--border)"/><text x="634" y="56" textAnchor="middle" fontSize="9" fill="var(--fg)">Data Warehouse</text>
      </g>

      {/* Trust Rail */}
      <rect x="910" y="48" width="36" height="398" rx="5" fill="rgb(var(--p6))" fillOpacity="0.08" stroke="rgb(var(--p6))" strokeWidth="1.5" strokeDasharray="6,3"/>
      <text x="928" y="260" textAnchor="middle" fontSize="10" fontWeight="700" fill="rgb(var(--p6))" transform="rotate(90,928,260)">TRUST & OPERATIONS</text>

      {/* Inter-plane arrows */}
      <line x1="480" y1="122" x2="480" y2="130" stroke="var(--muted-fg)" strokeWidth="1" opacity="0.3"/>
      <line x1="480" y1="206" x2="480" y2="214" stroke="var(--muted-fg)" strokeWidth="1" opacity="0.3"/>
      <line x1="480" y1="290" x2="480" y2="298" stroke="var(--muted-fg)" strokeWidth="1" opacity="0.3"/>
      <line x1="480" y1="374" x2="480" y2="382" stroke="var(--muted-fg)" strokeWidth="1" opacity="0.3"/>

      {/* Caption */}
      <text x="480" y="480" textAnchor="middle" fontSize="11" fill="var(--muted-fg)">Each plane scales independently with clear interface boundaries. Trust & Operations spans all layers as a side rail — security is never retrofitted.</text>

      {/* Stats row */}
      <g transform="translate(60,500)">
        <rect width="130" height="50" rx="6" fill="var(--card)" stroke="var(--border)"/><text x="65" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--p2))">6</text><text x="65" y="40" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Planes</text>
        <rect width="130" height="50" rx="6" x="142" fill="var(--card)" stroke="var(--border)"/><text x="207" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--p2))">59</text><text x="207" y="40" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Components</text>
        <rect width="130" height="50" rx="6" x="284" fill="var(--card)" stroke="var(--border)"/><text x="349" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--p2))">5</text><text x="349" y="40" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Retrieval Strategies</text>
        <rect width="130" height="50" rx="6" x="426" fill="var(--card)" stroke="var(--border)"/><text x="491" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--p2))">8</text><text x="491" y="40" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Domain Agents</text>
        <rect width="130" height="50" rx="6" x="568" fill="var(--card)" stroke="var(--border)"/><text x="633" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--p2))">4</text><text x="633" y="40" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Autonomy Levels</text>
        <rect width="130" height="50" rx="6" x="710" fill="var(--card)" stroke="var(--border)"/><text x="775" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="rgb(var(--p2))">2026</text><text x="775" y="40" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Industry Research</text>
      </g>
    </svg>
  );
}

export function RequestFlowSVG() {
  return (
    <svg viewBox="0 0 960 380" className="w-full h-auto" role="img" aria-label="End-to-end request flow through the platform">
      {/* Lifelines - manually rendered for React SVG compatibility */}
      {(()=>{const labels:[string,string][]=[["User",""],["API","Gateway"],["Domain","Agent"],["Planner",""],["Retrieval",""],["Knowledge","Fabric"],["Context","Assembler"],["Synthesis","Critic"],["Policy","Agent"],["Audit","Log"]];
      return labels.map(([l1,l2],i)=>(
        <g key={i}>
          <line x1={60+i*90} y1={30} x2={60+i*90} y2={340} stroke="var(--border)" strokeWidth="1" strokeDasharray="4,4"/>
          <rect x={28+i*90} y={6} width={72} height={l2?24:18} rx="4" fill="rgb(var(--p3))" fillOpacity="0.1" stroke="rgb(var(--p3))" strokeWidth="1"/>
          <text x={60+i*90} y={l2?18:20} textAnchor="middle" fontSize="8" fontWeight="600" fill="var(--fg)">{l1}</text>
          {l2&&<text x={60+i*90} y={30} textAnchor="middle" fontSize="8" fontWeight="600" fill="var(--fg)">{l2}</text>}
        </g>
      ))})()}

      {/* Arrows */}
      {([
        [1,2,40,"Query"], [2,3,70,"Route"], [3,4,100,"Plan"], [4,5,130,"Retrieve"],
        [5,6,160,"Results"], [6,7,190,"Evidence"], [7,8,220,"Pack"],
        [8,9,250,"Verify"], [9,2,280,"Response"], [2,1,310,"Answer"],
        [2,10,310,"Audit"], [9,10,280,"Log"]
      ] as [number,number,number,string][]).map(([from, to, y, label], i) => (
        <g key={i}>
          <line x1={60 + (+from-1)*90 + 32} y1={y} x2={60 + (+to-1)*90 - 32} y2={y} stroke="var(--muted-fg)" strokeWidth="1.5"/>
          <text x={(60 + (+from-1)*90 + 60 + (+to-1)*90) / 2} y={y-4} textAnchor="middle" fontSize="7" fill="var(--muted-fg)">{label}</text>
        </g>
      ))}

      {/* Latency annotation */}
      <rect x="420" y="320" width="520" height="40" rx="6" fill="var(--muted)" stroke="var(--border)"/>
      <text x="680" y="338" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">P95 Latency Targets: Gateway &lt;5ms · Agent Cache &lt;1ms · Retrieval &lt;300ms · Assembly &lt;200ms · Synthesis &lt;2s · Policy &lt;20ms</text>
      <text x="680" y="354" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">Every step emits OpenTelemetry spans with correlation ID · Audit events are immutable with Merkle chaining</text>
    </svg>
  );
}

export function ZeroTrustSVG() {
  return (
    <svg viewBox="0 0 960 280" className="w-full h-auto" role="img" aria-label="Zero-trust retrieval flow with ACL trimming">
      <defs>
        <marker id="arrowRed" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="rgb(var(--danger))"/></marker>
        <marker id="arrowGreen" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="rgb(var(--success))"/></marker>
      </defs>

      {/* Flow */}
      <rect x="30" y="20" width="120" height="50" rx="8" fill="var(--card)" stroke="var(--border)"/>
      <text x="90" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--fg)">User Query</text>
      <text x="90" y="58" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">Role: Developer</text>

      <line x1="155" y1="45" x2="185" y2="45" stroke="var(--fg)" strokeWidth="1.5"/>

      <rect x="190" y="15" width="140" height="60" rx="8" fill="var(--card)" stroke="rgb(var(--p6))" strokeWidth="1.5"/>
      <text x="260" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--fg)">Policy Agent</text>
      <text x="260" y="54" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">OPA/Cedar · ACL Eval</text>
      <text x="260" y="68" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">Pre-retrieval check</text>

      <line x1="335" y1="45" x2="365" y2="45" stroke="var(--fg)" strokeWidth="1.5"/>

      <rect x="370" y="15" width="140" height="60" rx="8" fill="var(--card)" stroke="var(--border)"/>
      <text x="440" y="38" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--fg)">Retrieval</text>
      <text x="440" y="54" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">8 candidates</text>
      <text x="440" y="68" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">Unfiltered</text>

      <line x1="515" y1="45" x2="545" y2="45" stroke="rgb(var(--danger))" strokeWidth="2"/>

      {/* ACL Trim — the critical step */}
      <rect x="550" y="5" width="200" height="80" rx="10" fill="rgb(var(--danger))" fillOpacity="0.08" stroke="rgb(var(--danger))" strokeWidth="2"/>
      <text x="650" y="28" textAnchor="middle" fontSize="12" fontWeight="800" fill="rgb(var(--danger))">ACL TRIM</text>
      <text x="650" y="46" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--fg)">8 documents → 3 authorized</text>
      <text x="650" y="62" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">5 removed before LLM sees them</text>
      <text x="650" y="78" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">Cache segregated by clearance level</text>

      <line x1="755" y1="45" x2="785" y2="45" stroke="rgb(var(--success))" strokeWidth="2"/>

      <rect x="790" y="20" width="110" height="50" rx="8" fill="rgb(var(--success))" fillOpacity="0.1" stroke="rgb(var(--success))" strokeWidth="1.5"/>
      <text x="845" y="42" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--fg)">LLM</text>
      <text x="845" y="58" textAnchor="middle" fontSize="8" fill="var(--muted-fg)">Sees only 3 docs</text>

      {/* Rejected docs */}
      <rect x="190" y="110" width="710" height="80" rx="8" fill="rgb(var(--danger))" fillOpacity="0.05" stroke="rgb(var(--danger))" strokeWidth="1" strokeDasharray="4,2"/>
      <text x="545" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="rgb(var(--danger))">Documents Removed Before LLM Context Window</text>
      <text x="545" y="152" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">salary_data.xlsx — Finance team only · secret_roadmap.md — Exec team only · auth_keys.md — Security team only</text>
      <text x="545" y="170" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">3 more documents — clearance level insufficient · Access decisions logged immutably with Merkle chaining</text>

      {/* Cardinal rule */}
      <rect x="190" y="210" width="710" height="36" rx="8" fill="rgb(var(--warn))" fillOpacity="0.1" stroke="rgb(var(--warn))" strokeWidth="1.5"/>
      <text x="545" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="rgb(var(--warn))">CARDINAL RULE: ACL trimming happens BEFORE the LLM context window — never rely on the model to self-censor unauthorized content</text>
    </svg>
  );
}

export function ContextPipelineSVG() {
  return (
    <svg viewBox="0 0 960 160" className="w-full h-auto" role="img" aria-label="8-stage context assembly pipeline">
      {(()=>{const stages:[string,string,string][]=[["Intent","Analysis","<20ms"],["Query","Rewriting","<50ms"],["Parallel","Retrieval","100-300ms"],["RRF","Fusion","<30ms"],["Cross-Enc","Rerank","50-150ms"],["Gap-Aware","Assembly","50-100ms"],["Token","Budget","MUST PASS"],["Evidence","Pack","Output"]];
      return stages.map(([l1,l2,lat],i)=>(
        <g key={i}>
          <rect x={30+i*115} y={30} width={100} height={65} rx="8" fill="var(--card)" stroke={i===6?"rgb(var(--danger))":"var(--border)"} strokeWidth={i===5?"1.5":"1"}/>
          <text x={80+i*115} y={48} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--fg)">{l1}</text>
          <text x={80+i*115} y={61} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--fg)">{l2}</text>
          <rect x={40+i*115} y={78} width={80} height={14} rx="3" fill="var(--muted)"/>
          <text x={80+i*115} y={88} textAnchor="middle" fontSize="8" fill="var(--muted-fg)">{lat}</text>
          {i<7&&<line x1={132+i*115} y1={62} x2={145+i*115} y2={62} stroke="var(--muted-fg)" strokeWidth="1.5"/>}
        </g>
      ))})()}
      <text x="480" y="130" textAnchor="middle" fontSize="9" fill="var(--muted-fg)">Stage 6 implements AdaGATE gap-aware repair — detects missing entities, fires gap queries, replaces low-utility evidence within budget</text>
    </svg>
  );
}
