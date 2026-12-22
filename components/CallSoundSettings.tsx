"use client";

import type { CallSoundOptions } from "@callpromn/rtc-sdk";
import { Volume2 } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

type Preferences = Required<CallSoundOptions>;
const DEFAULTS: Preferences = {
  ringtoneUrl: "",
  ringtoneVolume: 0.5,
  keypadVolume: 0.2,
};
const STORAGE_KEY = "callpro-call-sounds";
const SETTINGS_EVENT = "callpro-sound-settings-change";
let memorySnapshot: string | null = null;

function snapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return memorySnapshot;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(SETTINGS_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(SETTINGS_EVENT, listener);
  };
}

function readPreferences(value: string | null): Preferences {
  try {
    const saved = JSON.parse(value || "null");
    if (saved && typeof saved === "object") {
      const validVolume = (value: unknown, fallback: number) =>
        typeof value === "number" && Number.isFinite(value)
          ? Math.min(1, Math.max(0, value))
          : fallback;
      return {
        ringtoneUrl:
          typeof saved.ringtoneUrl === "string" ? saved.ringtoneUrl : "",
        ringtoneVolume: validVolume(
          saved.ringtoneVolume,
          DEFAULTS.ringtoneVolume,
        ),
        keypadVolume: validVolume(saved.keypadVolume, DEFAULTS.keypadVolume),
      };
    }
  } catch {}
  return DEFAULTS;
}

function savePreferences(value: Preferences) {
  memorySnapshot = JSON.stringify(value);
  try {
    localStorage.setItem(STORAGE_KEY, memorySnapshot);
  } catch {}
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}
type Settings = {
  soundOptions: Preferences;
  savedUrl: string;
  fileName?: string;
  setVolume: (kind: "ringtoneVolume" | "keypadVolume", value: number) => void;
  setUrl: (url: string) => void;
  setFile: (file: File) => void;
  resetRingtone: () => void;
};
const Context = createContext<Settings | null>(null);

export function CallSoundSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const preferences = useMemo(() => readPreferences(saved), [saved]);
  const [file, setFile] = useState<{ url: string; name: string } | null>(null);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.url);
    },
    [file],
  );
  const value = useMemo<Settings>(
    () => ({
      soundOptions: {
        ...preferences,
        ringtoneUrl: file?.url || preferences.ringtoneUrl,
      },
      savedUrl: preferences.ringtoneUrl,
      fileName: file?.name,
      setVolume: (kind, volume) =>
        savePreferences({ ...readPreferences(snapshot()), [kind]: volume }),
      setUrl: (url) => {
        setFile(null);
        savePreferences({ ...readPreferences(snapshot()), ringtoneUrl: url });
      },
      setFile: (audio) =>
        setFile({ url: URL.createObjectURL(audio), name: audio.name }),
      resetRingtone: () => {
        setFile(null);
        savePreferences({ ...readPreferences(snapshot()), ringtoneUrl: "" });
      },
    }),
    [preferences, file],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCallSoundSettings() {
  const context = useContext(Context);
  if (!context) throw new Error("CallSoundSettingsProvider is required");
  return context;
}

export default function CallSoundSettings({
  theme,
  connected,
  onEnable,
  onKeypadTest,
}: {
  theme: "light" | "dark";
  connected: boolean;
  onEnable: () => void | Promise<void>;
  onKeypadTest: () => void | Promise<void>;
}) {
  const {
    soundOptions,
    savedUrl,
    fileName,
    setVolume,
    setUrl,
    setFile,
    resetRingtone,
  } = useCallSoundSettings();
  const id = useId();
  const [fileError, setFileError] = useState("");
  const buttonClass =
    "rounded-lg border border-current/20 px-3 py-2 text-xs font-medium hover:bg-blue-500/10 disabled:opacity-40";
  const surfaceClass =
    theme === "dark"
      ? "border-white/15 bg-gray-800 text-gray-200"
      : "border-gray-300 bg-white text-gray-800";
  return (
    <details className="fixed bottom-4 right-4 z-20 text-sm">
      <summary
        className={`flex cursor-pointer list-none items-center gap-2 rounded-full border px-3 py-2 font-medium shadow-lg [&::-webkit-details-marker]:hidden ${surfaceClass}`}
      >
        <Volume2 size={18} aria-hidden="true" />
        Sound settings
      </summary>
      <div
        className={`absolute bottom-full right-0 mb-2 flex max-h-[calc(100dvh-6rem)] w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 overflow-y-auto rounded-xl border p-4 shadow-2xl ${surfaceClass}`}
      >
        {(
          [
            ["ringtoneVolume", "Incoming ringtone"],
            ["keypadVolume", "Keypad tones"],
          ] as const
        ).map(([kind, label]) => (
          <div key={kind}>
            <label
              htmlFor={`${id}-${kind}`}
              className="flex justify-between gap-3 text-xs"
            >
              <span>{label}</span>
              <output>{Math.round(soundOptions[kind] * 100)}%</output>
            </label>
            <input
              id={`${id}-${kind}`}
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={soundOptions[kind]}
              onChange={(event) => setVolume(kind, event.target.valueAsNumber)}
              className="mt-2 w-full accent-blue-500"
            />
          </div>
        ))}
        <div>
          <label
            htmlFor={`${id}-file`}
            className="mb-2 block text-xs font-medium"
          >
            Use your own ringtone
          </label>
          <input
            id={`${id}-file`}
            type="file"
            accept="audio/*"
            className="w-full text-xs file:mr-2 file:rounded-md file:border-0 file:px-2 file:py-1"
            onChange={(event) => {
              const audio = event.target.files?.[0];
              if (!audio) return;
              if (audio.type && !audio.type.startsWith("audio/")) {
                setFileError("Please choose an audio file.");
                return;
              }
              setFileError("");
              setFile(audio);
              event.target.value = "";
            }}
          />
          <p className="mt-2 text-xs opacity-70">
            {fileName
              ? `${fileName} · This page only`
              : "Selected files stay in this browser tab."}
          </p>
          {fileError && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {fileError}
            </p>
          )}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setFileError("");
            setUrl(
              String(
                new FormData(event.currentTarget).get("ringtoneUrl") || "",
              ).trim(),
            );
          }}
        >
          <label htmlFor={`${id}-url`} className="mb-2 block text-xs">
            Or save a ringtone URL
          </label>
          <div className="flex gap-2">
            <input
              key={savedUrl}
              id={`${id}-url`}
              name="ringtoneUrl"
              type="url"
              defaultValue={savedUrl}
              placeholder="https://example.com/ringtone.mp3"
              className="min-w-0 flex-1 rounded-lg border border-current/20 bg-transparent px-2 py-1 text-xs"
            />
            <button type="submit" className={buttonClass}>
              Apply
            </button>
          </div>
        </form>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass}
            disabled={!connected}
            onClick={() => void onEnable()}
          >
            Enable sounds
          </button>
          <button
            type="button"
            className={buttonClass}
            disabled={!connected}
            onClick={() => void onKeypadTest()}
          >
            Test keypad
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setFileError("");
              resetRingtone();
            }}
          >
            Use default ringtone
          </button>
        </div>
        <p className="text-xs opacity-70">
          Enable sounds once after opening the page. Volume 0 mutes that sound.
          Volumes and saved URLs are remembered on this device.
        </p>
      </div>
    </details>
  );
}
