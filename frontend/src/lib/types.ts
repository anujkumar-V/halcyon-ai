export interface TriageRequest {
  raw_log: string;
  service_name?: string;
  environment?: string;
  vendor_hint?: string;
  affected_users_estimate?: number;
}

export interface VendorEvidence {
  vendor_name: string;
  status_page_url?: string | null;
  is_outage_detected: boolean;
  scraped_summary: string;
}

export interface BlastRadius {
  affected_services: string[];
  affected_endpoints: string[];
  affected_users_estimate: number;
  severity_level: string;
  dependency_chain?: string[];
}

export interface RevenueBurn {
  burn_rate_per_minute: number;
  currency: string;
  tier_weight: string;
  calculation_rationale: string;
  total_burn_estimated: number;
}

export interface HotfixArtifact {
  diff: string;
  rollback_command: string;
  is_automated_rollback_safe: boolean;
}

export interface IncidentCommunications {
  slack_update: string;
  public_status_notice: string;
}

export interface MTTRMetrics {
  ai_triage_latency_seconds: number;
  human_baseline_seconds: number;
  time_saved_seconds: number;
  estimated_revenue_saved: number;
}

export interface TriageResult {
  incident_id: string;
  title: string;
  classification: "CODE_BUG" | "VENDOR_OUTAGE";
  confidence_score: number;
  severity: "P0" | "P1" | "P2" | "P3" | "P4";
  scrubbed_log: string;
  vendor_evidence: VendorEvidence;
  blast_radius: BlastRadius;
  revenue_burn: RevenueBurn;
  root_cause_analysis: string;
  hotfix: HotfixArtifact;
  communications: IncidentCommunications;
  mttr_metrics: MTTRMetrics;
  created_at: string;
}

export interface HealthResponse {
  status: "healthy" | "degraded";
  version: string;
  timestamp: string;
  database: {
    connected: boolean;
    journal_mode: string;
  };
  integrations: {
    olostep_configured: boolean;
    gemini_configured: boolean;
  };
}

export interface MetricsSummary {
  total_incidents_triaged: number;
  code_bugs_count: number;
  vendor_outages_count: number;
  avg_ai_triage_latency_seconds: number;
  human_baseline_latency_seconds: number;
  total_time_saved_hours: number;
  total_revenue_saved_usd: number;
}

export interface MetricsTimelineItem {
  incident_id: string;
  title: string;
  timestamp: string;
  ai_seconds: number;
  human_seconds: number;
  classification: string;
  revenue_saved_usd: number;
}

export interface MetricsResponse {
  summary: MetricsSummary;
  latency_distribution: {
    p50_seconds: number;
    p95_seconds: number;
    p99_seconds: number;
  };
  recent_triage_timeline: MetricsTimelineItem[];
}

export interface IncidentListItem {
  incident_id: string;
  title: string;
  service_name: string;
  severity: string;
  classification: string;
  confidence_score: number;
  burn_rate_per_minute: number;
  ai_triage_latency_seconds: number;
  created_at: string;
}

export interface IncidentListResponse {
  total: number;
  limit: number;
  offset: number;
  items: IncidentListItem[];
}
