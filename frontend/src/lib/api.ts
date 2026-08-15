/**
 * API client for the Silent Co-Driver backend.
 * All functions talk to http://localhost:8000/api
 * and return data shaped exactly like the types in demo-data.ts.
 */

import type { RadioEvent, Severity } from "./demo-data";

const BASE = "http://localhost:8000/api";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error((err as { detail?: string }).detail ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

// ── Session ───────────────────────────────────────────────────────────────────

export type ApiSession = {
  sessionId: string;
  race: string;
  circuit: string;
  driver: string;
  driverShort: string;
  driverNumber: number;
  lap: number;
  totalLaps: number;
  position: string;
  tyre: string;
  tyreAge: number;
  temperature: number;
  lapTime: string;
  bestLap: string;
  sectors: { name: string; time: string; delta: number }[];
  currentVocalState: number;
  baseline: number;
  status: string;
};

export function fetchSession(): Promise<ApiSession> {
  return get<ApiSession>("/session");
}

// ── Events ────────────────────────────────────────────────────────────────────

export function fetchEvents(severity?: Severity): Promise<RadioEvent[]> {
  const q = severity ? `?severity=${severity}` : "";
  return get<RadioEvent[]>(`/events${q}`);
}

export function fetchEvent(id: string): Promise<RadioEvent> {
  return get<RadioEvent>(`/events/${id}`);
}

export function fetchCriticalEvent(): Promise<RadioEvent> {
  return get<RadioEvent>("/events/critical");
}

// ── Telemetry ─────────────────────────────────────────────────────────────────

export type ApiLap = {
  lap: number;
  lapTime: number;
  delta: number;
  vocalState: number;
  baseline: number;
  s1: number;
  s2: number;
  s3: number;
  event: Severity | null;
  speaking: number;
};

export type ApiSector = {
  sector: string;
  current: number;
  best: number;
  reference: number;
};

export function fetchLaps(): Promise<ApiLap[]> {
  return get<ApiLap[]>("/telemetry/laps");
}

export function fetchSectors(): Promise<ApiSector[]> {
  return get<ApiSector[]>("/telemetry/sectors");
}

// ── Pipeline stages ───────────────────────────────────────────────────────────

export type ApiPipelineStage = {
  key: string;
  label: string;
  detail: string;
};

export function fetchPipelineStages(): Promise<ApiPipelineStage[]> {
  return get<ApiPipelineStage[]>("/pipeline/stages");
}

// ── Health ────────────────────────────────────────────────────────────────────

export type ApiHealth = {
  status: string;
  version: string;
  appName: string;
  database: { status: string; connected: boolean };
};

export function fetchHealth(): Promise<ApiHealth> {
  return get<ApiHealth>("/health");
}

// ── Upload (real audio analysis) ──────────────────────────────────────────────

export async function uploadAudio(
  file: File,
  lap: number = 1,
): Promise<RadioEvent> {
  const form = new FormData();
  form.append("file", file);
  form.append("lap", String(lap));
  form.append("session_id", "");

  const res = await fetch(`${BASE}/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error((err as { detail?: string }).detail ?? res.statusText);
  }
  return res.json() as Promise<RadioEvent>;
}
