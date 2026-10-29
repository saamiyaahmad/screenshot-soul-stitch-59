
/**
 * DermaScan AI API service.
 * Connects the React frontend to the public Hugging Face Gradio Space.
 */

import { Client, handle_file } from "@gradio/client";

const SPACE_ID = "saamiyaaaaa/dermascan-ai";

const HEALTH_TIMEOUT_MS = 10_000;
const PREDICT_TIMEOUT_MS = 180_000;

const CLASS_INFO: Record<string, string> = {
  AKIEC: "Actinic keratoses / intraepithelial carcinoma",
  BCC: "Basal cell carcinoma",
  BKL: "Benign keratosis-like lesion",
  DF: "Dermatofibroma",
  MEL: "Melanoma",
  NV: "Melanocytic nevus (mole)",
  VASC: "Vascular lesion",
};

const DISPLAY_TO_CODE = Object.fromEntries(
  Object.entries(CLASS_INFO).map(([code, name]) => [
    `${name} (${code.toLowerCase()})`.toLowerCase(),
    code,
  ]),
);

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

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object"
    ? (value as UnknownRecord)
    : {};
}

function getString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function getCode(label: string): string {
  const normalized = label.trim().toLowerCase();

  if (DISPLAY_TO_CODE[normalized]) {
    return DISPLAY_TO_CODE[normalized];
  }

  const match = normalized.match(/\(([a-z]+)\)\s*$/);
  const matchedCode = match?.[1]?.toUpperCase();
  if (matchedCode && CLASS_INFO[matchedCode]) {
    return matchedCode;
  }

  const upper = label.trim().toUpperCase();
  return CLASS_INFO[upper] ? upper : upper;
}

function normalizeScores(value: unknown): ClassScore[] {
  const record = asRecord(value);

  // Gradio Label may return { label, confidences: [{label, confidence}] }.
  const confidences = record["confidences"];

  if (Array.isArray(confidences)) {
    return confidences.flatMap((item) => {
      const entry = asRecord(item);
      const label = getString(entry["label"]);
      const score = entry["confidence"];

      if (!label || typeof score !== "number" || !Number.isFinite(score)) {
        return [];
      }

      return [{ code: getCode(label), score }];
    });
  }

  // Also support a plain { "Class name": score } result.
  return Object.entries(record).flatMap(([label, score]) => {
    if (typeof score !== "number" || !Number.isFinite(score)) {
      return [];
    }

    return [{ code: getCode(label), score }];
  });
}

/** Checks whether the Hugging Face Space can be reached. */
export async function checkBackendHealth(): Promise<BackendHealth> {
  try {
    const client = await Promise.race([
      Client.connect(SPACE_ID),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("Connection timed out")),
          HEALTH_TIMEOUT_MS,
        ),
      ),
    ]);

    return {
      status: "ok",
      modelLoaded: true,
      device: null,
      raw: { space: SPACE_ID, connected: true },
    };
  } catch (cause) {
    throw new ApiError(
      "Could not connect to the DermaScan AI Hugging Face Space. Please try again shortly.",
      { cause },
    );
  }
}

/** The seven classes supported by the deployed model. */
export async function fetchSupportedClasses(): Promise<string[]> {
  return Object.keys(CLASS_INFO);
}

/** Sends an image to the Gradio /predict endpoint. */
export async function classifyImage(
  file: File,
  _options?: { includeHeatmap?: boolean },
): Promise<PredictionResult> {
  try {
    const client = await Client.connect(SPACE_ID);

    const response = await Promise.race([
      client.predict("/predict", {
        image: await handle_file(file),
      }),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("Prediction timed out")),
          PREDICT_TIMEOUT_MS,
        ),
      ),
    ]);

    const outputs = response.data as unknown[];

    if (!Array.isArray(outputs) || outputs.length < 3) {
      throw new ApiError("The model returned an unexpected response.");
    }

    const classScores = normalizeScores(outputs[0]);
    const details = getString(outputs[1]);
    const disclaimer = getString(outputs[2]);

    if (classScores.length === 0) {
      throw new ApiError("The model returned no class scores.");
    }

    const sortedScores = [...classScores].sort(
      (a, b) => b.score - a.score,
    );

    const best = sortedScores[0];

    if (!best) {
      throw new ApiError("The model returned no valid class scores.");
    }

    const className = CLASS_INFO[best.code] ?? best.code;

    // Scores from Gradio are fractions; normalize to percentages for the UI.
    const modelScore =
      best.score > 1 ? best.score / 100 : best.score;

    return {
      predictedClass: best.code,
      className,
      modelScore,
      classScores: classScores.map((item) => ({
        ...item,
        score: item.score > 1 ? item.score / 100 : item.score,
      })),
      description: details,
      nextSteps: [
        "If you are concerned about a skin lesion, seek assessment from a qualified dermatologist.",
      ],
      heatmapDataUrl: null,
      heatmapError: null,
      disclaimer:
        disclaimer ||
        "Research prototype only. This output is not a medical diagnosis or a substitute for assessment by a qualified dermatologist.",
      scoreNote:
        "Scores are model outputs, not calibrated clinical probabilities.",
    };
  } catch (cause) {
    if (cause instanceof ApiError) throw cause;

    throw new ApiError(
      cause instanceof Error
        ? `Prediction failed: ${cause.message}`
        : "Prediction failed. Please try again.",
      { cause },
    );
  }
}
