/**
 * DermaScan AI API service.
 *
 * Single place that talks to the FastAPI analysis backend. The base URL comes
 * from VITE_API_BASE_URL (falls back to the documented local backend), so no
 * deployment URL is hardcoded anywhere else in the app.
 */

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";

function normalizeBaseUrl(url: string | undefined): string {
  const trimmed = (url ?? "").trim().replace(/\/+$/, "");
  return trimmed.length > 0 ? trimmed : DEFAULT_API_BASE_URL;
}

export const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);

const HEALTH_TIMEOUT_MS = 10_000;
const PREDICT_TIMEOUT_MS = 180_000;

export interface BackendHealth {
  status: string;
  modelLoaded: boolean;
  device: string | null;
  raw: Record<string, unknown>;
}

export interface ClassScore {
  code: string;
  score: number;
}

export interface PredictionResult {
  predictedClass: string;
  className: string;
  modelScore: number;
  classScores: ClassScore[];
  description: string;
  nextSteps: string[];
  heatmapDataUrl: string | null;
  heatmapError: string | null;
  disclaimer: string;
  scoreNote: string;
}

export class ApiError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ApiError";
  }
}

function friendlyNetworkError(cause: unknown): ApiError {
  const host = API_BASE_URL.replace(/^https?:\/\//, "");
  return new ApiError(
    `Could not reach the analysis backend at ${host}. Make sure the FastAPI server is running and accepts requests from this site.`,
    { cause },
  );
}

async function request<T>(path: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, signal: controller.signal });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") {
      throw new ApiError("The backend took too long to respond. Please try again.", { cause });
    }
    throw friendlyNetworkError(cause);
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new ApiError(
      detail ?? `The backend returned an error (${response.status}). Please try again.`,
    );
  }

  try {
    return (await response.json()) as T;
  } catch (cause) {
    throw new ApiError("The backend returned a response we couldn't read.", { cause });
  }
}

async function safeErrorDetail(response: Response): Promise<string | null> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object") {
      const record = body as Record<string, unknown>;
      for (const key of ["detail", "message", "error"]) {
        const value = record[key];
        if (typeof value === "string" && value.trim().length > 0) return value;
      }
    }
  } catch {
    // No JSON body — fall through.
  }
  return null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

/** GET /health — light probe used for the status indicator. */
export async function checkBackendHealth(): Promise<BackendHealth> {
  const raw = asRecord(await request<unknown>("/health", { method: "GET" }, HEALTH_TIMEOUT_MS));
  const status = typeof raw["status"] === "string" ? raw["status"] : "ok";
  return {
    status,
    modelLoaded: raw["model_loaded"] !== false,
    device: typeof raw["device"] === "string" ? raw["device"] : null,
    raw,
  };
}

/** GET /classes — the lesion classes the deployed model supports. */
export async function fetchSupportedClasses(): Promise<string[]> {
  const raw: unknown = await request<unknown>("/classes", { method: "GET" }, HEALTH_TIMEOUT_MS);
  let entries: unknown[] = [];

  if (Array.isArray(raw)) {
    entries = raw;
  } else {
    const record = asRecord(raw);
    const container = ["classes", "data", "items", "results"].find((key) => Array.isArray(record[key]));
    if (container) entries = record[container] as unknown[];
  }

  const codes = entries
    .map((entry) => {
      if (typeof entry === "string") return entry;
      const record = asRecord(entry);
      const value = record["code"] ?? record["class_code"] ?? record["name"] ?? record["class"];
      return typeof value === "string" ? value : null;
    })
    .filter((code): code is string => typeof code === "string" && code.trim().length > 0)
    .map((code) => code.trim().toUpperCase());

  return Array.from(new Set(codes));
}

function normalizeClassScores(value: unknown): ClassScore[] {
  const entries: ClassScore[] = [];

  if (Array.isArray(value)) {
    for (const item of value) {
      if (Array.isArray(item) && typeof item[0] === "string" && typeof item[1] === "number") {
        entries.push({ code: item[0], score: item[1] });
        continue;
      }
      const record = asRecord(item);
      const code = record["code"] ?? record["class_code"] ?? record["class"] ?? record["name"];
      const score = record["score"] ?? record["probability"] ?? record["value"];
      if (typeof code === "string" && typeof score === "number") {
        entries.push({ code, score });
      }
    }
  } else if (value && typeof value === "object") {
    for (const [code, score] of Object.entries(value)) {
      if (typeof score === "number") entries.push({ code, score });
    }
  }

  return entries
    .map((entry) => ({ code: entry.code.toUpperCase(), score: entry.score }))
    .filter((entry) => Number.isFinite(entry.score));
}

function normalizeNextSteps(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((step): step is string => typeof step === "string" && step.trim().length > 0);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value
      .split(/\n+/)
      .map((step) => step.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeHeatmap(value: unknown): string | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  return value.startsWith("data:") ? value : `data:image/png;base64,${value}`;
}

/**
 * POST /predict?include_heatmap=false — multipart upload, field name `file`.
 * Long timeout: real model inference can take a while on CPU.
 */
export async function classifyImage(file: File, options?: { includeHeatmap?: boolean }): Promise<PredictionResult> {
  const includeHeatmap = options?.includeHeatmap ?? false;

  const form = new FormData();
  form.append("file", file);

  const raw = asRecord(
    await request<unknown>(
      `/predict?include_heatmap=${includeHeatmap ? "true" : "false"}`,
      { method: "POST", body: form },
      PREDICT_TIMEOUT_MS,
    ),
  );

  const predictedClass =
    typeof raw.predicted_class === "string" ? raw.predicted_class.toUpperCase() : "";
  const modelScore = typeof raw.model_score === "number" ? raw.model_score : NaN;

  if (!predictedClass) {
    throw new ApiError("The backend response didn't include a predicted class.");
  }

  return {
    predictedClass,
    className: typeof raw.class_name === "string" ? raw.class_name : predictedClass,
    modelScore,
    classScores: normalizeClassScores(raw.class_scores),
    description: typeof raw.description === "string" ? raw.description : "",
    nextSteps: normalizeNextSteps(raw.next_steps),
    heatmapDataUrl: normalizeHeatmap(raw.heatmap_png_base64),
    heatmapError: typeof raw.heatmap_error === "string" ? raw.heatmap_error : null,
    disclaimer: typeof raw.disclaimer === "string" ? raw.disclaimer : "",
    scoreNote: typeof raw.score_note === "string" ? raw.score_note : "",
  };
}
