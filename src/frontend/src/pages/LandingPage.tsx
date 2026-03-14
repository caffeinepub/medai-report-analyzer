import {
  Activity,
  BarChart3,
  Brain,
  Globe,
  Heart,
  Shield,
  Stethoscope,
} from "lucide-react";

interface Props {
  onSelectRole: (role: "doctor" | "patient") => void;
}

export default function LandingPage({ onSelectRole }: Props) {
  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #0A2463 0%, #1B4F8A 40%, #3E92CC 100%)",
      }}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: decorative background
            key={i}
            className="absolute rounded-full opacity-10 animate-pulse"
            style={{
              width: Math.random() * 80 + 20,
              height: Math.random() * 80 + 20,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: "white",
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${Math.random() * 3 + 2}s`,
            }}
          />
        ))}
        {/* Medical cross patterns */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div
            key={`cross-${i}`}
            className="absolute opacity-5"
            style={{
              left: `${(i * 14) % 100}%`,
              top: `${(i * 17 + 10) % 100}%`,
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="white"
              aria-hidden="true"
            >
              <title>Medical cross</title>
              <rect x="15" y="5" width="10" height="30" />
              <rect x="5" y="15" width="30" height="10" />
            </svg>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        {/* Logo & Title */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div
              className="p-4 rounded-2xl"
              style={{
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.25)",
              }}
            >
              <Activity className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
            MedAI Analyzer
          </h1>
          <p className="text-xl text-blue-100 max-w-md">
            AI-powered medical report analysis with instant insights, diet plans
            & reminders
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="flex flex-col sm:flex-row gap-6 mb-16">
          <button
            type="button"
            data-ocid="landing.doctor_button"
            onClick={() => onSelectRole("doctor")}
            className="group flex flex-col items-center gap-4 p-8 rounded-2xl w-64 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cursor-pointer"
            style={{
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            <div
              className="p-5 rounded-2xl transition-all duration-300 group-hover:scale-110"
              style={{ background: "rgba(62, 146, 204, 0.5)" }}
            >
              <Stethoscope className="w-12 h-12 text-white" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-1">Doctor</h2>
              <p className="text-blue-200 text-sm">
                Analyze patient reports, view detailed insights & comparison
              </p>
            </div>
            <div
              className="px-6 py-2 rounded-full text-sm font-semibold text-white transition-all duration-200"
              style={{ background: "linear-gradient(90deg, #3E92CC, #2DC653)" }}
            >
              Enter Dashboard
            </div>
          </button>

          <button
            type="button"
            data-ocid="landing.patient_button"
            onClick={() => onSelectRole("patient")}
            className="group flex flex-col items-center gap-4 p-8 rounded-2xl w-64 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cursor-pointer"
            style={{
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.25)",
            }}
          >
            <div
              className="p-5 rounded-2xl transition-all duration-300 group-hover:scale-110"
              style={{ background: "rgba(45, 198, 83, 0.4)" }}
            >
              <Heart className="w-12 h-12 text-white" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-1">Patient</h2>
              <p className="text-blue-200 text-sm">
                Upload your report, understand results & get health tips
              </p>
            </div>
            <div
              className="px-6 py-2 rounded-full text-sm font-semibold text-white transition-all duration-200"
              style={{ background: "linear-gradient(90deg, #E63946, #F4A261)" }}
            >
              My Dashboard
            </div>
          </button>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl">
          {[
            {
              icon: Brain,
              label: "AI Analysis",
              desc: "GPT-4 powered insights",
            },
            {
              icon: Globe,
              label: "Multi-language",
              desc: "Hindi, Kannada, Telugu",
            },
            {
              icon: BarChart3,
              label: "Visualization",
              desc: "Interactive charts",
            },
            {
              icon: Shield,
              label: "Health Score",
              desc: "0-100 wellness rating",
            },
          ].map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center p-4 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <Icon className="w-6 h-6 text-blue-200 mb-2" />
              <span className="text-white font-semibold text-sm">{label}</span>
              <span className="text-blue-300 text-xs mt-0.5">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
