import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Brain,
  Globe,
  Heart,
  History,
  Loader2,
  MessageCircle,
  Salad,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { ExternalBlob } from "../backend";
import type { Reminder, Report } from "../backend";
import ApiKeySettings from "../components/ApiKeySettings";
import DietPlanCard from "../components/DietPlanCard";
import HealthScoreGauge from "../components/HealthScoreGauge";
import ParameterChart from "../components/ParameterChart";
import ParameterTable from "../components/ParameterTable";
import RemindersCard from "../components/RemindersCard";
import SectionCard from "../components/SectionCard";
import Spinner from "../components/Spinner";
import TrendChart from "../components/TrendChart";
import UploadZone from "../components/UploadZone";
import { useActor } from "../hooks/useActor";
import { parseAnalysis } from "../lib/analysis";
import type { AnalysisResult } from "../lib/analysis";
import { getApiKeys, getSessionId } from "../lib/session";

type Tab =
  | "upload"
  | "analysis"
  | "aidoctor"
  | "diet"
  | "history"
  | "reminders";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "kn", label: "Kannada" },
  { code: "te", label: "Telugu" },
];

interface Props {
  onBack: () => void;
}

export default function PatientDashboard({ onBack }: Props) {
  const [tab, setTab] = useState<Tab>("upload");
  const sessionId = getSessionId();
  const { actor } = useActor();

  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [error, setError] = useState("");
  const [reportId, setReportId] = useState<bigint | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Language & Translation
  const [language, setLanguage] = useState("en");
  const [translating, setTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState("");

  // AI Doctor
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState("");

  // History
  const [historyReports, setHistoryReports] = useState<Report[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  async function handleExtract() {
    if (!file) return;
    setError("");
    if (file.type === "application/pdf") {
      setExtractedText(
        "PDF detected. Please paste the report text manually below.",
      );
      return;
    }
    setOcrLoading(true);
    setOcrProgress(0);
    try {
      const { extractTextFromImage } = await import("../lib/ocr");
      const text = await extractTextFromImage(file, (pct) =>
        setOcrProgress(pct),
      );
      setExtractedText(text);
    } catch (e) {
      setError(`OCR failed: ${String(e)}`);
    } finally {
      setOcrLoading(false);
    }
  }

  async function handleAnalyze() {
    const { openai } = getApiKeys();
    if (!openai) {
      setError("Please enter your OpenAI API key in settings.");
      return;
    }
    if (!extractedText.trim()) {
      setError("Please extract or paste report text first.");
      return;
    }
    setAnalyzeLoading(true);
    setError("");
    try {
      let rid = reportId;
      if (!rid) {
        const bytes = file
          ? new Uint8Array(await file.arrayBuffer())
          : new Uint8Array(0);
        const blob = ExternalBlob.fromBytes(bytes);
        rid = await actor!.createReport(
          sessionId,
          "patient",
          file?.name || "manual",
          blob,
        );
        setReportId(rid);
      }
      await actor!.updateReportText(rid, extractedText);
      const jsonStr = await actor!.analyzeReport(rid, openai);
      const parsed = parseAnalysis(jsonStr);
      if (!parsed) {
        setError("AI returned invalid response. Try again.");
        return;
      }
      setAnalysis(parsed);
      for (const r of parsed.reminders) {
        await actor!.addReminder(sessionId, "test", r);
      }
      const rems = await actor!.getReminders(sessionId);
      setReminders(rems);
      setTab("analysis");
    } catch (e) {
      setError(`Analysis failed: ${String(e)}`);
    } finally {
      setAnalyzeLoading(false);
    }
  }

  async function handleTranslate() {
    const { google } = getApiKeys();
    if (!google) {
      setError("Please enter your Google API key for translation.");
      return;
    }
    if (!analysis) {
      setError("Analyze a report first.");
      return;
    }
    if (language === "en") {
      setTranslatedText("");
      return;
    }
    setTranslating(true);
    setError("");
    try {
      const summary = `Health Score: ${analysis.healthScore}/100. Parameters: ${analysis.parameters.map((p) => `${p.name}: ${p.value} ${p.unit} (${p.status})`).join(", ")}. Diet: ${analysis.dietPlan.join(", ")}.`;
      const translated = await actor!.translateText(summary, language, google);
      setTranslatedText(translated);
    } catch (e) {
      setError(`Translation failed: ${String(e)}`);
    } finally {
      setTranslating(false);
    }
  }

  async function handleExplain() {
    const { openai } = getApiKeys();
    if (!openai) {
      setError("Please enter your OpenAI API key.");
      return;
    }
    if (!reportId) {
      setError("Analyze a report first.");
      return;
    }
    setExplaining(true);
    setError("");
    try {
      const langLabel =
        LANGUAGES.find((l) => l.code === language)?.label || "English";
      const exp = await actor!.explainReport(reportId, langLabel, openai);
      setExplanation(exp);
      setTab("aidoctor");
    } catch (e) {
      setError(`Explanation failed: ${String(e)}`);
    } finally {
      setExplaining(false);
    }
  }

  async function loadHistory() {
    setHistoryLoading(true);
    try {
      const reports = await actor!.getSessionReports(sessionId);
      setHistoryReports(reports);
    } catch (e) {
      setError(`Could not load history: ${String(e)}`);
    } finally {
      setHistoryLoading(false);
    }
  }

  const trendData = historyReports
    .map((r, i) => ({ label: `Report ${i + 1}`, score: Number(r.healthScore) }))
    .filter((d) => d.score > 0);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "upload",
      label: "Upload Report",
      icon: <Upload className="w-4 h-4" />,
    },
    { id: "analysis", label: "Analysis", icon: <Brain className="w-4 h-4" /> },
    {
      id: "aidoctor",
      label: "AI Doctor",
      icon: <MessageCircle className="w-4 h-4" />,
    },
    { id: "diet", label: "Diet Plan", icon: <Salad className="w-4 h-4" /> },
    { id: "history", label: "History", icon: <History className="w-4 h-4" /> },
    { id: "reminders", label: "Reminders", icon: <Bell className="w-4 h-4" /> },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(135deg, #0A2463 0%, #1B4F8A 60%, #2DC653 200%)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-4 px-6 py-4"
        style={{
          background: "rgba(0,0,0,0.2)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-300" />
          <h1 className="text-white font-bold text-xl">Patient Dashboard</h1>
        </div>
      </div>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Sidebar */}
        <div
          className="w-56 shrink-0 p-4"
          style={{
            background: "rgba(0,0,0,0.25)",
            borderRight: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <nav className="space-y-1">
            {tabs.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  if (t.id === "history") loadHistory();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  tab === t.id
                    ? "bg-blue-500/30 text-white"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-6">
          <ApiKeySettings />

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200 text-sm mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Upload Tab */}
          {tab === "upload" && (
            <SectionCard
              title="Upload Medical Report"
              icon={<Upload className="w-5 h-5" />}
            >
              <UploadZone
                onFile={(f) => {
                  setFile(f);
                  setExtractedText("");
                  setError("");
                }}
                ocid="patient.dropzone"
              />
              {file && (
                <div className="mt-4 space-y-3">
                  <button
                    type="button"
                    onClick={handleExtract}
                    disabled={ocrLoading}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-60"
                    style={{
                      background: "linear-gradient(90deg, #3E92CC, #0A2463)",
                    }}
                  >
                    {ocrLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Brain className="w-4 h-4" />
                    )}
                    {ocrLoading
                      ? `Extracting... ${ocrProgress}%`
                      : "Extract Text (OCR)"}
                  </button>
                  <textarea
                    value={extractedText}
                    onChange={(e) => setExtractedText(e.target.value)}
                    rows={8}
                    placeholder="OCR extracted text or paste your report here..."
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-blue-400 resize-none"
                  />
                  <button
                    type="button"
                    data-ocid="patient.analyze_button"
                    onClick={handleAnalyze}
                    disabled={analyzeLoading}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                    style={{
                      background: "linear-gradient(90deg, #E63946, #F4A261)",
                    }}
                  >
                    {analyzeLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Brain className="w-4 h-4" />
                    )}
                    {analyzeLoading ? "Analyzing..." : "Analyze My Report"}
                  </button>
                  {analyzeLoading && (
                    <Spinner message="AI is analyzing your report..." />
                  )}
                </div>
              )}
            </SectionCard>
          )}

          {/* Analysis Tab */}
          {tab === "analysis" && (
            // biome-ignore lint/complexity/noUselessFragments: needed for conditional rendering
            <>
              {!analysis ? (
                <div className="text-white/50 text-center py-12">
                  Upload and analyze a report first.
                </div>
              ) : (
                <>
                  <SectionCard
                    title="Your Health Score"
                    icon={<Heart className="w-5 h-5" />}
                  >
                    <div
                      data-ocid="patient.health_score"
                      className="flex justify-center py-4"
                    >
                      <HealthScoreGauge
                        score={analysis.healthScore}
                        size={180}
                      />
                    </div>
                  </SectionCard>

                  {/* Language */}
                  <SectionCard
                    title="Language & Translation"
                    icon={<Globe className="w-5 h-5" />}
                  >
                    <div className="flex flex-wrap items-end gap-3">
                      <div>
                        <label
                          htmlFor="lang-select"
                          className="text-blue-200 text-xs mb-1 block"
                        >
                          Select Language
                        </label>
                        <select
                          id="lang-select"
                          data-ocid="patient.language_select"
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-400"
                        >
                          {LANGUAGES.map((l) => (
                            <option
                              key={l.code}
                              value={l.code}
                              style={{ background: "#0A2463" }}
                            >
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        data-ocid="patient.translate_button"
                        onClick={handleTranslate}
                        disabled={translating || language === "en"}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50"
                        style={{
                          background:
                            "linear-gradient(90deg, #3E92CC, #0A2463)",
                        }}
                      >
                        {translating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Globe className="w-4 h-4" />
                        )}
                        {translating ? "Translating..." : "Translate Results"}
                      </button>
                    </div>
                    {translatedText && (
                      <div
                        className="mt-4 p-4 rounded-xl text-white/80 text-sm leading-relaxed"
                        style={{ background: "rgba(255,255,255,0.06)" }}
                      >
                        {translatedText}
                      </div>
                    )}
                  </SectionCard>

                  <SectionCard
                    title="Detailed Analysis"
                    icon={<Brain className="w-5 h-5" />}
                  >
                    <ParameterChart parameters={analysis.parameters} />
                    <div className="mt-4">
                      <ParameterTable parameters={analysis.parameters} />
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="AI Doctor"
                    icon={<MessageCircle className="w-5 h-5" />}
                  >
                    <button
                      type="button"
                      data-ocid="patient.explain_button"
                      onClick={handleExplain}
                      disabled={explaining}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                      style={{
                        background: "linear-gradient(90deg, #E63946, #F4A261)",
                      }}
                    >
                      {explaining ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageCircle className="w-4 h-4" />
                      )}
                      {explaining ? "Explaining..." : "Explain My Report"}
                    </button>
                    {explanation && (
                      <div
                        data-ocid="patient.explanation_card"
                        className="mt-4 flex gap-3"
                      >
                        <div
                          className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center"
                          style={{
                            background:
                              "linear-gradient(135deg, #3E92CC, #0A2463)",
                          }}
                        >
                          <Brain className="w-4 h-4 text-white" />
                        </div>
                        <div
                          className="flex-1 p-4 rounded-xl text-white/80 text-sm leading-relaxed"
                          style={{
                            background: "rgba(62,146,204,0.15)",
                            border: "1px solid rgba(62,146,204,0.2)",
                          }}
                        >
                          {explanation}
                        </div>
                      </div>
                    )}
                  </SectionCard>
                </>
              )}
            </>
          )}

          {/* AI Doctor Tab */}
          {tab === "aidoctor" && (
            <SectionCard
              title="AI Doctor"
              icon={<MessageCircle className="w-5 h-5" />}
            >
              {!reportId ? (
                <p className="text-white/50 text-sm">
                  Please upload and analyze a report first.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-end gap-3 mb-4">
                    <div>
                      <label
                        htmlFor="ai-lang-select"
                        className="text-blue-200 text-xs mb-1 block"
                      >
                        Language
                      </label>
                      <select
                        id="ai-lang-select"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                      >
                        {LANGUAGES.map((l) => (
                          <option
                            key={l.code}
                            value={l.code}
                            style={{ background: "#0A2463" }}
                          >
                            {l.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      data-ocid="patient.explain_button"
                      onClick={handleExplain}
                      disabled={explaining}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                      style={{
                        background: "linear-gradient(90deg, #E63946, #F4A261)",
                      }}
                    >
                      {explaining ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageCircle className="w-4 h-4" />
                      )}
                      {explaining ? "Explaining..." : "Explain My Report"}
                    </button>
                  </div>
                  {explaining && (
                    <Spinner message="AI Doctor is preparing your explanation..." />
                  )}
                  {explanation && (
                    <div
                      data-ocid="patient.explanation_card"
                      className="flex gap-3"
                    >
                      <div
                        className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center"
                        style={{
                          background:
                            "linear-gradient(135deg, #3E92CC, #0A2463)",
                        }}
                      >
                        <Brain className="w-5 h-5 text-white" />
                      </div>
                      <div
                        className="flex-1 p-4 rounded-2xl text-white/85 text-sm leading-relaxed"
                        style={{
                          background: "rgba(62,146,204,0.15)",
                          border: "1px solid rgba(62,146,204,0.2)",
                        }}
                      >
                        {explanation}
                      </div>
                    </div>
                  )}
                </>
              )}
            </SectionCard>
          )}

          {/* Diet Plan Tab */}
          {tab === "diet" && (
            <SectionCard
              title="Daily Diet Plan"
              icon={<Salad className="w-5 h-5" />}
            >
              {!analysis?.dietPlan.length ? (
                <p className="text-white/50 text-sm">
                  Analyze a report to generate your personalized diet plan.
                </p>
              ) : (
                <>
                  <p className="text-white/60 text-sm mb-4">
                    Personalized recommendations based on your report:
                  </p>
                  <DietPlanCard items={analysis.dietPlan} />
                </>
              )}
            </SectionCard>
          )}

          {/* History Tab */}
          {tab === "history" && (
            // biome-ignore lint/complexity/noUselessFragments: needed for conditional rendering
            <>
              {historyLoading ? (
                <Spinner message="Loading your reports..." />
              ) : (
                <>
                  <SectionCard
                    title="Health Score Trend"
                    icon={<History className="w-5 h-5" />}
                  >
                    {trendData.length < 2 ? (
                      <p className="text-white/40 text-sm">
                        Analyze at least 2 reports to see your trend.
                      </p>
                    ) : (
                      <TrendChart data={trendData} />
                    )}
                  </SectionCard>
                  <SectionCard
                    title="Previous Reports"
                    icon={<History className="w-5 h-5" />}
                  >
                    {historyReports.length === 0 ? (
                      <p
                        data-ocid="patient.history_list"
                        className="text-white/40 text-sm"
                      >
                        No previous reports found.
                      </p>
                    ) : (
                      <div
                        data-ocid="patient.history_list"
                        className="space-y-2"
                      >
                        {historyReports.map((r, i) => {
                          const score = Number(r.healthScore);
                          return (
                            <div
                              // biome-ignore lint/suspicious/noArrayIndexKey: report list
                              key={i}
                              className="flex items-center gap-4 p-3 rounded-xl"
                              style={{ background: "rgba(255,255,255,0.05)" }}
                            >
                              <span className="text-white/50 text-xs w-16">
                                Report {i + 1}
                              </span>
                              <span className="text-white text-sm flex-1">
                                {r.filename}
                              </span>
                              {score > 0 && (
                                <span
                                  className="text-sm font-bold"
                                  style={{
                                    color:
                                      score >= 80
                                        ? "#2DC653"
                                        : score >= 60
                                          ? "#F4A261"
                                          : "#E63946",
                                  }}
                                >
                                  {score}/100
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </SectionCard>
                </>
              )}
            </>
          )}

          {/* Reminders Tab */}
          {tab === "reminders" && (
            <SectionCard
              title="Your Reminders"
              icon={<Bell className="w-5 h-5" />}
            >
              {reminders.length === 0 ? (
                <p className="text-white/40 text-sm">
                  No reminders yet. Analyze a report to get personalized
                  reminders.
                </p>
              ) : (
                <RemindersCard reminders={reminders} />
              )}
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}
