import {
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DataPoint {
  label: string;
  score: number;
}

interface Props {
  data: DataPoint[];
}

export default function TrendChart({ data }: Props) {
  return (
    <div data-ocid="patient.trend_chart" className="w-full h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
        >
          <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "#0A2463",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
            }}
            labelStyle={{ color: "#fff" }}
            itemStyle={{ color: "#3E92CC" }}
          />
          <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#3E92CC"
            strokeWidth={2}
            dot={{ fill: "#3E92CC" }}
            name="Health Score"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
