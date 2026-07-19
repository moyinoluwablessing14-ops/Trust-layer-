"use client";

import { ChangeEvent, useState } from "react";
import type { AnalysisFinding, AnalyzeApiResponse, AnalysisResult, FindingSeverity } from "@/types/analysis";

type InputMode = "paste" | "upload" | "github";

type CompletedAnalysis = { analysisId: string } & AnalysisResult;

const inputModes: Array<{ id: InputMode; label: string }> = [
  { id: "paste", label: "Paste code" },
  { id: "upload", label: "Upload file" },
  { id: "github", label: "GitHub PR URL" },
];

const severityStyles: Record<FindingSeverity, string> = {
  low: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  medium: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  high: "border-orange-400/40 bg-orange-400/10 text-orange-300",
  critical: "border-red-400/50 bg-red-400/10 text-red-300",
};

function isAnalysisResponse(response: AnalyzeApiResponse): response is CompletedAnalysis {
  return "analysisId" in response;
}

function ScoreCard({ label, score, helper }: { label: string; score: number; helper: string }) {
  const tone = score < 60 ? "text-red-300" : score < 80 ? "text-amber-300" : "text-cyan-300";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-slate-500">{label}</p>
      <div className={`mt-4 font-mono text-5xl font-bold ${tone}`}>{score}</div>
      <p className="mt-3 text-sm text-slate-400">{helper}</p>
    </div>
  );
}

function FindingList({ title, findings }: { title: string; findings: AnalysisFinding[] }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
      <h3 className="font-mono text-sm uppercase tracking-[0.25em] text-cyan-300">{title}</h3>
      {findings.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">No findings returned for this category.</p>
      ) : (
        <div className="mt-4 space-y-4">
          {findings.map((finding, index) => (
            <article key={`${title}-${index}`} className="rounded-xl border border-slate-800 bg-[#0b1120] p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full border px-2.5 py-1 font-mono text-xs font-semibold uppercase ${severityStyles[finding.severity]}`}>
                  {finding.severity}
                </span>
                {finding.lineNumber !== null ? <span className="font-mono text-xs text-slate-500">line {finding.lineNumber}</span> : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-200">{finding.description}</p>
              <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">Suggested fix</p>
                <p className="mt-2 text-sm text-slate-300">{finding.suggestedFix}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function AnalyzeForm() {
  const [activeMode, setActiveMode] = useState<InputMode>("paste");
  const [code, setCode] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<CompletedAnalysis | null>(null);

  const canAnalyze = code.trim().length > 0 && !loading;
  const requiresHumanReview =
    analysis !== null &&
    (analysis.securityScore < 60 ||
      [...analysis.logicFindings, ...analysis.securityFindings].some((finding) => finding.severity === "critical"));

  function handleModeChange(mode: InputMode) {
    setActiveMode(mode);
    setError(null);
    setAnalysis(null);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError(null);
    setAnalysis(null);

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCode(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsText(file);
  }

  async function handleAnalyze() {
    if (!canAnalyze) {
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, taskDescription }),
    });

    const payload = (await response.json().catch(() => ({ error: "Analysis request returned an invalid response." }))) as AnalyzeApiResponse;
    setLoading(false);

    if (!response.ok || !isAnalysisResponse(payload)) {
      setError("error" in payload ? payload.error : "Analysis failed. Please try again.");
      return;
    }

    setAnalysis(payload);
  }

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#0f172a] shadow-2xl shadow-cyan-950/20">
      <div className="border-b border-slate-800 px-6 py-5">
        <div className="flex items-center gap-3 text-cyan-400">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.75)]" />
          <p className="font-mono text-xs uppercase tracking-[0.35em]">Trust Layer Analyzer</p>
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-50">Submit code for review</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Paste a diff, upload a TypeScript or JavaScript file, or stage a GitHub pull request URL for a future analysis run.
        </p>
      </div>

      <div className="p-6">
        <div className="grid gap-2 rounded-2xl border border-slate-800 bg-slate-950/80 p-1 sm:grid-cols-3">
          {inputModes.map((mode) => (
            <button
              key={mode.id}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-950 ${
                activeMode === mode.id
                  ? "bg-cyan-400 text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.25)]"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
              }`}
              type="button"
              onClick={() => handleModeChange(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {activeMode === "upload" ? (
            <label className="block text-sm font-medium text-slate-200" htmlFor="code-file">
              Upload a JavaScript or TypeScript file
              <input
                id="code-file"
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-400 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-950 hover:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                type="file"
                accept=".js,.jsx,.ts,.tsx"
                onChange={handleFileChange}
                disabled={loading}
              />
            </label>
          ) : null}

          {activeMode === "github" ? (
            <label className="block text-sm font-medium text-slate-200" htmlFor="github-url">
              Public GitHub PR URL
              <input
                id="github-url"
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 font-mono text-sm text-slate-100 outline-none transition placeholder:text-slate-600 hover:border-cyan-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-60"
                type="url"
                placeholder="https://github.com/owner/repo/pull/123"
                value={githubUrl}
                onChange={(event) => setGithubUrl(event.target.value)}
                disabled={loading}
              />
              <span className="mt-2 block font-mono text-xs text-cyan-400">Coming soon: PR fetching is not wired up yet.</span>
            </label>
          ) : null}

          <label className="block text-sm font-medium text-slate-200" htmlFor="code-input">
            Code or diff
            <textarea
              id="code-input"
              className="mt-2 min-h-[24rem] w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-600 hover:border-cyan-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="Paste a git diff, code snippet, or uploaded file contents here..."
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setError(null);
                setAnalysis(null);
              }}
              disabled={loading}
            />
          </label>

          <label className="block text-sm font-medium text-slate-200" htmlFor="task-description">
            Task description <span className="text-slate-500">(optional)</span>
            <input
              id="task-description"
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 hover:border-cyan-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-60"
              type="text"
              placeholder="What was this code supposed to do?"
              value={taskDescription}
              onChange={(event) => setTaskDescription(event.target.value)}
              disabled={loading}
            />
          </label>

          <div className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-xs text-slate-500">
              {code.trim().length > 0 ? `${code.trim().length.toLocaleString()} characters queued` : "Waiting for code input"}
            </p>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              type="button"
              onClick={handleAnalyze}
              disabled={!canAnalyze}
            >
              {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" aria-hidden="true" /> : null}
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 font-mono text-sm text-red-200" role="alert">
              {error}
            </div>
          ) : null}

          {analysis ? (
            <section className="space-y-5 border-t border-slate-800 pt-6">
              {requiresHumanReview ? (
                <div className="rounded-2xl border border-red-400/50 bg-red-500/10 px-5 py-4 shadow-[0_0_24px_rgba(248,113,113,0.14)]">
                  <p className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-red-300">Human review required</p>
                  <p className="mt-2 text-sm text-red-100">
                    Critical risk was detected or the security score fell below 60. Do not merge this code until a human reviewer investigates.
                  </p>
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                <ScoreCard label="Logic Risk" score={analysis.logicScore} helper="Measures likely correctness and whether behavior matches intent." />
                <ScoreCard label="Security Risk" score={analysis.securityScore} helper="Measures exposure to vulnerabilities and unsafe handling." />
              </div>

              {analysis.intentMatchScore !== null ? (
                <ScoreCard label="Intent Match" score={analysis.intentMatchScore} helper="Measures whether the code satisfies the optional task description." />
              ) : null}

              <div className="grid gap-5 lg:grid-cols-2">
                <FindingList title="Logic findings" findings={analysis.logicFindings} />
                <FindingList title="Security findings" findings={analysis.securityFindings} />
              </div>

              <p className="font-mono text-xs text-slate-500">Analysis ID: {analysis.analysisId}</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
