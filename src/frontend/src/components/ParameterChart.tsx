import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Parameter } from "../lib/analysis";
import { statusColor } from "../lib/analysis";

interface Props {
  parameters: Parameter[];
}

export default function ParameterChart({ parameters }: Props) {
  const data = parameters.slice(0, 12).map((p) => ({
    name: p.name.length > 10 ? `${p.name.slice(0, 10)}…` : p.name,
    value: Number.parseFloat(p.value) || 0,
    status: p.status,
  }));

  return (
    <div data-ocid="doctor.chart" className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 20, left: 0, bottom: 40 }}
        >
          <XAxis
            dataKey="name"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            angle={-30}
            textAnchor="end"
          />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "#0A2463",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
            }}
            labelStyle={{ color: "#fff" }}
            itemStyle={{ color: "#94a3b8" }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: chart cells use index keys
              <Cell key={i} fill={statusColor(entry.status)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
