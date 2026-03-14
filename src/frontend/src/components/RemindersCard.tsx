import { Bell, FlaskConical, Pill, Salad, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { Reminder } from "../backend";

interface ReminderConfig {
  icon: ReactNode;
  color: string;
  bg: string;
}

const typeConfig: Record<string, ReminderConfig> = {
  medicine: {
    icon: <Pill className="w-4 h-4" />,
    color: "text-blue-300",
    bg: "bg-blue-500/20",
  },
  diet: {
    icon: <Salad className="w-4 h-4" />,
    color: "text-green-300",
    bg: "bg-green-500/20",
  },
  test: {
    icon: <FlaskConical className="w-4 h-4" />,
    color: "text-orange-300",
    bg: "bg-orange-500/20",
  },
  consultation: {
    icon: <UserRound className="w-4 h-4" />,
    color: "text-purple-300",
    bg: "bg-purple-500/20",
  },
};

interface Props {
  reminders: Reminder[];
  strings?: string[];
}

export default function RemindersCard({ reminders, strings }: Props) {
  return (
    <div data-ocid="patient.reminders_list" className="space-y-2">
      {reminders.map((r) => {
        const cfg: ReminderConfig = typeConfig[r.reminderType] ?? {
          icon: <Bell className="w-4 h-4" />,
          color: "text-gray-300",
          bg: "bg-gray-500/20",
        };
        return (
          <div
            key={String(r.id)}
            className="flex items-start gap-3 p-3 rounded-lg"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <span className={`mt-0.5 p-1.5 rounded-lg ${cfg.bg} ${cfg.color}`}>
              {cfg.icon}
            </span>
            <div>
              <span className={`text-xs font-semibold capitalize ${cfg.color}`}>
                {r.reminderType}
              </span>
              <p className="text-white/80 text-sm">{r.message}</p>
            </div>
          </div>
        );
      })}
      {strings?.map((s) => (
        <div
          key={s}
          className="flex items-start gap-3 p-3 rounded-lg"
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          <span className="mt-0.5 p-1.5 rounded-lg bg-blue-500/20 text-blue-300">
            <Bell className="w-4 h-4" />
          </span>
          <p className="text-white/80 text-sm">{s}</p>
        </div>
      ))}
    </div>
  );
}
