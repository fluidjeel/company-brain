# 01 — Experience Plane

## Overview

The Experience Plane provides interaction channels for humans and external systems. It is the **only** plane visible to end users. Every surface is a stateless client of the planes below — it translates user intent into API calls and renders structured responses. No business logic, retrieval logic, prompt templates, workflow state, or enterprise knowledge lives here.

The Experience Plane has **seven components**.

---

## Component 1: Web UI

### What It Is
A browser-based interactive dashboard and exploration interface for the enterprise cognition platform. Built as a single-page application, it provides search, visualization, and configuration capabilities for power users, architects, and business leaders.

### How It Works
The Web UI authenticates via OAuth2/OIDC against the enterprise identity provider (Okta, Azure AD, or equivalent). After authentication, all requests flow through the API Gateway (Component 4) with a bearer token. The UI maintains a WebSocket connection for streaming responses and real-time notifications. State management uses a client-side cache (React Query / TanStack Query) with stale-while-revalidate semantics. The UI never queries the Knowledge Fabric directly — every request traverses the full stack: UI → API Gateway → Domain Agent → Enterprise Cognition Plane → Knowledge Fabric → response.

The UI renders structured evidence packs (not raw text) — displaying citations as clickable links to source documents, dependency graphs as interactive force-directed layouts, and timelines as zoomable chronologies. It is built with React 18+ using Next.js 14 App Router for server-side rendering of initial page loads and client-side hydration for interactivity.

### What Value It Brings
- Provides a single pane of glass for all enterprise intelligence queries
- Enables non-developers (PMs, leaders, business analysts) to query the brain without learning APIs
- Visualizes complex relationships (dependency graphs, business flows) in interactive formats
- Serves as the primary configuration interface for platform administrators

### Technical Implementation
- **Framework**: Next.js 14 (App Router) with React 18+
- **Styling**: Tailwind CSS 3.4+ with shadcn/ui component library
- **State**: TanStack Query v5 for server state, Zustand for UI state
- **Auth**: NextAuth.js v5 with OAuth2/OIDC provider
- **Streaming**: Server-Sent Events for long-running agent responses
- **Visualization**: D3.js v7 for dependency graphs, Recharts for metrics dashboards
- **Deployment**: Static export served from CDN; no Node.js server required at runtime
- **Performance**: Lighthouse score ≥ 95; First Contentful Paint < 1.5s; Time to Interactive < 3s

### Alternatives Considered
1. **Angular**: More opinionated structure but heavier bundle, smaller ecosystem for AI/ML visualization components, steeper learning curve for contributors
2. **Svelte**: Excellent performance but smaller community, fewer production-grade component libraries, less enterprise adoption
3. **Vue.js**: Good developer experience but less mature server-side rendering, smaller talent pool for enterprise hiring
4. **Flutter Web**: Excellent for cross-platform but poor SEO, large bundle, limited web-specific API access

### Why Alternatives Are Discouraged
React/Next.js is chosen because: (a) largest ecosystem of AI/ML visualization libraries, (b) Next.js App Router provides optimal SSR/SSG/ISR strategies for an encyclopedia-style app, (c) shadcn/ui provides accessible, customizable components without vendor lock-in, (d) largest talent pool for hiring, (e) Vercel/Cloudflare deployment support for global edge delivery.

### Failure Modes
1. **WebSocket disconnection during streaming response**: UI falls back to polling the agent status endpoint every 2 seconds. After 3 failed polls, displays "Connection lost — response will appear when reconnected."
2. **Initial SSR fails (JavaScript disabled or slow network)**: Static HTML shell renders with loading skeleton. Hydration retries with exponential backoff.
3. **Browser storage full (localStorage/sessionStorage quota exceeded)**: UI degrades to memory-only caching with warning banner.
4. **Auth token expires mid-session**: TanStack Query interceptor detects 401, triggers silent token refresh via refresh_token grant. If refresh fails, redirects to login with return URL preserved.

### Observability
- **Client-side metrics**: Page load time, Time to Interactive, WebSocket connection latency, API error rate by endpoint
- **RUM**: Real User Monitoring via Web Vitals (LCP, INP, CLS) exported to platform observability
- **Error tracking**: Unhandled exceptions and unhandled promise rejections captured via window.onerror and reported to platform audit service
- **Usage analytics**: Feature adoption (which agents are queried most), search patterns, session duration — anonymized, opt-in

### Dependencies
- **Depends on**: API Gateway (Component 4) for all data access, Identity & Auth Service (Component 46) for authentication, Notification Service (Component 7) for push events
- **Depended on by**: Nothing — the Web UI is a leaf node. No other component depends on it.

### Evolution Path
- **Phase 1**: Basic search interface, text responses with citations, simple admin panel
- **Phase 2**: Interactive dependency graph visualization, streaming responses, dark mode
- **Phase 3**: Drag-and-drop dashboard builder, custom alert configuration, real-time metrics
- **Phase 4**: Collaborative features (shared queries, annotated results), executive briefing mode
- **Phase 5**: AR/VR enterprise topology exploration, voice interface, predictive "ask before you need to" suggestions

---

## Component 2: VS Code Extension

### What It Is
A VS Code extension that provides in-flow developer assistance — architecture questions, code understanding, impact analysis, and dependency lookup — directly within the editor. Developers never leave their IDE to query the enterprise brain.

### How It Works
The extension registers as a VS Code Language Model Provider (since VS Code 1.82+), appearing as a selectable model in the Copilot Chat interface. Alternatively, it provides a custom sidebar panel and command palette commands. It communicates with the platform via the same REST API Gateway as all other clients, using the developer's SSO credentials for authentication. Repository context (current file, git remote, branch) is automatically included in queries but never leaves the enterprise boundary.

Key features: (a) right-click a symbol → "Explain with Enterprise Brain" → retrieves documentation, ownership, dependencies, and recent incidents affecting that symbol; (b) inline code lens showing dependency count and last-changed date for imported modules; (c) pre-commit impact analysis — before pushing, the extension queries "what depends on what I changed?" and shows affected services; (d) streaming responses appear in the VS Code output panel with syntax-highlighted code blocks and clickable source citations.

The extension implements incremental context retrieval — it doesn't send the entire codebase with every query. Instead, it sends the current file's AST path, git remote URL, and branch name. The server-side Code Intelligence Agent resolves symbols, traverses the call graph, and returns only relevant context.

### What Value It Brings
- Developer stays in flow — no context switching to a browser or documentation site
- Pre-commit impact analysis catches breaking changes before CI runs
- Symbol-level intelligence reduces codebase onboarding time from weeks to days
- Repository-aware routing means answers are always scoped to the right codebase

### Technical Implementation
- **Extension API**: VS Code Extension API v1.82+ with Language Model Provider support
- **Language**: TypeScript 5.x, compiled with esbuild for fast startup
- **Auth**: VS Code Authentication API with custom OAuth2 provider
- **Streaming**: NDJSON over HTTP with AbortController for cancellation
- **Caching**: LRU cache (100MB max) stored in VS Code globalState, invalidated on git branch switch
- **Activation**: Activate on `workspaceContains:.git` — always active in git repos
- **Performance**: Activation time < 200ms; query response streaming begins < 500ms

### Alternatives Considered
1. **Language Server Protocol (LSP) integration**: Would provide deeper IDE integration but requires running a language server per repo, adds deployment complexity, and limits to supported languages
2. **GitHub Copilot Extension**: Simpler integration but vendor-locked to GitHub, limited to Copilot Chat surface, can't add custom panels
3. **Web-based IDE (no extension)**: Works for any IDE but loses in-editor context, requires browser tab switching, no code lens

### Why Alternatives Are Discouraged
VS Code Extension is chosen because: (a) VS Code has 75%+ market share among developers, (b) the extension API is mature with LM Provider support, (c) code lens and inline decorations provide non-intrusive intelligence that web-based alternatives cannot match, (d) extension can be published to both VS Code and Cursor marketplaces.

### Failure Modes
1. **Extension fails to activate (corrupted install)**: VS Code shows activation error; user can reload window or reinstall from marketplace
2. **API Gateway unreachable**: Extension falls back to offline mode — shows cached results with staleness indicator, queues queries for retry
3. **Auth token expired**: Triggers VS Code authentication flow; if user cancels, shows last-known-good cached data with "re-authenticate to refresh" prompt
4. **Query timeout (>30s)**: Shows partial results with "analysis incomplete — narrow your query or try again" message

### Observability
- **Metrics**: Activation time, query latency (p50/p95/p99), cache hit rate, error rate by endpoint
- **Traces**: One span per query from extension → API Gateway (correlation ID propagated)
- **Events**: Activation, deactivation, feature usage (which command was used), exception reports

### Dependencies
- **Depends on**: API Gateway (Component 4), Identity & Auth Service (Component 46), Code Intelligence Agent (Component 19)
- **Depended on by**: Nothing — leaf node

### Evolution Path
- **Phase 1**: Basic Q&A in sidebar, symbol-level explain, streaming text responses
- **Phase 2**: Code lens for dependencies and ownership, pre-commit impact analysis
- **Phase 3**: Inline suggested fixes for breaking changes, automated PR description generation
- **Phase 4**: Pair-programming mode — agent observes edits and proactively surfaces relevant context
- **Phase 5**: Autonomous refactoring suggestions with impact analysis and rollback plans

---

## Component 3: JetBrains Plugin

### What It Is
A JetBrains IDE plugin (IntelliJ IDEA, GoLand, PyCharm, WebStorm) providing the same in-flow enterprise intelligence as the VS Code extension, adapted for the JetBrains platform.

### How It Works
The plugin registers as a Tool Window and adds actions to the editor context menu. It uses the JetBrains Plugin SDK (IntelliJ Platform) with Kotlin/JVM for core logic and a JavaScript webview for rich response rendering. Communication with the platform uses the same REST API Gateway. The plugin leverages JetBrains' Program Structure Interface (PSI) for deep code intelligence — it can resolve symbols, find usages, and traverse call graphs natively, reducing the server-side load for code-specific queries.

The plugin supports: (a) right-click → "Analyze Impact" on any symbol, (b) tool window panel with search, history, and streaming responses, (c) gutter icons showing dependency count and incident status for imported symbols, (d) intention actions that suggest enterprise queries based on code context.

### What Value It Brings
- Serves the ~25% of developers using JetBrains IDEs (especially in Java/Kotlin/Go ecosystems)
- PSI integration provides deeper code intelligence than VS Code's text-based approach
- Consistent experience across IntelliJ, GoLand, PyCharm, and WebStorm from a single plugin

### Technical Implementation
- **Language**: Kotlin 2.x (JVM target 17) for plugin core, JavaScript for webview UI
- **Platform**: IntelliJ Platform SDK 2024.1+
- **UI**: JCEF (JetBrains Chromium Embedded Framework) webview for response rendering
- **Auth**: OAuth2 via system browser with callback to plugin
- **PSI Integration**: ProgramStructureInterface for symbol resolution, FindUsagesProvider for dependency analysis
- **Performance**: Plugin startup < 500ms; PSI queries < 50ms for local resolution

### Alternatives Considered
Same analysis as VS Code Extension, plus:
1. **Single LSP-based plugin for all editors**: Would reduce implementation cost but loses JetBrains-specific PSI capabilities and UI integration quality
2. **CLI-only tool (no plugin)**: Lowest implementation cost but worst developer experience — requires terminal context switching

### Failure Modes, Observability, Dependencies, Evolution Path
Essentially mirrors the VS Code Extension (Component 2), with JetBrains-specific adaptations. Key difference: PSI integration means some code intelligence queries can be answered locally without server round-trips, reducing latency and API load.

---

## Component 4: REST/GraphQL API Gateway

### What It Is
The single entry point for all programmatic access to the enterprise cognition platform. All clients — Web UI, IDE plugins, CLI, SDKs, external systems — route through this gateway. It handles authentication, rate limiting, request routing, and protocol translation.

### How It Works
The API Gateway is deployed as a Kong Gateway cluster (3+ nodes behind a cloud load balancer). It authenticates every request via OAuth2 token introspection (opaque tokens) or JWT validation (transparent tokens) against the Identity & Auth Service. After authentication, it enriches the request with principal context (user ID, roles, clearance level, tenant ID) and forwards it to the appropriate backend service.

Routing rules:
- `POST /agents/*` → Domain Intelligence Plane (agent-specific routing)
- `POST /brain/*` → Enterprise Cognition Plane (shared brain services)
- `GET /knowledge/*` → Knowledge Fabric (direct read access for dashboards)
- `POST /admin/*` → Admin service (configuration, user management)
- `GET /health` → Health check (no auth required)
- WebSocket `wss://` → Upgrade to streaming connection for long-running agent tasks

Rate limiting is per-principal with tiered quotas: Developer (100 req/min), Power User (500 req/min), Service Account (1000 req/min), Admin (unlimited). Rate limit headers (X-RateLimit-*) are included in every response.

The gateway implements circuit breaking: if a backend service exceeds 50% error rate over a 30-second window, the circuit opens and requests are rejected with 503 until the service recovers. Half-open probes are sent every 10 seconds to test recovery.

Request/response transformation: the gateway normalizes incoming requests to a standard internal format and transforms backend responses (adding correlation IDs, standardizing error formats, injecting rate limit headers).

### What Value It Brings
- Single authentication and authorization enforcement point — no backend service handles auth directly
- Rate limiting prevents any single client from overwhelming the platform
- Circuit breaking prevents cascading failures when a backend service degrades
- Protocol translation enables REST clients without changing internal gRPC services
- Centralized logging of every API call for audit and analytics

### Technical Implementation
- **Technology**: Kong Gateway 3.x (OSS) deployed on Kubernetes
- **Auth plugins**: OAuth2 Introspection + JWT + mTLS (for service-to-service)
- **Rate limiting**: Kong rate-limiting plugin with Redis backend (cluster mode)
- **Circuit breaking**: Custom Kong plugin with Prometheus metrics
- **Observability**: Prometheus metrics endpoint, OpenTelemetry trace propagation, structured JSON logging
- **Configuration**: Declarative configuration via Kong's db-less mode, stored in Git, applied via CI/CD
- **Performance**: P99 latency overhead < 5ms; handles 50,000 req/sec per node

### Alternatives Considered
1. **Envoy Proxy**: Lower latency, better service mesh integration, but lacks built-in plugin ecosystem for auth/rate-limiting. Requires separate control plane (Istio, Gloo).
2. **AWS API Gateway**: Fully managed, zero ops, but vendor-locked, limited custom plugin capability, expensive at high volume
3. **NGINX + Lua**: Highly performant but requires custom Lua scripting for auth/rate-limiting, harder to maintain
4. **Traefik**: Kubernetes-native, simpler configuration, but less mature plugin ecosystem, fewer enterprise auth integrations

### Why Alternatives Are Discouraged
Kong is chosen because: (a) rich plugin ecosystem for OAuth2, JWT, rate limiting, circuit breaking — no custom code for standard features, (b) db-less declarative configuration fits GitOps workflows, (c) high performance (built on OpenResty/NGINX), (d) large community and enterprise support, (e) not cloud-vendor-locked.

### Failure Modes
1. **All Kong nodes unavailable**: Cloud load balancer health check fails; traffic routed to disaster recovery standby cluster
2. **Redis rate-limit backend unavailable**: Kong falls back to in-memory rate limiting (less accurate for multi-node, but prevents total failure)
3. **Auth introspection endpoint timeout**: Kong rejects requests with 503 after 5-second timeout; no unauthenticated request reaches backend
4. **Configuration push fails (broken declarative config)**: Kong continues running with last-known-good configuration; alerts CI/CD pipeline

### Observability
- **Metrics**: request_count, request_latency_p95, error_rate, rate_limit_hits, circuit_breaker_state per route and backend
- **Traces**: Span per gateway hop with propagated trace_id from client or generated if missing
- **Logs**: Structured JSON per request: timestamp, method, path, status, latency, principal_id, correlation_id
- **Alerts**: Error rate > 1%, p95 latency > 100ms, circuit open for any backend, rate limit hits spike

### Dependencies
- **Depends on**: Identity & Auth Service (Component 46), Redis Cache Layer (Component 57)
- **Depended on by**: Web UI, VS Code Extension, JetBrains Plugin, CLI/SDKs, external systems — essentially everything in the Experience Plane

### Evolution Path
- **Phase 1**: Basic Kong deployment with OAuth2, rate limiting, REST routing
- **Phase 2**: Add GraphQL support via Kong's GraphQL plugin, WebSocket upgrade for streaming
- **Phase 3**: Add mTLS for service-to-service calls, custom circuit breaker plugin
- **Phase 4**: Add API versioning with automatic deprecation notices, GraphQL federation
- **Phase 5**: Multi-region gateway with latency-based routing, edge-compute request transformation (Cloudflare Workers)

---

## Component 5: MCP Server

### What It Is
A Model Context Protocol (MCP) server that exposes the enterprise brain's capabilities as standardized tools consumable by any MCP-compatible AI client — Claude Desktop, ChatGPT, Gemini, or custom agents. This is the primary interface for external AI systems to use the enterprise brain as a tool.

### How It Works
The MCP Server implements the MCP specification (2024-11-05 spec, updated June 2025 with auth roles and token protection). It runs as a separate service that communicates via JSON-RPC 2.0 over HTTP/SSE or stdio transport. AI clients discover available tools via the `tools/list` method and invoke them via `tools/call`.

The server exposes these tools:
- `search_enterprise_knowledge`: Hybrid retrieval across the Knowledge Fabric. Input: natural language query, filters (source types, freshness, clearance level). Output: typed evidence pack with citations.
- `trace_business_flow`: Multi-hop graph traversal from a business capability to its technical implementation. Input: capability name or service name. Output: dependency chain with ownership and health status.
- `analyze_service_impact`: Impact analysis for a proposed change. Input: service name + change description. Output: affected services, teams, capabilities, and blast radius score.
- `retrieve_incident_history`: Pattern-matched incident retrieval. Input: incident symptoms or service name. Output: similar historical incidents with RCA summaries and resolution steps.
- `explain_code_symbol`: Symbol-level code intelligence. Input: repository + symbol name. Output: definition, callers, callees, documentation, and recent changes.

Each tool call is authenticated via OAuth2 bearer token (the AI client's user has authenticated with the enterprise IdP). The MCP server enforces the same rate limits, authorization policies, and audit logging as the REST API Gateway. It does NOT bypass any security layer.

The server implements the MCP Gateway pattern: a centralized directory of tools, OAuth via enterprise IdP, protection against prompt injection (input sanitization), and usage dashboards.

### What Value It Brings
- Makes the enterprise brain consumable by any MCP-compatible AI client without custom integration
- Standardizes tool definitions — one tool schema works across Claude, ChatGPT, Gemini, and custom agents
- Enables external AI agents to reason over enterprise data with proper governance — they get answers, not raw data
- The MCP Gateway pattern centralizes administration: one place to manage tool access, rate limits, and audit

### Technical Implementation
- **Language**: TypeScript (Node.js 20+) using @modelcontextprotocol/sdk
- **Transport**: HTTP + SSE (for remote clients) and stdio (for local/CLI clients)
- **Auth**: OAuth 2.0 with Device Code flow and PKCE, per June 2025 MCP spec
- **Tool registry**: JSON file stored in Git, hot-reloaded on change
- **Prompt injection detection**: Input validation pipeline — reject inputs containing instruction-like patterns, excessive length, or known attack signatures
- **Performance**: Tool discovery < 10ms; tool invocation latency equals backend service latency + < 5ms overhead

### Alternatives Considered
1. **Custom tool protocol per AI client**: N×M integration problem. Each new AI client needs a custom adapter. Auth is inconsistent. Tool discovery is manual. Rejected for obvious scalability reasons.
2. **OpenAPI-based tool exposure**: Works for REST clients but AI agents need structured tool schemas (JSON Schema for inputs/outputs), not REST endpoint descriptions. MCP is purpose-built for this.
3. **LangChain Tool interface**: Python-only, limited client support, not a standard. MCP is language-agnostic with SDKs in Python, JS, Java, Go, .NET.

### Why Alternatives Are Discouraged
MCP is chosen because: (a) it is the de facto standard — 97M+ monthly SDK downloads, (b) June 2025 spec with formalized auth, (c) language-agnostic with 5+ official SDKs, (d) supported by Claude, ChatGPT, Gemini, and growing ecosystem, (e) the MCP Gateway pattern provides centralized governance that custom protocols lack.

### Failure Modes
1. **MCP SDK version mismatch with client**: Version negotiation via MCP protocol handshake; server declares supported spec version; if incompatible, client receives clear error with version requirements
2. **Tool execution timeout**: MCP server returns structured error with partial results and timeout indicator; client can retry with narrower scope
3. **Prompt injection detected**: Input rejected with 400; audit event logged; repeated attempts from same principal trigger rate limiting
4. **Auth token refresh failure during long-running tool call**: Server proactively checks token expiry before starting execution; if token would expire mid-execution, requests refresh before starting

### Observability
- **Metrics**: tool_calls_by_name, tool_latency_p95, tool_error_rate, active_connections, auth_failures
- **Traces**: MCP span as parent of internal backend spans — full trace from AI client to Knowledge Fabric
- **Logs**: Per-tool-call: client_id, tool_name, input_hash, status, latency, error, correlation_id

### Dependencies
- **Depends on**: API Gateway (Component 4) for backend access, Identity & Auth Service (Component 46) for OAuth2, MCP Gateway (Component 58) for tool registry and governance
- **Depended on by**: External AI clients (Claude, ChatGPT, Gemini, custom agents)

### Evolution Path
- **Phase 1**: Basic MCP stdio server with 3 core tools, dev-focused
- **Phase 2**: HTTP+SSE transport, all 5 tools, OAuth2 auth
- **Phase 3**: MCP Gateway with centralized governance, usage dashboards, prompt injection detection
- **Phase 4**: Streaming tool results for long-running queries, tool composition (chain multiple tools)
- **Phase 5**: Cross-org MCP federation — expose tools to trusted partner organizations via A2A

---

## Component 6: CLI + SDKs

### What It Is
Command-line interface and language-specific SDKs (Python, Go, TypeScript) for automation, scripting, and programmatic access to the enterprise brain. These are the interfaces for CI/CD pipelines, infrastructure-as-code, and custom tooling.

### How It Works
The CLI is a single Go binary (compiled for Linux, macOS, Windows) that wraps the REST API with ergonomic commands, structured output formatting (JSON, YAML, table, CSV), and configuration file management. It supports: `cb query "..."` for ad-hoc queries, `cb analyze impact --service payment-api` for impact analysis, `cb incident investigate --alert-id ...` for incident investigation, and `cb config` for managing API endpoint and auth configuration.

The SDKs provide idiomatic wrappers: Python SDK uses dataclasses and async/await, Go SDK uses structs and contexts, TypeScript SDK uses interfaces and Promises. All three SDKs handle authentication (OAuth2 client credentials for CI/CD, device code flow for interactive use), retry with exponential backoff, streaming responses via async iterators, and local caching of frequent queries.

### What Value It Brings
- Enables CI/CD pipeline integration — pre-deployment impact analysis as a build step
- Infrastructure-as-code — Terraform providers can query the brain for dependency validation
- Automation of repetitive queries — scheduled drift detection, nightly impact reports
- Polyglot support — teams can use their preferred language

### Technical Implementation
- **CLI**: Go 1.22+, compiled with goreleaser, distributed via Homebrew, apt, choco, and direct download
- **Python SDK**: Python 3.10+, published to PyPI, type-hinted, async and sync clients
- **Go SDK**: Go 1.21+, published as Go module, context-based cancellation, structured logging
- **TypeScript SDK**: TypeScript 5.x, published to npm, tree-shakeable, works in Node.js and Deno
- **Auth**: All use OAuth2 with PKCE; service accounts for CI/CD; device code flow for interactive

### Alternatives Considered
1. **OpenAPI-generated SDKs**: Auto-generated from OpenAPI spec — fast to create but produce non-idiomatic code, poor error handling, and no streaming support
2. **GraphQL-only SDK (no REST)**: Single endpoint, flexible queries, but complex caching, harder to stream, less CI/CD-friendly
3. **gRPC-only CLI/SDK**: High performance but requires HTTP/2, harder to debug (binary protocol), less firewall-friendly

### Why Alternatives Are Discouraged
Hand-written idiomatic SDKs are chosen because: (a) they provide the best developer experience — idiomatic patterns, proper error types, streaming iterators, (b) they handle edge cases that generated code misses — retry with backoff, token refresh, connection pooling, (c) REST as the primary protocol ensures maximum compatibility — any HTTP client can interact with the API even without an SDK.

### Failure Modes
1. **CLI binary incompatible with OS version**: Download page detects OS/arch and offers correct binary; fallback to building from source (go install)
2. **SDK version incompatible with API version**: SDK checks API version on first request; if incompatible, logs clear error with upgrade instructions
3. **Network proxy blocks API access**: SDKs support HTTPS_PROXY environment variable and custom TLS certificate configuration

### Observability
- **Metrics**: SDK version adoption, CLI command frequency, error rates by SDK language
- **Traces**: Correlation ID propagated from SDK through all backend services

### Dependencies
- **Depends on**: API Gateway (Component 4), Identity & Auth Service (Component 46)
- **Depended on by**: CI/CD pipelines, automation scripts, custom tooling, Terraform providers

### Evolution Path
- **Phase 1**: CLI with query and analyze commands, Python SDK (sync only)
- **Phase 2**: Go SDK, TypeScript SDK, streaming support in all SDKs
- **Phase 3**: Async Python SDK, CLI plugin system for custom commands
- **Phase 4**: SDK-based local caching with offline support, Terraform provider
- **Phase 5**: WASM-based SDK for browser usage, edge-compute SDK (Cloudflare Workers)

---

## Component 7: Notification Service

### What It Is
A service that delivers proactive insights and alerts to users via their preferred channels — webhooks, Slack, email, and in-app notifications. This is how the platform tells you something before you ask.

### How It Works
The Notification Service consumes events from a dedicated Kafka topic (`platform.notifications`). Events are published by various platform components: the Drift Detection Service publishes architecture drift events, the Incident Investigator publishes RCA completion events, the Evaluation Pipeline publishes quality regression events, and the Workflow Engine publishes approval-required events.

The service maintains per-user notification preferences (channels, frequency, digests) in the Metadata Store. It applies delivery rules: critical alerts go to all channels immediately, informational updates go to the user's preferred channel, and low-priority notifications are batched into hourly or daily digests.

Channel adapters: (a) Webhook — POST to configured URL with HMAC-SHA256 signature for verification, (b) Slack — Slack Block Kit formatted messages via incoming webhook or Slack API, (c) Email — HTML and plain text via SMTP or SendGrid API, (d) In-App — WebSocket push to connected Web UI clients.

### What Value It Brings
- Proactive intelligence — "Architecture drift detected in Payment Service" arrives before the incident
- Approval workflows — "RCA ready for review" reaches the on-call SRE on their preferred channel
- Reduced alert fatigue — per-user preferences, batching, and severity-based routing
- Audit trail — every notification delivery is logged for compliance

### Technical Implementation
- **Language**: Go 1.22+
- **Message broker**: Kafka consumer group (at-least-once delivery with idempotency keys)
- **Template engine**: Handlebars (server-side rendered, no XSS surface)
- **Delivery**: Async with per-channel worker pools; failed deliveries retry with exponential backoff (max 3 attempts, then dead-letter)
- **Preferences**: Stored in PostgreSQL (Metadata Store), cached in Redis with 5-minute TTL
- **Performance**: < 5 seconds from event publish to notification delivery (p95)

### Alternatives Considered
1. **Third-party notification service (PagerDuty, Opsgenie)**: Rich incident management features but vendor-locked, limited customization for non-incident notifications, per-user pricing at scale
2. **Cron-based polling (no event-driven push)**: Simpler but adds latency (up to polling interval) and unnecessary load on source systems
3. **WebSocket-only (no email/Slack)**: Real-time but misses users not actively connected, no offline delivery

### Why Alternatives Are Discouraged
The in-house event-driven approach is chosen because: (a) the platform already has Kafka — adding a notification consumer is incremental, (b) multi-channel support is table-stakes for enterprise adoption, (c) per-user preference management with batching reduces alert fatigue, which third-party services don't customize well, (d) avoids per-user pricing that becomes expensive at enterprise scale.

### Failure Modes
1. **Kafka consumer lag**: Monitor consumer group offset lag; if > 1000 messages behind, scale consumer replicas
2. **Channel adapter failure (e.g., Slack API down)**: Failed delivery goes to per-channel retry queue with exponential backoff; after 3 failures, dead-letter with alert to platform ops
3. **Notification preference DB unavailable**: Falls back to default preferences (email for critical, digest for rest) cached in Redis; if Redis also unavailable, holds events until DB recovers
4. **Duplicate delivery (Kafka at-least-once semantics)**: Idempotency key per notification; clients deduplicate on receipt

### Observability
- **Metrics**: notifications_published, notifications_delivered, delivery_latency_p95, delivery_failure_rate, per-channel metrics
- **Alerts**: Dead-letter queue size > 10, delivery failure rate > 5%, consumer lag > 1000

### Dependencies
- **Depends on**: Kafka Event Bus (Component 55), Metadata Store (Component 29), Redis Cache Layer (Component 57)
- **Depended on by**: Web UI (in-app notifications), External systems (webhooks), Users (Slack, email)

### Evolution Path
- **Phase 1**: Email + Slack for critical alerts, simple webhook delivery
- **Phase 2**: In-app notification center in Web UI, per-user preferences
- **Phase 3**: Digest batching, severity-based routing, HMAC-signed webhooks
- **Phase 4**: ML-based notification prioritization (learn what each user actually reads), predictive alerts
- **Phase 5**: Cross-org notification federation, mobile push notifications
