"use client";

import { useMemo, type CSSProperties } from "react";

type InkWriteTextProps = {
  text: string;
  className?: string;
};

type InkGlyph = {
  char: string;
  key: string;
  isSpace: boolean;
  isNewLine: boolean;
  style?: CSSProperties;
};

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export default function InkWriteText({ text, className }: InkWriteTextProps) {
  const glyphs = useMemo<InkGlyph[]>(() => {
    const chars = Array.from(text);
    let timeline = 0;

    return chars.map((char, index) => {
      if (char === "\n") {
        timeline += randomBetween(80, 160);
        return {
          char,
          key: `nl-${index}`,
          isSpace: false,
          isNewLine: true,
        };
      }

      if (char === " ") {
        timeline += randomBetween(30, 80);
        return {
          char,
          key: `sp-${index}`,
          isSpace: true,
          isNewLine: false,
        };
      }

      timeline += randomBetween(70, 180);

      const style = {
        "--ink-delay": `${timeline.toFixed(0)}ms`,
        "--ink-duration": `${randomBetween(520, 980).toFixed(0)}ms`,
        "--ink-bleed-duration": `${randomBetween(280, 620).toFixed(0)}ms`,
        "--ink-blur": `${randomBetween(4, 10).toFixed(1)}px`,
        "--ink-translate": `${randomBetween(0.22, 0.52).toFixed(2)}em`,
        "--ink-scale": randomBetween(1.08, 1.32).toFixed(2),
        "--ink-tilt": `${randomBetween(-3, 3).toFixed(2)}deg`,
      } as CSSProperties;

      timeline += randomBetween(20, 100);

      return {
        char,
        key: `ch-${index}-${char}`,
        isSpace: false,
        isNewLine: false,
        style,
      };
    });
  }, [text]);

  if (!text) {
    return null;
  }

  return (
    <p className={`ink-write-text ${className ?? ""}`} aria-live="polite">
      {glyphs.map((glyph) => {
        if (glyph.isNewLine) {
          return <br key={glyph.key} />;
        }

        if (glyph.isSpace) {
          return <span key={glyph.key} className="ink-write-space" aria-hidden />;
        }

        return (
          <span key={glyph.key} className="ink-write-char" style={glyph.style}>
            {glyph.char}
          </span>
        );
      })}
    </p>
  );
}
