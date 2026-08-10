# Company Brain — Technical Encyclopedia

## Purpose

This directory contains the complete technical specification for the **Enterprise Cognition Platform ("Company Brain")** — a federated enterprise cognition platform that enables humans and autonomous software agents to understand, reason over, and act upon enterprise knowledge.

This encyclopedia is the **single source of truth** for all architectural decisions, component specifications, and implementation guidance. It covers every component across all six architectural planes, plus cross-cutting concerns.

## How to Use

1. Start with `00-architecture-overview.md` for the mission, vision, design principles, and the 6-plane architecture.
2. Read each plane's file (01–06) for detailed component specifications.
3. Reference `07-cross-cutting.md` for deployment, security, and operational concerns.
4. Use `08-glossary.md` for canonical terminology definitions.

## File Index

| File | Contents | Components |
|---|---|---|
| `00-architecture-overview.md` | Mission, vision, 6-plane architecture, design principles, protocol stack | N/A |
| `01-experience-plane.md` | User-facing interaction channels | 7 |
| `02-domain-intelligence-plane.md` | Use-case-specific autonomous agents | 8 |
| `03-enterprise-cognition-plane.md` | Shared brain reasoning services | 9 |
| `04-knowledge-fabric.md` | Processed enterprise knowledge stores | 13 |
| `05-systems-of-record.md` | Authoritative enterprise source connectors | 8 |
| `06-trust-operations.md` | Governance, security, observability, evaluation | 8 |
| `07-cross-cutting.md` | Deployment, event bus, workflows, caching, protocols | 6 |
| `08-glossary.md` | Canonical terminology | N/A |

**Total components: 59**

## Per-Component Structure

Each component entry follows a consistent structure:

1. **What It Is** — Plain-English summary (2-3 sentences)
2. **How It Works** — Detailed technical explanation
3. **What Value It Brings** — Problem solved, who benefits
4. **Technical Implementation** — Concrete technology, configuration, interfaces, schemas
5. **Alternatives Considered** — What else could be used
6. **Why Alternatives Are Discouraged** — Specific drawbacks
7. **Failure Modes** — What breaks, how to detect, how to recover
8. **Observability** — Metrics, logs, traces, alerts
9. **Dependencies** — Upstream and downstream
10. **Evolution Path** — Phase 1 → Phase 5 progression

## Non-Negotiables

- No AI-generated placeholder text. Every sentence must carry technical weight.
- No hand-waving. If a technology is named, explain why it was chosen over alternatives.
- No assumed perfection. Every component has failure modes — document them.
- No isolated thinking. Every component must specify its dependencies.
- No version lock-in. Every component must describe its evolution across phases.
