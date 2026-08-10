# Company Brain — Enterprise Cognition Platform

Architecture reference and technical encyclopedia for a federated enterprise cognition platform.

## Project Structure

```
brain/
├── app/                    # Next.js 16 application (main deliverable)
│   ├── src/
│   │   ├── app/            # Next.js App Router pages & API routes
│   │   ├── components/     # React components (Sidebar, ContentRenderer)
│   │   └── lib/            # Utilities (content loading, theme)
│   ├── content/            # MDX encyclopedia files (9 sections)
│   ├── public/images/      # Generated architecture diagrams (29 images)
│   └── package.json
├── encyclopedia/           # Source markdown files (59 components)
└── source-materials/       # Original design documents (not in repo)
```

## Quick Start

```bash
cd app
npm install
npm run dev
```

Open http://localhost:3000

## Encyclopedia Contents

| Section | Components | Description |
|---|---|---|
| Architecture Overview | — | Mission, vision, 6-plane architecture, design principles |
| Experience Plane | 7 | Web UI, IDE plugins, API Gateway, MCP Server, CLI/SDKs, Notifications |
| Domain Intelligence Plane | 8 | Architecture Copilot, Incident Investigator, Business Flow Analyzer, Code Assistant, Executive Briefing, Skills Fitment, Competitive Intelligence, Mini-Memory |
| Enterprise Cognition Plane | 9 | Planner/Router, Retrieval Strategist, Graph Reasoner, Code Intelligence, Observability Analyst, Policy Agent, Synthesis/Critic, Context Assembler, Workflow Engine |
| Knowledge Fabric | 13 | Vector Store, Knowledge Graph, Lexical Index, Document Store, Metadata Store, Feature Store, Lineage Store, KU Schema, Chunking, Entity Extraction, Relationship Extraction, Embedding, Ingestion Pipeline |
| Systems of Record | 8 | Confluence, Jira, Git, Dynatrace, Splunk, OTel, CMDB, Data Warehouse connectors |
| Trust & Operations | 8 | Identity & Auth, Policy Engine, ACL Filter, Data Masking, Audit, Observability, Evaluation, Drift Detection |
| Cross-Cutting | 6 | Kubernetes, Kafka, Temporal, Redis, MCP Gateway, A2A Agent Registry |

**Total: 59 components across 6 architectural planes**

## Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS 4
- **Content**: MDX with gray-matter frontmatter
- **Icons**: Lucide React
- **Diagrams**: 29 generated architecture images

## Security

- No API keys in source code
- No .env files committed
- All images generated via API calls with temporary environment variables
