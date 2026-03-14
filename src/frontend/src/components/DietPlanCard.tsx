import { Apple, CheckCircle } from "lucide-react";

interface Props {
  items: string[];
}

export default function DietPlanCard({ items }: Props) {
  return (
    <div data-ocid="doctor.diet_plan" className="space-y-2">
      {items.map((item) => (
        <div
          key={item}
          className="flex items-start gap-3 p-3 rounded-lg"
          style={{ background: "rgba(45,198,83,0.08)" }}
        >
          <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
          <span className="text-white/80 text-sm">{item}</span>
        </div>
      ))}
      {!items.length && (
        <div className="flex items-center gap-2 text-white/40 p-3">
          <Apple className="w-5 h-5" />
          <span className="text-sm">No diet plan available yet.</span>
        </div>
      )}
    </div>
  );
}
