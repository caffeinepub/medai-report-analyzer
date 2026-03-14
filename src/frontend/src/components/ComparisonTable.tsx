import type { Parameter } from "../lib/analysis";
import { statusBg } from "../lib/analysis";

interface Props {
  prev: Parameter[];
  curr: Parameter[];
}

export default function ComparisonTable({ prev, curr }: Props) {
  const names = [
    ...new Set([...prev.map((p) => p.name), ...curr.map((p) => p.name)]),
  ];
  const prevMap = Object.fromEntries(prev.map((p) => [p.name, p]));
  const currMap = Object.fromEntries(curr.map((p) => [p.name, p]));

  return (
    <div
      data-ocid="doctor.comparison_table"
      className="overflow-x-auto rounded-xl border border-white/10"
    >
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: "rgba(255,255,255,0.08)" }}>
            {["Parameter", "Previous", "Current", "Change", "Status"].map(
              (h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 text-blue-200 font-semibold"
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {names.map((name) => {
            const p = prevMap[name];
            const c = currMap[name];
            const pv = Number.parseFloat(p?.value || "0");
            const cv = Number.parseFloat(c?.value || "0");
            const diff = cv - pv;
            const diffStr = diff > 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2);
            const diffColor =
              Math.abs(diff) < 0.01
                ? "#94a3b8"
                : diff > 0
                  ? "#F4A261"
                  : "#2DC653";
            return (
              <tr
                key={name}
                className="border-t border-white/5 hover:bg-white/5"
              >
                <td className="px-4 py-3 text-white font-medium">{name}</td>
                <td className="px-4 py-3 text-blue-200">{p?.value || "—"}</td>
                <td className="px-4 py-3 text-white">{c?.value || "—"}</td>
                <td
                  className="px-4 py-3 font-semibold"
                  style={{ color: diffColor }}
                >
                  {p && c ? diffStr : "—"}
                </td>
                <td className="px-4 py-3">
                  {c && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusBg(c.status)}`}
                    >
                      {c.status}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
