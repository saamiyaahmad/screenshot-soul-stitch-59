import { describe, expect, it, vi, afterEach } from "vitest";

import { ApiError, API_BASE_URL, checkBackendHealth, classifyImage, fetchSupportedClasses } from "@/lib/dermascan-api";

function jsonResponse(data: unknown, ok = true, status = ok ? 200 : 500): Response {
  return {
    ok,
    status,
    json: async () => data,
  } as unknown as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DermaScan API service", () => {
  it("POSTs the image as multipart field `file` to /predict?include_heatmap=false", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        predicted_class: "NV",
        class_name: "Melanocytic nevi",
        model_score: 0.87,
        class_scores: { NV: 0.87, MEL: 0.08 },
        description: "Common mole.",
        next_steps: ["Monitor for change"],
        heatmap_png_base64: "",
        heatmap_error: null,
        disclaimer: "Not a diagnosis.",
        score_note: "Uncalibrated.",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const file = new File(["pixels"], "lesion.jpg", { type: "image/jpeg" });
    const result = await classifyImage(file);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${API_BASE_URL}/predict?include_heatmap=false`);
    expect(init.method).toBe("POST");
    const body = init.body as FormData;
    expect(body.get("file")).toBe(file);

    expect(result.predictedClass).toBe("NV");
    expect(result.modelScore).toBe(0.87);
    expect(result.classScores).toEqual([
      { code: "NV", score: 0.87 },
      { code: "MEL", score: 0.08 },
    ]);
    expect(result.nextSteps).toEqual(["Monitor for change"]);
  });

  it("normalizes /classes payloads of objects or strings into uppercase codes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse({ classes: [{ code: "mel", name: "Melanoma" }, "BCC"] })),
    );

    await expect(fetchSupportedClasses()).resolves.toEqual(["MEL", "BCC"]);
  });

  it("reports a friendly message when the backend is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(checkBackendHealth()).rejects.toThrow(ApiError);
    await expect(checkBackendHealth()).rejects.toThrow(/Could not reach the analysis backend/);
  });
});
