# 05 — Systems of Record

## Overview

The Systems of Record plane contains authoritative enterprise systems that the platform augments but never replaces. Each connector is an adapter that ingests data from one source system into the Knowledge Fabric. Existing ownership, governance, and retention policies are preserved — the platform never becomes the system of record.

This plane has **eight components** — one connector framework plus seven source-specific connectors (Component 45: Data Warehouse Connector is the eighth).

---

## Component 38: Confluence Connector

### What It Is
The adapter that ingests Confluence documentation into the Knowledge Fabric — pages, attachments, page hierarchies, and access control lists. Confluence is the primary source of architecture documentation, runbooks, and team wikis.

### How It Works
The connector registers a Confluence webhook for page create/update/delete events. On each event, it fetches the full page content (with HTML-to-Markdown normalization), page metadata (author, space, labels, created/updated timestamps), page hierarchy (parent page, child pages), attachments (with OCR for images), and page ACLs (space permissions, page restrictions). The connector also runs a periodic full sync (weekly by default) to catch any missed webhook events and detect deleted pages.

Content is published to the `raw.confluence` Kafka topic. The Ingestion Pipeline (Component 37) handles chunking, entity extraction, embedding, and indexing. The connector handles rate limiting (Confluence API limits vary by instance) with exponential backoff and checkpointing — if a sync fails mid-way, it resumes from the last successfully processed page.

### What Value It Brings
- Architecture documentation becomes queryable — "show me the Payment Service architecture" retrieves the actual Confluence page, not an outdated copy
- ACL preservation — Confluence page restrictions are mapped to KU ACLs, so restricted pages remain restricted in the brain
- Attachment intelligence — diagrams, screenshots, and PDFs are OCR-processed and searchable
- Page hierarchy preserved — parent-child relationships become graph edges for hierarchical navigation

### Technical Implementation
- **Language**: Go 1.22+ (concurrent page fetching, efficient JSON processing)
- **Confluence API**: REST API v2 (Cloud) or v1 (Data Center/Server)
- **Sync strategy**: Webhook for real-time + periodic full sync (weekly) for completeness
- **ACL mapping**: Confluence space permissions + page restrictions → KU ACL entries (principal, role, scope)
- **Attachment handling**: Tika for text extraction, Tesseract for OCR on images, embedded in page content with reference
- **Rate limiting**: Configurable requests/second per Confluence instance, exponential backoff on 429

### Alternatives Considered
1. **Confluence Data Center export (XML backup)**: Complete but batch-only — no real-time updates; days of staleness between syncs. Rejected for real-time use.
2. **Confluence Search API (no full ingestion)**: Lower infrastructure cost but can't enrich content (no entity extraction, no relationship mapping, no embedding). Rejected because search-only misses the point — we need to understand content, not just find it.
3. **Manual documentation in the platform (bypass Confluence)**: Forces dual-writing — architects must update both Confluence AND the platform. Rejected on usability grounds.

### Why Alternatives Are Discouraged
The connector approach wins because: (a) Confluence remains the system of record — no workflow change for authors, (b) webhook-based sync means content is indexed within seconds of publishing, (c) ACL preservation means the brain respects Confluence's security model, (d) full content ingestion enables entity extraction and relationship mapping that search-only approaches can't do.

### Failure Modes
1. **Webhook delivery failure (Confluence webhook down/network issue)**: Missed events caught by periodic full sync — max staleness = sync interval (weekly default, configurable)
2. **Rate limit exceeded during full sync**: Backoff and resume — full sync may take hours for large instances; checkpointing prevents restart from beginning
3. **Page ACL format change (Confluence updates their API)**: Connector version pinned to Confluence API version; CI/CD tests against Confluence API mocks; format changes detected in staging environment
4. **Attachment too large for OCR processing**: Skips OCR for attachments > 50MB; indexed by filename and page context only

### Observability
- **Metrics**: pages_ingested, webhook_events_processed, sync_lag_seconds, acl_mapping_success_rate, attachment_ocr_success_rate
- **Traces**: Connector span with attributes: pages_processed, bytes_ingested, sync_type (webhook/full)
- **Alerts**: Sync lag > 1 hour (webhook), sync lag > 8 days (full sync), error rate > 5%

### Dependencies
- **Depends on**: Kafka Event Bus (55), Confluence instance (external)
- **Depended on by**: Ingestion Pipeline (37) — consumes raw.confluence topic

### Evolution Path
- **Phase 1**: Basic page ingestion, webhook-based, text-only, simple ACL mapping
- **Phase 2**: Attachment OCR, page hierarchy as graph edges, periodic full sync with checkpointing
- **Phase 3**: Smart synchronization — only re-ingest pages with actual content changes (hash-based), inline comment ingestion
- **Phase 4**: Cross-instance federation (multiple Confluence instances → unified brain), automated content quality scoring
- **Phase 5**: Predictive content recommendations — "This page is frequently queried after incidents; consider promoting to runbook"

---

## Components 39–45: Jira, Git, Dynatrace, Splunk, OTel, CMDB, Data Warehouse Connectors

These seven connectors follow the same adapter pattern as the Confluence Connector (Component 38) with source-specific adaptations. Each implements: webhook/poll for real-time sync, periodic full sync for completeness, rate limiting with backoff, checkpointing for resume, and ACL mapping to KU permissions.

Key technical differentiators:

**Jira Connector (39)**: Issue-link graph mapping — Jira issue links (blocks, relates to, duplicates) become graph edges between JiraIssue nodes. Incremental sync via `updatedSince` parameter. Comment threading preserved. Sprint/version metadata attached.

**Git Connector (40)**: Clone-on-change strategy — webhook triggers `git fetch` for changed branches. Commit → file mapping via `git diff-tree`. Blame-to-symbol resolution for code ownership. PR metadata (title, description, reviewers) ingested as document chunks linked to repository. Branch strategy awareness — default branch indexed with higher authority.

**Dynatrace Connector (41)**: Trace pagination via Dynatrace API with time-window batching (30-min windows). Service graph extraction — Dynatrace Smartscape topology mapped to Knowledge Graph Service nodes (reconciled with CMDB and documentation). Cost guardrails — configurable max API calls/hour to control Dynatrace API costs.

**Splunk Connector (42)**: Saved search polling — pre-configured Splunk saved searches run on schedule, results ingested as log batch documents. Log sampling for high-volume sources (configurable: 100% for critical, 10% for debug). Cost guardrails — Splunk search concurrency limits prevent overloading the Splunk cluster.

**OTel Connector (43)**: Streaming gRPC collector — OpenTelemetry spans streamed directly to the platform via OTLP protocol. Span normalization to canonical model, service naming unification (multiple naming conventions → canonical service name), span deduplication (exact match on trace_id + span_id + content_hash).

**CMDB Connector (44)**: CI (Configuration Item) relationship mapping — CMDB relationships (runs_on, depends_on, managed_by) mapped to Knowledge Graph edges. Ownership reconciliation — CMDB owner compared with code authorship and documentation ownership; conflicts flagged for manual resolution.

**Data Warehouse Connector (45)**: Analytical query federation — the connector does NOT ingest the entire data warehouse. Instead, it registers Iceberg/Snowflake tables as queryable sources in the Knowledge Fabric metadata. SQL/analytics queries from the Retrieval Strategist are translated to the warehouse's SQL dialect and executed live — the warehouse remains the system of record for analytical data.

Each connector is an independently deployable service, scaled based on source volume. All publish to Kafka topics consumed by the unified Ingestion Pipeline. Each implements the same observability, failure mode, and evolution path patterns as Component 38.
