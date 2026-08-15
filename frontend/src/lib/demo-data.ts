export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type RadioEvent = {
  id: string;
  time: string;
  lap: number;
  transcript: string;
  issue: string;
  component: string;
  location: string;
  turn: number | null;
  severity: Severity;
  driverState: string;
  vocalState: number;
  baseline: number;
  lapDelta: number;
  duration: number;
  waveform: number[];
  audioUrl?: string;        // Cloudinary CDN URL — present on real uploaded events
  probableCause: string;
  evidence: string[];
  investigation: string[];
};

export const session = {
  race: "RACE 01",
  circuit: "MONACO CIRCUIT",
  driver: "#27 A. DRIVER",
  driverShort: "A. DRIVER",
  driverNumber: 27,
  lap: 17,
  totalLaps: 57,
  position: "P3",
  tyre: "MEDIUM",
  tyreAge: 12,
  temperature: 26,
  lapTime: "1:13.482",
  bestLap: "1:12.108",
  sectors: [
    { name: "S1", time: "24.118", delta: +0.184 },
    { name: "S2", time: "31.902", delta: +1.412 },
    { name: "S3", time: "17.462", delta: -0.062 },
  ],
  currentVocalState: 82,
  baseline: 28,
};

export const deviation = session.currentVocalState - session.baseline;

const wf = (seed: number) =>
  Array.from({ length: 48 }, (_, i) =>
    Math.round(
      (0.35 + 0.65 * Math.abs(Math.sin(i * 0.7 + seed) * Math.cos(i * 0.21 + seed * 2))) * 100,
    ),
  );

export const radioEvents: RadioEvent[] = [
  {
    id: "ev-001",
    time: "00:42:18",
    lap: 17,
    transcript: "The rear is completely gone through Turn 7.",
    issue: "Rear Grip Loss",
    component: "Rear Axle / Tyres",
    location: "Turn 7",
    turn: 7,
    severity: "CRITICAL",
    driverState: "High Arousal",
    vocalState: 82,
    baseline: 28,
    lapDelta: 3.8,
    duration: 4.2,
    waveform: wf(1),
    probableCause: "Rear grip degradation",
    evidence: [
      "Driver reported issue: rear instability through Turn 7",
      "Driver-state deviation: +54 above vocal baseline",
      "Performance change: +3.8s lap delta versus reference lap",
      "Track location: Turn 7 (Sector 2, low-speed left)",
    ],
    investigation: [
      "Review rear tyre behaviour",
      "Analyse corner-exit telemetry",
      "Compare previous laps",
    ],
  },
  {
    id: "ev-002",
    time: "00:38:04",
    lap: 15,
    transcript: "Front is locking into Turn 9.",
    issue: "Front Lockup",
    component: "Front Brakes",
    location: "Turn 9",
    turn: 9,
    severity: "HIGH",
    driverState: "Elevated",
    vocalState: 64,
    baseline: 28,
    lapDelta: 1.4,
    duration: 3.1,
    waveform: wf(2),
    probableCause: "Front brake bias too far forward under heavy braking",
    evidence: [
      "Driver reported issue: front locking on entry",
      "Driver-state deviation: +36 above vocal baseline",
      "Performance change: +1.4s lap delta",
      "Track location: Turn 9 (Sector 2 braking zone)",
    ],
    investigation: [
      "Review front brake temperatures",
      "Check brake bias history",
      "Compare entry speed across laps",
    ],
  },
  {
    id: "ev-003",
    time: "00:31:56",
    lap: 12,
    transcript: "Tyres are sliding a lot.",
    issue: "Tyre Sliding",
    component: "Tyres",
    location: "Turn 4",
    turn: 4,
    severity: "MEDIUM",
    driverState: "Slightly Elevated",
    vocalState: 47,
    baseline: 28,
    lapDelta: 0.7,
    duration: 2.4,
    waveform: wf(3),
    probableCause: "Tyre surface overheating",
    evidence: [
      "Driver reported issue: general sliding",
      "Driver-state deviation: +19 above vocal baseline",
      "Performance change: +0.7s lap delta",
      "Track location: Turn 4 (Sector 1)",
    ],
    investigation: [
      "Review tyre surface temperatures",
      "Check stint degradation curve",
      "Compare with previous stint",
    ],
  },
  {
    id: "ev-004",
    time: "00:24:11",
    lap: 9,
    transcript: "Engine feels a bit flat.",
    issue: "Power Drop",
    component: "Power Unit",
    location: "Back Straight",
    turn: null,
    severity: "LOW",
    driverState: "Baseline",
    vocalState: 31,
    baseline: 28,
    lapDelta: 0.2,
    duration: 2.0,
    waveform: wf(4),
    probableCause: "Deployment mapping variation",
    evidence: [
      "Driver reported issue: reduced straight-line performance",
      "Driver-state deviation: +3 (within baseline)",
      "Performance change: +0.2s lap delta",
      "Track location: Back Straight",
    ],
    investigation: [
      "Review ERS deployment trace",
      "Check fuel mixture setting",
      "Compare top speed by lap",
    ],
  },
];

export const criticalEvent = radioEvents[0]!;

export const severityCounts = {
  CRITICAL: radioEvents.filter((e) => e.severity === "CRITICAL").length,
  HIGH: radioEvents.filter((e) => e.severity === "HIGH").length,
  MEDIUM: radioEvents.filter((e) => e.severity === "MEDIUM").length,
  LOW: radioEvents.filter((e) => e.severity === "LOW").length,
};

export const lapData = Array.from({ length: 17 }, (_, i) => {
  const lap = i + 1;
  const ev = radioEvents.find((e) => e.lap === lap);
  const base = 73.1;
  const delta =
    (ev ? ev.lapDelta : 0) + Math.sin(lap * 1.4) * 0.18 + (lap > 13 ? (lap - 13) * 0.12 : 0);
  return {
    lap,
    lapTime: +(base + delta).toFixed(3),
    delta: +delta.toFixed(3),
    vocalState: Math.round(
      Math.min(95, 26 + Math.abs(Math.sin(lap * 0.9)) * 8 + (ev ? ev.vocalState - 30 : 0)),
    ),
    baseline: 28,
    s1: +(24.0 + Math.sin(lap) * 0.15 + (ev ? ev.lapDelta * 0.15 : 0)).toFixed(3),
    s2: +(31.4 + Math.cos(lap) * 0.2 + (ev ? ev.lapDelta * 0.6 : 0)).toFixed(3),
    s3: +(17.4 + Math.sin(lap * 0.5) * 0.1 + (ev ? ev.lapDelta * 0.25 : 0)).toFixed(3),
    event: ev ? ev.severity : null,
    speaking: ev ? ev.duration : 0,
  };
});

export const sectorComparison = [
  { sector: "S1", current: 24.118, best: 23.912, reference: 23.98 },
  { sector: "S2", current: 31.902, best: 30.44, reference: 30.61 },
  { sector: "S3", current: 17.462, best: 17.402, reference: 17.44 },
];

export const pipelineStages = [
  { key: "ingest", label: "Audio Ingestion", detail: "Team radio stream buffered" },
  { key: "asr", label: "Speech Recognition", detail: "Transcribing driver channel" },
  { key: "vocal", label: "Vocal State Analysis", detail: "Arousal / stress estimation" },
  { key: "semantic", label: "Semantic Analysis", detail: "Issue + component extraction" },
  { key: "baseline", label: "Driver Baseline", detail: "Comparing to personal baseline" },
  { key: "lap", label: "Lap Alignment", detail: "Aligning radio to lap + corner" },
  { key: "fusion", label: "Multimodal Fusion", detail: "Correlating state and performance" },
];

export const severityColor: Record<Severity, string> = {
  CRITICAL: "var(--sev-critical)",
  HIGH: "var(--sev-high)",
  MEDIUM: "var(--sev-medium)",
  LOW: "var(--sev-low)",
};

export function getEvent(id: string) {
  return radioEvents.find((e) => e.id === id);
}
