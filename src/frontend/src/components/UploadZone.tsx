import { FileText, Upload } from "lucide-react";
import { useRef, useState } from "react";

interface Props {
  onFile: (file: File) => void;
  ocid: string;
  label?: string;
}

export default function UploadZone({
  onFile,
  ocid,
  label = "Upload Report",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  function handleFile(file: File) {
    setSelected(file.name);
    onFile(file);
  }

  return (
    <button
      type="button"
      data-ocid={ocid}
      className="relative w-full border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200"
      style={{
        borderColor: dragging ? "#3E92CC" : "rgba(255,255,255,0.2)",
        background: dragging
          ? "rgba(62,146,204,0.1)"
          : "rgba(255,255,255,0.03)",
      }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) handleFile(f);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      {selected ? (
        <div className="flex items-center justify-center gap-2 text-blue-300">
          <FileText className="w-5 h-5" />
          <span className="text-sm font-medium">{selected}</span>
        </div>
      ) : (
        <>
          <Upload className="w-8 h-8 text-white/40 mx-auto mb-2" />
          <p className="text-white/70 font-medium text-sm">{label}</p>
          <p className="text-white/40 text-xs mt-1">
            PDF, PNG, JPG • Click or drag & drop
          </p>
        </>
      )}
    </button>
  );
}
