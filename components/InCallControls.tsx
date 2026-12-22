"use client";

import { Grip } from "lucide-react";
import { useState } from "react";

// NumberField нэг мөрөнд багтаах цифрийн тоо.
const VISIBLE_DIGITS = 12;

export const KEYPAD_MAX_LENGTH = 100;

export type InCallKeypadProps = {
  digits: string;
  visibleDigits: string;
  setDigits: React.Dispatch<React.SetStateAction<string>>;
};

/**
 * Buttons of an active call, with a keypad that opens on demand so the user can
 * answer an IVR menu. The digits are kept apart from the dialed number: the
 * numpad ignores keys once its number reaches the maximum length, which a
 * dialed number already has.
 *
 * Mount it only while a call is active, so each call starts with the keypad
 * closed and no digits.
 */
export default function InCallControls({
  theme,
  mic,
  end,
  renderKeypad,
}: {
  theme: "light" | "dark";
  mic: React.ReactNode;
  end: React.ReactNode;
  renderKeypad: (props: InCallKeypadProps) => React.ReactNode;
}) {
  const [isKeypadOpen, setIsKeypadOpen] = useState(false);
  const [digits, setDigits] = useState("");
  const isDarkMode = theme === "dark";

  return (
    <>
      {isKeypadOpen && (
        <div className="flex flex-col items-center gap-3 mb-6">
          {renderKeypad({
            digits,
            visibleDigits: digits.slice(-VISIBLE_DIGITS),
            setDigits,
          })}
        </div>
      )}
      <div className="flex flex-row items-center gap-4 justify-center">
        {mic}
        <button
          type="button"
          aria-label={isKeypadOpen ? "Товчлуур хаах" : "Товчлуур нээх"}
          aria-expanded={isKeypadOpen}
          onClick={() => setIsKeypadOpen((open) => !open)}
          className={`w-16 h-16 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 active:scale-95 ${
            isDarkMode
              ? `text-white ${isKeypadOpen ? "bg-white/25" : "bg-white/5 hover:bg-white/10"}`
              : `text-gray-900 ${isKeypadOpen ? "bg-black/15" : "bg-black/5 hover:bg-black/10"}`
          }`}
        >
          <Grip size={22} />
        </button>
        {end}
      </div>
    </>
  );
}
