import type { Parameter } from "../lib/analysis";
import { statusBg } from "../lib/analysis";

interface Props {
  parameters: Parameter[];
}

export default function ParameterTable({ parameters }: Props) {
  if (!parameters.length) return null;
  return (
    <div
      data-ocid="doctor.parameters_table"
      className="overflow-x-auto rounded-xl border border-white/10"
    >
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: "rgba(255,255,255,0.08)" }}>
            {[
              "Parameter",
              "Value",
              "Unit",
              "Normal Range",
              "Status",
              "Explanation",
            ].map((h) => (
              <th
                key={h}
                className="text-left px-4 py-3 text-blue-200 font-semibold"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {parameters.map((p) => (
            <tr
              key={p.name}
              className="border-t border-white/5 hover:bg-white/5 transition-colors"
            >
              <td className="px-4 py-3 text-white font-medium">{p.name}</td>
              <td className="px-4 py-3 text-white">{p.value}</td>
              <td className="px-4 py-3 text-blue-200">{p.unit}</td>
              <td className="px-4 py-3 text-blue-200">{p.normalRange}</td>
              <td className="px-4 py-3">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusBg(p.status)}`}
                >
                  {p.status}
                </span>
              </td>
              <td className="px-4 py-3 text-white/70 max-w-xs">
                {p.explanation}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
