import {
  HealthResponse,
  IncidentListResponse,
  MetricsResponse,
  TriageRequest,
  TriageResult,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE_URL}/health`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Health check failed with status: ${res.status}`);
  }
  return res.json();
}

export async function triggerTriage(
  payload: TriageRequest
): Promise<TriageResult> {
  const res = await fetch(`${API_BASE_URL}/triage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Triage failed (${res.status}): ${errorText}`);
  }
  return res.json();
}

export async function fetchIncidents(
  limit = 10,
  offset = 0
): Promise<IncidentListResponse> {
  const res = await fetch(
    `${API_BASE_URL}/incidents?limit=${limit}&offset=${offset}`,
    {
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch incidents: ${res.status}`);
  }
  return res.json();
}

export async function fetchMetrics(): Promise<MetricsResponse> {
  const res = await fetch(`${API_BASE_URL}/metrics`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch metrics: ${res.status}`);
  }
  return res.json();
}
