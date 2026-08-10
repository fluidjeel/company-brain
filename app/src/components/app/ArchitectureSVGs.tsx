"use client";

/* Inline SVG diagrams — all colors hardcoded for dark mode readability.
   Text: #F8FAFC  |  Secondary text: #CBD5E1  |  Muted: #94A3B8
   Connectors: #475569  |  Borders: #334155  |  Surfaces: #111827
   Plane fills: rgba with 8% opacity  */

const P = { /* plane colors + fills */
  p1: { stroke: '#A78BFA', fill: 'rgba(167,139,250,.08)' },
  p2: { stroke: '#60A5FA', fill: 'rgba(96,165,250,.08)' },
  p3: { stroke: '#22D3EE', fill: 'rgba(34,211,238,.08)' },
  p4: { stroke: '#34D399', fill: 'rgba(52,211,153,.08)' },
  p5: { stroke: '#FBBF24', fill: 'rgba(251,191,36,.08)' },
  p6: { stroke: '#F87171', fill: 'rgba(248,113,113,.08)' },
};
const T = { white: '#F8FAFC', secondary: '#CBD5E1', muted: '#94A3B8' };
const S = { connector: '#475569', border: '#334155', card: '#111827', muted: '#1F2937' };
const C = { success: '#34D399', warn: '#FBBF24', danger: '#F87171' };

export function SixPlaneStack() {
  return (
    <svg viewBox="0 0 960 620" className="w-full h-auto" role="img" aria-label="Six-plane federated cognition architecture">
      <defs>
        <marker id="arr" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
          <path d="M0,0 L7,2.5 L0,5" fill={S.connector}/>
        </marker>
      </defs>
      {/* External */}
      <rect x="60" y="8" width="840" height="30" rx="5" fill={S.muted} stroke={S.border} strokeWidth="1"/>
      <text x="480" y="28" textAnchor="middle" fontSize="12" fill={T.secondary} fontWeight="500">Users · External AI Agents (MCP + A2A) · CI/CD Pipelines · Autonomous Workflows</text>

      {/* Plane layers */}
      {[
        [48, P.p1, 'Experience Plane', 'Thin replaceable surfaces — no business logic embedded',
          ['Web UI','IDE Plugins','REST/GraphQL','MCP Server','CLI / SDKs','Notifications']],
        [132, P.p2, 'Domain Intelligence Plane', 'Use-case agents with local Mini-Memory — session context, checkpoints, cached evidence',
          ['Architecture Copilot','Incident Investigator','Business Flow Analyzer','Code Assistant','Executive Briefing','Skills Fitment']],
        [216, P.p3, 'Enterprise Cognition Plane · Shared Brain', 'Shared reasoning services — OS for enterprise intelligence',
          ['Planner / Router','Retrieval Strategist','Graph Reasoner','Context Assembler','Synthesis/Critic','Policy Agent','Workflow Engine']],
        [300, P.p4, 'Knowledge Fabric', 'Processed enterprise knowledge — multiple complementary representations',
          ['Vector Store','Knowledge Graph','Lexical Index','Document Store','Metadata Store','Feature Store','Lineage Store']],
        [384, P.p5, 'Systems of Record', 'Authoritative enterprise systems — augmented, never replaced',
          ['Confluence','Jira','Git','Dynatrace','Splunk','OTel','CMDB','Data Warehouse']],
      ].map(([y, plane, title, desc, items]: any, pi) => (
        <g key={pi} transform={`translate(60,${y})`}>
          <rect width="840" height={pi===4?62:74} rx="8" fill={plane.fill} stroke={plane.stroke} strokeWidth="1.5"/>
          <text x="16" y="22" fontSize="13" fontWeight="700" fill={plane.stroke}>{title}</text>
          <text x="16" y="38" fontSize="10" fill={T.muted}>{desc}</text>
          {items.map((item: string, ii: number) => (
            <g key={ii}>
              <rect x={16+ii*(820/items.length)} y="46" width={790/items.length} height="20" rx="4" fill={S.card} stroke={S.border}/>
              <text x={16+ii*(820/items.length)+(790/items.length)/2} y="60" textAnchor="middle" fontSize="10" fill={T.white}>{item}</text>
            </g>
          ))}
        </g>
      ))}

      {/* Trust Rail */}
      <rect x="910" y="48" width="36" height="398" rx="5" fill={P.p6.fill} stroke={P.p6.stroke} strokeWidth="1.5" strokeDasharray="6,3"/>
      <text x="928" y="260" textAnchor="middle" fontSize="10" fontWeight="700" fill={P.p6.stroke} transform="rotate(90,928,260)">TRUST & OPERATIONS</text>

      {/* Inter-plane arrows */}
      {[122,206,290,374].map((y, i) => (
        <line key={i} x1="480" y1={y} x2="480" y2={y+8} stroke={S.connector} strokeWidth="1.5" opacity="0.4"/>
      ))}

      {/* Caption */}
      <text x="480" y="480" textAnchor="middle" fontSize="12" fill={T.muted}>Each plane scales independently with clear interface boundaries. Trust & Operations spans all layers as a side rail — security is never retrofitted.</text>

      {/* Stats row */}
      <g transform="translate(60,500)">
        {[['6','Planes'],['59','Components'],['5','Retrieval Strategies'],['8','Domain Agents'],['4','Autonomy Levels'],['2026','Industry Research']].map(([v, l], i) => (
          <g key={i} transform={`translate(${i*142},0)`}>
            <rect width="130" height="50" rx="6" fill={S.card} stroke={S.border}/>
            <text x="65" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fill="#60A5FA">{v}</text>
            <text x="65" y="40" textAnchor="middle" fontSize="9" fill={T.muted}>{l}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function RequestFlowSVG() {
  return (
    <svg viewBox="0 0 960 380" className="w-full h-auto" role="img" aria-label="End-to-end request flow through the platform">
      {(()=>{const labels:[string,string][]=[["User",""],["API","Gateway"],["Domain","Agent"],["Planner",""],["Retrieval",""],["Knowledge","Fabric"],["Context","Assembler"],["Synthesis","Critic"],["Policy","Agent"],["Audit","Log"]];
      return labels.map(([l1,l2],i)=>(
        <g key={i}>
          <line x1={60+i*90} y1={30} x2={60+i*90} y2={340} stroke={S.border} strokeWidth="1" strokeDasharray="4,4"/>
          <rect x={28+i*90} y={6} width={72} height={l2?24:18} rx="4" fill={P.p3.fill} stroke={P.p3.stroke} strokeWidth="1"/>
          <text x={60+i*90} y={l2?18:20} textAnchor="middle" fontSize="9" fontWeight="600" fill={T.white}>{l1}</text>
          {l2&&<text x={60+i*90} y={32} textAnchor="middle" fontSize="9" fontWeight="600" fill={T.white}>{l2}</text>}
        </g>
      ))})()}

      {([
        [1,2,40,"Query"],[2,3,70,"Route"],[3,4,100,"Plan"],[4,5,130,"Retrieve"],
        [5,6,160,"Results"],[6,7,190,"Evidence"],[7,8,220,"Pack"],
        [8,9,250,"Verify"],[9,2,280,"Response"],[2,1,310,"Answer"],
        [2,10,310,"Audit"],[9,10,280,"Log"]
      ] as [number,number,number,string][]).map(([from,to,y,label],i)=>(
        <g key={i}>
          <line x1={60+(+from-1)*90+32} y1={y} x2={60+(+to-1)*90-32} y2={y} stroke={S.connector} strokeWidth="1.5"/>
          <text x={(60+(+from-1)*90+60+(+to-1)*90)/2} y={y-4} textAnchor="middle" fontSize="8" fill={T.muted}>{label}</text>
        </g>
      ))}

      <rect x="420" y="320" width="520" height="40" rx="6" fill={S.muted} stroke={S.border}/>
      <text x="680" y="338" textAnchor="middle" fontSize="10" fill={T.secondary}>P95 Latency Targets: Gateway &lt;5ms · Agent Cache &lt;1ms · Retrieval &lt;300ms · Assembly &lt;200ms · Synthesis &lt;2s · Policy &lt;20ms</text>
      <text x="680" y="354" textAnchor="middle" fontSize="9" fill={T.muted}>Every step emits OpenTelemetry spans with correlation ID · Audit events are immutable with Merkle chaining</text>
    </svg>
  );
}

export function ZeroTrustSVG() {
  return (
    <svg viewBox="0 0 960 280" className="w-full h-auto" role="img" aria-label="Zero-trust retrieval flow with ACL trimming">
      <defs>
        <marker id="arrowRed" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill={C.danger}/></marker>
        <marker id="arrowGreen" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill={C.success}/></marker>
      </defs>

      {/* Flow boxes */}
      <rect x="30" y="20" width="120" height="50" rx="8" fill={S.card} stroke={S.border}/>
      <text x="90" y="42" textAnchor="middle" fontSize="12" fontWeight="600" fill={T.white}>User Query</text>
      <text x="90" y="58" textAnchor="middle" fontSize="9" fill={T.muted}>Role: Developer</text>
      <line x1="155" y1="45" x2="185" y2="45" stroke={T.secondary} strokeWidth="1.5"/>

      <rect x="190" y="15" width="140" height="60" rx="8" fill={S.card} stroke={P.p6.stroke} strokeWidth="1.5"/>
      <text x="260" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill={T.white}>Policy Agent</text>
      <text x="260" y="54" textAnchor="middle" fontSize="9" fill={T.muted}>OPA/Cedar · ACL Eval</text>
      <text x="260" y="68" textAnchor="middle" fontSize="9" fill={T.muted}>Pre-retrieval check</text>
      <line x1="335" y1="45" x2="365" y2="45" stroke={T.secondary} strokeWidth="1.5"/>

      <rect x="370" y="15" width="140" height="60" rx="8" fill={S.card} stroke={S.border}/>
      <text x="440" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill={T.white}>Retrieval</text>
      <text x="440" y="54" textAnchor="middle" fontSize="9" fill={T.muted}>8 candidates</text>
      <text x="440" y="68" textAnchor="middle" fontSize="9" fill={T.muted}>Unfiltered</text>
      <line x1="515" y1="45" x2="545" y2="45" stroke={C.danger} strokeWidth="2"/>

      {/* ACL Trim */}
      <rect x="550" y="5" width="200" height="80" rx="10" fill="rgba(248,113,113,.08)" stroke={C.danger} strokeWidth="2"/>
      <text x="650" y="28" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.danger}>ACL TRIM</text>
      <text x="650" y="46" textAnchor="middle" fontSize="11" fontWeight="600" fill={T.white}>8 documents → 3 authorized</text>
      <text x="650" y="62" textAnchor="middle" fontSize="9" fill={T.muted}>5 removed before LLM sees them</text>
      <text x="650" y="78" textAnchor="middle" fontSize="9" fill={T.muted}>Cache segregated by clearance level</text>
      <line x1="755" y1="45" x2="785" y2="45" stroke={C.success} strokeWidth="2"/>

      <rect x="790" y="20" width="110" height="50" rx="8" fill="rgba(52,211,153,.1)" stroke={C.success} strokeWidth="1.5"/>
      <text x="845" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill={T.white}>LLM</text>
      <text x="845" y="58" textAnchor="middle" fontSize="9" fill={T.muted}>Sees only 3 docs</text>

      {/* Rejected docs */}
      <rect x="190" y="110" width="710" height="80" rx="8" fill="rgba(248,113,113,.05)" stroke={C.danger} strokeWidth="1" strokeDasharray="4,2"/>
      <text x="545" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill={C.danger}>Documents Removed Before LLM Context Window</text>
      <text x="545" y="152" textAnchor="middle" fontSize="10" fill={T.muted}>salary_data.xlsx — Finance team only · secret_roadmap.md — Exec team only · auth_keys.md — Security team only</text>
      <text x="545" y="170" textAnchor="middle" fontSize="10" fill={T.muted}>3 more documents — clearance level insufficient · Access decisions logged immutably with Merkle chaining</text>

      {/* Cardinal rule */}
      <rect x="190" y="210" width="710" height="36" rx="8" fill="rgba(251,191,36,.1)" stroke={C.warn} strokeWidth="1.5"/>
      <text x="545" y="234" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.warn}>CARDINAL RULE: ACL trimming happens BEFORE the LLM context window — never rely on the model to self-censor unauthorized content</text>
    </svg>
  );
}

export function ContextPipelineSVG() {
  return (
    <svg viewBox="0 0 960 160" className="w-full h-auto" role="img" aria-label="8-stage context assembly pipeline">
      {(()=>{const stages:[string,string,string][]=[["Intent","Analysis","&lt;20ms"],["Query","Rewriting","&lt;50ms"],["Parallel","Retrieval","100-300ms"],["RRF","Fusion","&lt;30ms"],["Cross-Enc","Rerank","50-150ms"],["Gap-Aware","Assembly","50-100ms"],["Token","Budget","MUST PASS"],["Evidence","Pack","Output"]];
      return stages.map(([l1,l2,lat],i)=>(
        <g key={i}>
          <rect x={30+i*115} y={30} width={100} height={65} rx="8" fill={S.card} stroke={i===6?C.danger:S.border} strokeWidth={i===5?'1.5':'1'}/>
          <text x={80+i*115} y={48} textAnchor="middle" fontSize="10" fontWeight="600" fill={T.white}>{l1}</text>
          <text x={80+i*115} y={61} textAnchor="middle" fontSize="10" fontWeight="600" fill={T.white}>{l2}</text>
          <rect x={40+i*115} y={78} width={80} height={14} rx="3" fill={S.muted}/>
          <text x={80+i*115} y={88} textAnchor="middle" fontSize="8" fill={T.muted}>{lat}</text>
          {i<7&&<line x1={132+i*115} y1={62} x2={145+i*115} y2={62} stroke={S.connector} strokeWidth="1.5"/>}
        </g>
      ))})()}
      <text x="480" y="130" textAnchor="middle" fontSize="10" fill={T.muted}>Stage 6 implements AdaGATE gap-aware repair — detects missing entities, fires gap queries, replaces low-utility evidence within budget</text>
    </svg>
  );
}
