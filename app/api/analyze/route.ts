import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { createClient } from "@/lib/supabase-server";
import type { AnalysisResult } from "@/types/analysis";

const GEMINI_MODEL = "gemini-2.5-flash";

const findingSchema = {
  type: Type.OBJECT,
  properties: {
    severity: { type: Type.STRING, enum: ["low", "medium", "high", "critical"] },
    description: { type: Type.STRING },
    lineNumber: { type: Type.INTEGER, nullable: true },
    suggestedFix: { type: Type.STRING },
  },
  required: ["severity", "description", "suggestedFix"],
};

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    logicScore: { type: Type.NUMBER },
    securityScore: { type: Type.NUMBER },
    intentMatchScore: { type: Type.NUMBER, nullable: true },
    logicFindings: { type: Type.ARRAY, items: findingSchema },
    securityFindings: { type: Type.ARRAY, items: findingSchema },
  },
  required: ["logicScore", "securityScore", "logicFindings", "securityFindings"],
};

function buildSystemPrompt(hasTaskDescription: boolean) {
  return `You are an expert JavaScript and TypeScript code reviewer for Trust Layer. Review only the submitted code or diff. Focus on logic errors where code does not do what it claims, and security vulnerabilities such as injection, unsafe data handling, authentication or authorization mistakes, exposed secrets, insecure dependencies, XSS, SSRF, path traversal, and unsafe file or network handling. Return realistic risk scores from 0 to 100 where lower scores mean higher risk and worse quality. Keep findings specific and actionable. ${
    hasTaskDescription
      ? "Also assess whether the code accomplishes the stated task and provide an intentMatchScore from 0 to 100."
      : "No task description was provided, so set intentMatchScore to null."
  }`;
}

function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
}

function isFinding(value: unknown) {
  if (!value || typeof value !== "object") return false;
  const finding = value as Record<string, unknown>;
  return (
    ["low", "medium", "high", "critical"].includes(String(finding.severity)) &&
    typeof finding.description === "string" &&
    (Number.isInteger(finding.lineNumber) || finding.lineNumber == null) &&
    typeof finding.suggestedFix === "string"
  );
}

function isAnalysisResult(value: unknown): value is AnalysisResult {
  if (!value || typeof value !== "object") return false;
  const result = value as Record<string, unknown>;
  return (
    isScore(result.logicScore) &&
    isScore(result.securityScore) &&
    (isScore(result.intentMatchScore) || result.intentMatchScore == null) &&
    Array.isArray(result.logicFindings) &&
    result.logicFindings.every(isFinding) &&
    Array.isArray(result.securityFindings) &&
    result.securityFindings.every(isFinding)
  );
}

async function requestAnalysis(code: string, taskDescription: string | null) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `${buildSystemPrompt(Boolean(taskDescription))}\n\nTask description:\n${
    taskDescription ?? "None provided"
  }\n\nCode or diff to review:\n${code}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: analysisSchema,
    },
  });

  const outputText = response.text;
  if (!outputText) {
    throw new Error("Gemini returned an empty analysis response.");
  }

  const parsed = JSON.parse(outputText) as unknown;
  if (!isAnalysisResult(parsed)) {
    throw new Error("Gemini returned an analysis response that did not match the expected schema.");
  }

  return parsed;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { code?: unknown; taskDescription?: unknown }
      | null;
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const taskDescription =
      typeof body?.taskDescription === "string" && body.taskDescription.trim().length > 0
        ? body.taskDescription.trim()
        : null;

    if (!code) {
      return NextResponse.json({ error: "Code is required." }, { status: 400 });
    }

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "You must be logged in to analyze code." }, { status: 401 });
    }

    const analysisResult = await requestAnalysis(code, taskDescription);

    const { data: analysis, error: analysisError } = await supabase
      .from("analyses")
      .insert({
        user_id: user.id,
        source_type: "paste",
        raw_diff: code,
        task_description: taskDescription,
        logic_score: Math.round(analysisResult.logicScore),
        security_score: Math.round(analysisResult.securityScore),
        intent_match_score:
          analysisResult.intentMatchScore == null ? null : Math.round(analysisResult.intentMatchScore),
        status: "complete",
      })
      .select("id")
      .single();

    if (analysisError || !analysis) {
      return NextResponse.json({ error: "Analysis completed, but saving the analysis failed." }, { status: 500 });
    }

    const findingRows = [
      ...analysisResult.logicFindings.map((finding) => ({
        analysis_id: analysis.id,
        category: "logic",
        severity: finding.severity,
        description: finding.description,
        line_number: finding.lineNumber,
        suggested_fix: finding.suggestedFix,
      })),
      ...analysisResult.securityFindings.map((finding) => ({
        analysis_id: analysis.id,
        category: "security",
        severity: finding.severity,
        description: finding.description,
        line_number: finding.lineNumber,
        suggested_fix: finding.suggestedFix,
      })),
    ];

    if (findingRows.length > 0) {
      const { error: findingsError } = await supabase.from("findings").insert(findingRows);
      if (findingsError) {
        await supabase.from("analyses").update({ status: "failed" }).eq("id", analysis.id);
        return NextResponse.json({ error: "Analysis completed, but saving findings failed." }, { status: 500 });
      }
    }

    return NextResponse.json({ analysisId: analysis.id, ...analysisResult });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed unexpectedly.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
  }
