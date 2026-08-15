/**
 * React Query hooks wrapping the API client.
 * Use these in pages when demoMode is OFF to fetch real data.
 */

import { useQuery } from "@tanstack/react-query";
import {
  fetchSession,
  fetchEvents,
  fetchEvent,
  fetchCriticalEvent,
  fetchLaps,
  fetchSectors,
  fetchPipelineStages,
  fetchHealth,
} from "./api";
import type { Severity } from "./demo-data";

const STALE = 15_000; // 15 seconds

export const useSession = () =>
  useQuery({ queryKey: ["session"], queryFn: fetchSession, staleTime: STALE });

export const useEvents = (severity?: Severity) =>
  useQuery({
    queryKey: ["events", severity ?? "ALL"],
    queryFn: () => fetchEvents(severity),
    staleTime: STALE,
  });

export const useEvent = (id: string) =>
  useQuery({
    queryKey: ["event", id],
    queryFn: () => fetchEvent(id),
    staleTime: STALE,
    enabled: !!id,
  });

export const useCriticalEvent = () =>
  useQuery({ queryKey: ["events", "critical"], queryFn: fetchCriticalEvent, staleTime: STALE });

export const useLaps = () =>
  useQuery({ queryKey: ["laps"], queryFn: fetchLaps, staleTime: STALE });

export const useSectors = () =>
  useQuery({ queryKey: ["sectors"], queryFn: fetchSectors, staleTime: STALE });

export const usePipelineStages = () =>
  useQuery({ queryKey: ["pipeline-stages"], queryFn: fetchPipelineStages, staleTime: 60_000 });

export const useHealth = () =>
  useQuery({ queryKey: ["health"], queryFn: fetchHealth, staleTime: 10_000, retry: false });
