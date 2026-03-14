export interface Parameter {
  name: string;
  value: string;
  unit: string;
  normalRange: string;
  status: "Normal" | "High" | "Low" | "Critical";
  explanation: string;
}

export interface AnalysisResult {
  healthScore: number;
  parameters: Parameter[];
  dietPlan: string[];
  reminders: string[];
}

export function parseAnalysis(json: string): AnalysisResult | null {
  try {
    const data = JSON.parse(json);
    return {
      healthScore: Number(data.healthScore) || 0,
      parameters: Array.isArray(data.parameters) ? data.parameters : [],
      dietPlan: Array.isArray(data.dietPlan) ? data.dietPlan : [],
      reminders: Array.isArray(data.reminders) ? data.reminders : [],
    };
  } catch {
    return null;
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case "Normal":
      return "#2DC653";
    case "High":
      return "#F4A261";
    case "Low":
      return "#F4A261";
    case "Critical":
      return "#E63946";
    default:
      return "#94a3b8";
  }
}

export function statusBg(status: string): string {
  switch (status) {
    case "Normal":
      return "bg-green-100 text-green-800";
    case "High":
      return "bg-orange-100 text-orange-800";
    case "Low":
      return "bg-yellow-100 text-yellow-800";
    case "Critical":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export function healthScoreColor(score: number): string {
  if (score >= 80) return "#2DC653";
  if (score >= 60) return "#F4A261";
  return "#E63946";
}
