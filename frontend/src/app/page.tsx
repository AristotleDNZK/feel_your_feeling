"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import FluidBackground from "@/components/FluidBackground";
import FluidProControls from "@/components/FluidProControls";
import InkWriteText from "@/components/InkWriteText";
import type { FluidSimulationHandle } from "@/lib/fluid/createFluidSimulation";
import {
  DEFAULT_LOCALE,
  getDictionary,
  KOAN_KEYS,
  LANGUAGE_OPTIONS,
  LANGUAGE_STORAGE_KEY,
  resolveLocale,
  type KoanKey,
  type SupportedLocale,
} from "@/lib/i18n";

type KoanApiResponse = {
  koanKey: KoanKey;
  timestamp: number;
};

export default function Home() {
  const [locale, setLocale] = useState<SupportedLocale>(DEFAULT_LOCALE);
  const [userInput, setUserInput] = useState("");
  const [koanKey, setKoanKey] = useState<KoanKey | null>(null);
  const [hasConnectionError, setHasConnectionError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement | null>(null);
  const [fluid, setFluid] = useState<FluidSimulationHandle | null>(null);
  const [bgMode, setBgMode] = useState<"zen" | "pro">("zen");
  const [isBgMenuOpen, setIsBgMenuOpen] = useState(false);
  const bgMenuRef = useRef<HTMLDivElement | null>(null);

  const dictionary = getDictionary(locale);
  const centerText = hasConnectionError
    ? dictionary.connectionError
    : koanKey
      ? dictionary.koans[koanKey]
      : "";

  useEffect(() => {
    const savedLocale = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLocale) {
      setLocale(resolveLocale(savedLocale));
      return;
    }
    setLocale(resolveLocale(navigator.language));
  }, []);

  useEffect(() => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, locale);
    document.documentElement.lang = locale;
    document.title = dictionary.pageTitle;
  }, [dictionary.pageTitle, locale]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        languageMenuRef.current &&
        !languageMenuRef.current.contains(event.target as Node)
      ) {
        setIsLanguageMenuOpen(false);
      }
      if (bgMenuRef.current && !bgMenuRef.current.contains(event.target as Node)) {
        setIsBgMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleSubmit = async () => {
    if (!userInput.trim() || isLoading) return;

    setIsLoading(true);
    setKoanKey(null);
    setHasConnectionError(false);

    try {
      const response = await fetch("/api/koan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userInput }),
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const data = (await response.json()) as Partial<KoanApiResponse>;
      if (!data.koanKey || !KOAN_KEYS.includes(data.koanKey)) {
        throw new Error("Invalid koan key");
      }

      setKoanKey(data.koanKey);
      setUserInput("");
    } catch (error) {
      console.error("Error calling koan API:", error);
      setHasConnectionError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      void handleSubmit();
    }
  };

  return (
    <>
      <FluidBackground className="fixed inset-0 -z-10" onReady={setFluid} />
      <main className="relative flex min-h-screen flex-col items-center justify-center">
        {/* 右上角：背景切换 + 语言 */}
        <div className="fixed right-6 top-6 z-30 flex flex-col items-end gap-2" data-fluid-ignore>
          <div ref={bgMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsBgMenuOpen((open) => !open)}
              className="rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-sm text-ink backdrop-blur-md transition-colors hover:border-incense/80"
              aria-haspopup="menu"
              aria-expanded={isBgMenuOpen}
            >
              背景切换模式
            </button>

            {isBgMenuOpen && (
              <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-ink/15 bg-white/80 p-2 text-ink shadow-xl backdrop-blur-md">
                <p className="px-3 pb-2 pt-1 text-xs tracking-wide text-ink/50">
                  选择背景模式
                </p>
                <button
                  type="button"
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    bgMode === "zen" ? "bg-ink/10 font-medium" : "hover:bg-ink/5"
                  }`}
                  onClick={() => {
                    setBgMode("zen");
                    setIsBgMenuOpen(false);
                    fluid?.setInteractionMode("fixed");
                    fluid?.setFixedInteractionColor({ r: 168 / 255, g: 155 / 255, b: 130 / 255 }, 8);
                    fluid?.setConfig({
                      BACK_COLOR: { r: 242 / 255, g: 234 / 255, b: 211 / 255 },
                      TRANSPARENT: false,
                      SHADING: true,
                      BLOOM: true,
                      SUNRAYS: true,
                      COLORFUL: true,
                    });
                  }}
                >
                  禅意水墨（沉香金点缀）
                </button>
                <button
                  type="button"
                  className={`mt-1 w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    bgMode === "pro" ? "bg-ink/10 font-medium" : "hover:bg-ink/5"
                  }`}
                  onClick={() => {
                    setBgMode("pro");
                    setIsBgMenuOpen(false);
                  }}
                >
                  Fluid Pro（右侧调参）
                </button>
              </div>
            )}
          </div>

          <div ref={languageMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsLanguageMenuOpen((open) => !open)}
              className="rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-sm text-ink backdrop-blur-md transition-colors hover:border-incense/80"
              aria-haspopup="menu"
              aria-expanded={isLanguageMenuOpen}
            >
              {dictionary.languageButton}
            </button>

            {isLanguageMenuOpen && (
              <div className="absolute right-0 mt-3 w-56 max-h-80 overflow-y-auto rounded-2xl border border-ink/15 bg-white/80 p-2 text-ink shadow-xl backdrop-blur-md">
                <p className="px-3 pb-2 pt-1 text-xs tracking-wide text-ink/50">
                  {dictionary.languageMenuTitle}
                </p>
                {LANGUAGE_OPTIONS.map((option) => {
                  const isActive = option.code === locale;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        isActive ? "bg-ink/10 font-medium" : "hover:bg-ink/5"
                      }`}
                      onClick={() => {
                        setLocale(option.code);
                        setIsLanguageMenuOpen(false);
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <FluidProControls fluid={fluid} visible={bgMode === "pro"} className="fixed right-6 top-28 z-20" />

        {centerText && (
          <div className="absolute inset-0 flex items-center justify-center px-8">
            <InkWriteText
              text={centerText}
              className="max-w-5xl text-center font-serif text-[clamp(2.4rem,6.8vw,4.5rem)] leading-[1.32] text-ink"
            />
          </div>
        )}

        <div className="fixed bottom-16 left-0 right-0 flex justify-center px-8">
          <input
            data-fluid-ignore
            type="text"
            value={userInput}
            onChange={(event) => setUserInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isLoading ? dictionary.loadingPlaceholder : dictionary.idlePlaceholder
            }
            disabled={isLoading}
            className="w-full max-w-2xl border-b border-ink/10 bg-transparent px-6 py-4 text-center text-lg text-ink placeholder:text-ink/30 transition-colors duration-500 focus:border-incense focus:outline-none disabled:opacity-50"
          />
        </div>
      </main>
    </>
  );
}
