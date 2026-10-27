import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { UploadPanel } from "@/components/analysis/upload-panel";
import { ResultsPanel, type AnalysisStatus } from "@/components/analysis/results-panel";
import { useBackendHealth } from "@/hooks/use-backend-health";
import { classifyImage, fetchSupportedClasses, type PredictionResult } from "@/lib/dermascan-api";

export const Route = createFileRoute("/analyze")({
  component: AnalyzePage,
  head: () => ({
    meta: [
      { title: "Analyze an Image — DermaScan AI" },
      {
        name: "description",
        content:
          "Upload a dermoscopic image, run the TriHybrid model, and review an educational breakdown of the prediction. Research prototype — not a diagnostic device.",
      },
      { property: "og:title", content: "Analyze an Image — DermaScan AI" },
      {
        property: "og:description",
        content:
          "Upload a dermoscopic image and review the TriHybrid model's educational breakdown. Research prototype — not a diagnostic device.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<AnalysisStatus>("idle");

  const health = useBackendHealth();
  const backendOnline = health.status === "online";

  const classesQuery = useQuery({
    queryKey: ["backend-classes"],
    queryFn: fetchSupportedClasses,
    enabled: backendOnline,
    retry: false,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const mutation = useMutation({
    mutationFn: (input: File) => classifyImage(input),
    onMutate: () => {
      setStatus("pending");
      setError(undefined);
    },
    onSuccess: (prediction) => {
      setResult(prediction);
      setStatus("success");
    },
    onError: (cause: unknown) => {
      setError(cause instanceof Error ? cause.message : "Something went wrong during analysis.");
      setStatus("error");
    },
  });

  const handleClassify = () => {
    if (!file || !backendOnline) return;
    mutation.mutate(file);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary">Analysis workspace</p>
            <h1 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
              Classify a skin lesion image
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Every prediction comes live from the project's FastAPI backend. Results are
              educational model output — never a diagnosis.
            </p>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <UploadPanel
              file={file}
              previewUrl={previewUrl}
              onSelect={(selected) => {
                setFile(selected);
                setResult(undefined);
                setError(undefined);
                setStatus("idle");
              }}
              onClear={() => {
                setFile(null);
                setResult(undefined);
                setError(undefined);
                setStatus("idle");
              }}
              onClassify={handleClassify}
              isPending={status === "pending"}
              backendOnline={backendOnline}
              supportedClasses={classesQuery.data}
            />
            <ResultsPanel
              status={status}
              result={result}
              error={error}
              onRetry={handleClassify}
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
