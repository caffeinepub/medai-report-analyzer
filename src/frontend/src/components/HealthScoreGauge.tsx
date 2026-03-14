import { healthScoreColor } from "../lib/analysis";

interface Props {
  score: number;
  size?: number;
}

export default function HealthScoreGauge({ score, size = 160 }: Props) {
  const radius = size / 2 - 16;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color = healthScoreColor(score);

  return (
    <div data-ocid="doctor.health_score" className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-label={`Health score: ${score} out of 100`}
        role="img"
      >
        <title>Health Score Gauge</title>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="12"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div
        className="flex flex-col items-center"
        style={{ marginTop: -(size / 2 + 8) }}
      >
        <span className="text-4xl font-bold" style={{ color }}>
          {score}
        </span>
        <span className="text-white/60 text-sm">/ 100</span>
        <span className="text-white/80 text-xs font-medium mt-1">
          {score >= 80 ? "Excellent" : score >= 60 ? "Fair" : "Needs Attention"}
        </span>
      </div>
    </div>
  );
}
