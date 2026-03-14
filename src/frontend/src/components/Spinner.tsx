interface Props {
  message?: string;
}
export default function Spinner({ message }: Props) {
  return (
    <div
      data-ocid="doctor.loading_state"
      className="flex items-center gap-3 text-blue-300 py-4"
    >
      <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
      <span className="text-sm">{message || "Loading..."}</span>
    </div>
  );
}
