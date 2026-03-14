import { Eye, EyeOff, Key, Save } from "lucide-react";
import { useState } from "react";
import { getApiKeys, saveApiKeys } from "../lib/session";

interface Props {
  onChange?: () => void;
}

export default function ApiKeySettings({ onChange }: Props) {
  const keys = getApiKeys();
  const [openai, setOpenai] = useState(keys.openai);
  const [google, setGoogle] = useState(keys.google);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    saveApiKeys(openai, google);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onChange?.();
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Key className="w-4 h-4 text-blue-300" />
        <span className="text-white font-semibold text-sm">API Keys</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="openai-key"
            className="text-blue-200 text-xs mb-1 block"
          >
            OpenAI API Key
          </label>
          <div className="flex gap-1">
            <input
              id="openai-key"
              data-ocid="settings.openai_input"
              type={showOpenai ? "text" : "password"}
              value={openai}
              onChange={(e) => setOpenai(e.target.value)}
              placeholder="sk-..."
              className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-blue-400"
            />
            <button
              type="button"
              onClick={() => setShowOpenai(!showOpenai)}
              className="p-2 text-white/50 hover:text-white"
            >
              {showOpenai ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
        <div>
          <label
            htmlFor="google-key"
            className="text-blue-200 text-xs mb-1 block"
          >
            Google API Key (translation)
          </label>
          <div className="flex gap-1">
            <input
              id="google-key"
              data-ocid="settings.google_input"
              type={showGoogle ? "text" : "password"}
              value={google}
              onChange={(e) => setGoogle(e.target.value)}
              placeholder="AIza..."
              className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-blue-400"
            />
            <button
              type="button"
              onClick={() => setShowGoogle(!showGoogle)}
              className="p-2 text-white/50 hover:text-white"
            >
              {showGoogle ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={handleSave}
        className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all"
        style={{
          background: saved
            ? "#2DC653"
            : "linear-gradient(90deg, #3E92CC, #0A2463)",
        }}
      >
        <Save className="w-4 h-4" />
        {saved ? "Saved!" : "Save Keys"}
      </button>
      <p className="text-white/40 text-xs mt-2">
        Keys are stored locally in your browser only.
      </p>
    </div>
  );
}
