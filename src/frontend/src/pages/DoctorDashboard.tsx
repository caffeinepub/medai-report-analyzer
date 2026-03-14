import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Bell,
  Brain,
  GitCompare,
  Loader2,
  Salad,
  Stethoscope,
  Upload,
} from "lucide-react";
import { useCallback, useState } from "react";
import { ExternalBlob } from "../backend";
import type { Reminder } from "../backend";
import ApiKeySettings from "../components/ApiKeySettings";
import ComparisonTable from "../components/ComparisonTable";
import DietPlanCard from "../components/DietPlanCard";
import HealthScoreGauge from "../components/HealthScoreGauge";
import ParameterChart from "../components/ParameterChart";
import ParameterTable from "../components/ParameterTable";
import RemindersCard from "../components/RemindersCard";
import SectionCard from "../components/SectionCard";
import Spinner from "../components/Spinner";
import UploadZone from "../components/UploadZone";
import { useActor } from "../hooks/useActor";
import { parseAnalysis } from "../lib/analysis";
import type { AnalysisResult, Parameter } from "../lib/analysis";
import { getApiKeys, getSessionId } from "../lib/session";

type Tab = "upload" | "analysis" | "comparison" | "reminders";

interface Props {
  onBack: () => void;
}

export default function DoctorDashboard({ onBack }: Props) {
  const [tab, setTab] = useState<Tab>("upload");
  const sessionId = getSessionId();
  const { actor } = useActor();

  // Upload & Analyze
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [error, setError] = useState("");
  const [reportId, setReportId] = useState<bigint | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Comparison
  const [prevFile, setPrevFile] = useState<File | null>(null);
  const [currFile, setCurrFile] = useState<File | null>(null);
  const [prevAnalysis, setPrevAnalysis] = useState<AnalysisResult | null>(null);
  const [currAnalysis, setCurrAnalysis] = useState<AnalysisResult | null>(null);
  const [compLoading, setCompLoading] = useState(false);

  const handleFileSelected = useCallback((f: File) => {
    setFile(f);
    setExtractedText("");
    setError("");
  }, []);

  async function handleExtract() {
    if (!file) return;
    setError("");
    if (file.type === "application/pdf") {
      setError("");
      setExtractedText(
        "PDF detected. Please paste the report text manually in the text area below, then click Analyze Report.",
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
      setError("Please enter your OpenAI API key in the settings above.");
      return;
    }
    if (!extractedText.trim()) {
      setError("Please extract or paste report text first.");
      return;
    }
    setAnalyzeLoading(true);
    setError("");
    try {
      // Upload file
      let rid = reportId;
      if (!rid) {
        const bytes = file
          ? new Uint8Array(await file.arrayBuffer())
          : new Uint8Array(0);
        const blob = ExternalBlob.fromBytes(bytes);
        rid = await actor!.createReport(
          sessionId,
          "doctor",
          file?.name || "manual",
          blob,
        );
        setReportId(rid);
      }
      await actor!.updateReportText(rid, extractedText);
      const jsonStr = await actor!.analyzeReport(rid, openai);
      const parsed = parseAnalysis(jsonStr);
      if (!parsed) {
        setError("AI returned invalid response. Please try again.");
        return;
      }
      setAnalysis(parsed);
      // Store reminders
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

  async function handleCompare() {
    const { openai } = getApiKeys();
    if (!openai) {
      setError("Please enter your OpenAI API key in settings.");
      return;
    }
    if (!prevFile || !currFile) {
      setError("Please upload both reports for comparison.");
      return;
    }
    setCompLoading(true);
    setError("");
    try {
      async function analyzeForCompare(
        f: File,
      ): Promise<AnalysisResult | null> {
        const { extractTextFromImage, isImageFile } = await import(
          "../lib/ocr"
        );
        let text = "";
        if (isImageFile(f)) {
          text = await extractTextFromImage(f);
        } else {
          text = "Medical report - please analyze available parameters";
        }
        const bytes = new Uint8Array(await f.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes);
        const rid = await actor!.createReport(
          sessionId,
          "doctor",
          f.name,
          blob,
        );
        await actor!.updateReportText(rid, text);
        const jsonStr = await actor!.analyzeReport(rid, openai);
        return parseAnalysis(jsonStr);
      }
      const [pa, ca] = await Promise.all([
        analyzeForCompare(prevFile),
        analyzeForCompare(currFile),
      ]);
      setPrevAnalysis(pa);
      setCurrAnalysis(ca);
    } catch (e) {
      setError(`Comparison failed: ${String(e)}`);
    } finally {
      setCompLoading(false);
    }
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "upload",
      label: "Upload & Analyze",
      icon: <Upload className="w-4 h-4" />,
    },
    {
      id: "analysis",
      label: "Analysis Results",
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: "comparison",
      label: "Compare Reports",
      icon: <GitCompare className="w-4 h-4" />,
    },
    { id: "reminders", label: "Reminders", icon: <Bell className="w-4 h-4" /> },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(135deg, #0A2463 0%, #1B4F8A 60%, #3E92CC 100%)",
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
          <Stethoscope className="w-6 h-6 text-blue-300" />
          <h1 className="text-white font-bold text-xl">Doctor Dashboard</h1>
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
                onClick={() => setTab(t.id)}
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
            <div>
              <SectionCard
                title="Upload Patient Report"
                icon={<Upload className="w-5 h-5" />}
              >
                <UploadZone
                  onFile={handleFileSelected}
                  ocid="doctor.dropzone"
                />
                {file && (
                  <div className="mt-4 space-y-3">
                    <button
                      data-ocid="doctor.extract_button"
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
                    <div>
                      <label
                        htmlFor="extracted-text"
                        className="text-blue-200 text-xs mb-1 block"
                      >
                        Extracted / Paste Report Text
                      </label>
                      <textarea
                        id="extracted-text"
                        data-ocid="doctor.extracted_textarea"
                        value={extractedText}
                        onChange={(e) => setExtractedText(e.target.value)}
                        rows={8}
                        placeholder="OCR extracted text will appear here, or paste manually..."
                        className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-blue-400 resize-none"
                      />
                    </div>
                    <button
                      data-ocid="doctor.analyze_button"
                      type="button"
                      onClick={handleAnalyze}
                      disabled={analyzeLoading}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                      style={{
                        background: "linear-gradient(90deg, #2DC653, #0A2463)",
                      }}
                    >
                      {analyzeLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <BarChart3 className="w-4 h-4" />
                      )}
                      {analyzeLoading ? "Analyzing..." : "Analyze Report"}
                    </button>
                    {analyzeLoading && (
                      <Spinner message="AI is analyzing the medical report..." />
                    )}
                  </div>
                )}
              </SectionCard>
            </div>
          )}

          {/* Analysis Tab */}
          {tab === "analysis" && (
            <div>
              {!analysis ? (
                <div className="text-white/50 text-center py-12">
                  Upload and analyze a report first.
                </div>
              ) : (
                <>
                  <SectionCard
                    title="Health Score"
                    icon={<BarChart3 className="w-5 h-5" />}
                  >
                    <div className="flex justify-center py-4">
                      <HealthScoreGauge
                        score={analysis.healthScore}
                        size={180}
                      />
                    </div>
                  </SectionCard>
                  <SectionCard
                    title="Parameter Analysis"
                    icon={<BarChart3 className="w-5 h-5" />}
                  >
                    <ParameterChart parameters={analysis.parameters} />
                    <div className="mt-6">
                      <ParameterTable parameters={analysis.parameters} />
                    </div>
                  </SectionCard>
                  <SectionCard
                    title="Diet Plan"
                    icon={<Salad className="w-5 h-5" />}
                  >
                    <DietPlanCard items={analysis.dietPlan} />
                  </SectionCard>
                  <SectionCard
                    title="Reminders"
                    icon={<Bell className="w-5 h-5" />}
                  >
                    <RemindersCard
                      reminders={reminders}
                      strings={
                        analysis.reminders.length > 0 && reminders.length === 0
                          ? analysis.reminders
                          : undefined
                      }
                    />
                  </SectionCard>
                </>
              )}
            </div>
          )}

          {/* Comparison Tab */}
          {tab === "comparison" && (
            <SectionCard
              title="Compare Reports"
              icon={<GitCompare className="w-5 h-5" />}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-blue-200 text-xs mb-2 font-semibold">
                    PREVIOUS REPORT
                  </p>
                  <UploadZone
                    onFile={(f) => setPrevFile(f)}
                    ocid="doctor.prev_upload_button"
                    label="Upload Previous Report"
                  />
                </div>
                <div>
                  <p className="text-blue-200 text-xs mb-2 font-semibold">
                    CURRENT REPORT
                  </p>
                  <UploadZone
                    onFile={(f) => setCurrFile(f)}
                    ocid="doctor.curr_upload_button"
                    label="Upload Current Report"
                  />
                </div>
              </div>
              <button
                data-ocid="doctor.compare_button"
                type="button"
                onClick={handleCompare}
                disabled={compLoading || !prevFile || !currFile}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 mb-6"
                style={{
                  background: "linear-gradient(90deg, #3E92CC, #0A2463)",
                }}
              >
                {compLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GitCompare className="w-4 h-4" />
                )}
                {compLoading ? "Comparing..." : "Compare Reports"}
              </button>
              {compLoading && <Spinner message="Analyzing both reports..." />}
              {prevAnalysis && currAnalysis && (
                <ComparisonTable
                  prev={prevAnalysis.parameters}
                  curr={currAnalysis.parameters}
                />
              )}
            </SectionCard>
          )}

          {/* Reminders Tab */}
          {tab === "reminders" && (
            <SectionCard
              title="AI Reminders"
              icon={<Bell className="w-5 h-5" />}
            >
              {reminders.length === 0 ? (
                <p className="text-white/40 text-sm">
                  No reminders yet. Analyze a report to generate reminders.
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
