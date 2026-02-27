"use client";

import { useEffect, useMemo, useState } from "react";
import type { FluidSimulationHandle } from "@/lib/fluid/createFluidSimulation";

type Props = {
  fluid: FluidSimulationHandle | null;
  visible: boolean;
  className?: string;
};

type ControlState = {
  quality: number;
  simRes: number;
  densityDissipation: number;
  velocityDissipation: number;
  pressure: number;
  vorticity: number;
  splatRadius: number;
  splatForce: number;
  shading: boolean;
  colorful: boolean;
  paused: boolean;
  bloomEnabled: boolean;
  bloomIntensity: number;
  bloomThreshold: number;
  sunraysEnabled: boolean;
  sunraysWeight: number;
  transparent: boolean;
  backColor: { r: number; g: number; b: number };
  interactionMode: "fixed" | "colorful";
};

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export default function FluidProControls({ fluid, visible, className }: Props) {
  const initial = useMemo(
    (): ControlState => ({
      quality: 1024,
      simRes: 256,
      densityDissipation: 1,
      velocityDissipation: 0.2,
      pressure: 1,
      vorticity: 50,
      splatRadius: 0.25,
      splatForce: 6000,
      shading: true,
      colorful: true,
      paused: false,
      bloomEnabled: true,
      bloomIntensity: 0.8,
      bloomThreshold: 0.6,
      sunraysEnabled: true,
      sunraysWeight: 1.0,
      transparent: false,
      backColor: { r: 0, g: 0, b: 0 },
      interactionMode: "colorful",
    }),
    []
  );

  const [state, setState] = useState(initial);

  useEffect(() => {
    if (!fluid) return;
    const cfg = fluid.getConfig();
    setState((s) => ({
      ...s,
      quality: cfg.DYE_RESOLUTION,
      simRes: cfg.SIM_RESOLUTION,
      densityDissipation: cfg.DENSITY_DISSIPATION,
      velocityDissipation: cfg.VELOCITY_DISSIPATION,
      pressure: cfg.PRESSURE,
      vorticity: cfg.CURL,
      splatRadius: cfg.SPLAT_RADIUS,
      splatForce: cfg.SPLAT_FORCE,
      shading: cfg.SHADING,
      colorful: cfg.COLORFUL,
      paused: cfg.PAUSED,
      bloomEnabled: cfg.BLOOM,
      bloomIntensity: cfg.BLOOM_INTENSITY,
      bloomThreshold: cfg.BLOOM_THRESHOLD,
      sunraysEnabled: cfg.SUNRAYS,
      sunraysWeight: cfg.SUNRAYS_WEIGHT,
      transparent: cfg.TRANSPARENT,
      backColor: { ...cfg.BACK_COLOR },
    }));
  }, [fluid]);

  useEffect(() => {
    if (!fluid) return;
    if (!visible) return;

    fluid.setInteractionMode("colorful");
    fluid.setConfig({
      BACK_COLOR: { r: 0, g: 0, b: 0 },
      TRANSPARENT: false,
      DYE_RESOLUTION: 1024,
      SIM_RESOLUTION: 256,
      DENSITY_DISSIPATION: 1,
      VELOCITY_DISSIPATION: 0.2,
      PRESSURE: 1,
      CURL: 50,
      SPLAT_RADIUS: 0.25,
      SPLAT_FORCE: 6000,
      SHADING: true,
      BLOOM: true,
      SUNRAYS: true,
      COLORFUL: true,
    });

    setState((prev) => ({
      ...prev,
      quality: 1024,
      simRes: 256,
      densityDissipation: 1,
      velocityDissipation: 0.2,
      pressure: 1,
      vorticity: 50,
      splatRadius: 0.25,
      splatForce: 6000,
      shading: true,
      colorful: true,
      paused: false,
      bloomEnabled: true,
      sunraysEnabled: true,
      transparent: false,
      backColor: { r: 0, g: 0, b: 0 },
      interactionMode: "colorful",
    }));
  }, [fluid, visible]);

  if (!visible) return null;

  const update = (patch: Partial<typeof state>) => {
    if (!fluid) return;
    setState((prev) => {
      const next = { ...prev, ...patch };
      fluid.setConfig({
        DYE_RESOLUTION: next.quality,
        SIM_RESOLUTION: next.simRes,
        DENSITY_DISSIPATION: next.densityDissipation,
        VELOCITY_DISSIPATION: next.velocityDissipation,
        PRESSURE: next.pressure,
        CURL: next.vorticity,
        SPLAT_RADIUS: next.splatRadius,
        SPLAT_FORCE: next.splatForce,
        SHADING: next.shading,
        COLORFUL: next.colorful,
        PAUSED: next.paused,
        BLOOM: next.bloomEnabled,
        BLOOM_INTENSITY: next.bloomIntensity,
        BLOOM_THRESHOLD: next.bloomThreshold,
        SUNRAYS: next.sunraysEnabled,
        SUNRAYS_WEIGHT: next.sunraysWeight,
        TRANSPARENT: next.transparent,
        BACK_COLOR: next.backColor,
      });
      return next;
    });
  };

  const toHex = (c: { r: number; g: number; b: number }) => {
    const r = Math.round(clampNumber(c.r, 0, 1) * 255)
      .toString(16)
      .padStart(2, "0");
    const g = Math.round(clampNumber(c.g, 0, 1) * 255)
      .toString(16)
      .padStart(2, "0");
    const b = Math.round(clampNumber(c.b, 0, 1) * 255)
      .toString(16)
      .padStart(2, "0");
    return `#${r}${g}${b}`;
  };

  const fromHex = (hex: string) => {
    const normalized = hex.startsWith("#") ? hex.slice(1) : hex;
    const r = Number.parseInt(normalized.slice(0, 2), 16) / 255;
    const g = Number.parseInt(normalized.slice(2, 4), 16) / 255;
    const b = Number.parseInt(normalized.slice(4, 6), 16) / 255;
    return { r, g, b };
  };

  const basePanelClass =
    "w-[320px] rounded-lg border border-white/10 bg-black/55 text-white backdrop-blur";

  return (
    <aside
      data-fluid-ignore
      className={[basePanelClass, className].filter(Boolean).join(" ")}
    >
      <div className="px-3 py-2 border-b border-white/10 text-sm tracking-wide">
        Controls
      </div>

      <div className="px-3 py-2 space-y-3 text-xs">
        <div className="flex items-center justify-between gap-3">
          <label className="opacity-80">interaction</label>
          <select
            className="bg-white/10 border border-white/10 rounded px-2 py-1"
            value={state.interactionMode}
            onChange={(e) => {
              const mode = e.target.value === "fixed" ? "fixed" : "colorful";
              setState((prev) => ({ ...prev, interactionMode: mode }));
              if (!fluid) return;
              if (mode === "fixed") {
                fluid.setInteractionMode("fixed");
                fluid.setFixedInteractionColor({ r: 168 / 255, g: 155 / 255, b: 130 / 255 }, 8);
                return;
              }
              fluid.setInteractionMode("colorful");
            }}
          >
            <option value="colorful">colorful</option>
            <option value="fixed">沉香金</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="opacity-80">quality</label>
          <select
            className="bg-white/10 border border-white/10 rounded px-2 py-1"
            value={state.quality}
            onChange={(e) => update({ quality: Number(e.target.value) })}
          >
            <option value={1024}>high</option>
            <option value={512}>medium</option>
            <option value={256}>low</option>
            <option value={128}>very low</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="opacity-80">sim resolution</label>
          <select
            className="bg-white/10 border border-white/10 rounded px-2 py-1"
            value={state.simRes}
            onChange={(e) => update({ simRes: Number(e.target.value) })}
          >
            <option value={32}>32</option>
            <option value={64}>64</option>
            <option value={128}>128</option>
            <option value={256}>256</option>
          </select>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="opacity-80">density diffusion</label>
            <span className="tabular-nums opacity-80">
              {state.densityDissipation.toFixed(2)}
            </span>
          </div>
          <input
            className="w-full"
            type="range"
            min={0}
            max={4}
            step={0.01}
            value={state.densityDissipation}
            onChange={(e) => update({ densityDissipation: Number(e.target.value) })}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="opacity-80">velocity diffusion</label>
            <span className="tabular-nums opacity-80">
              {state.velocityDissipation.toFixed(2)}
            </span>
          </div>
          <input
            className="w-full"
            type="range"
            min={0}
            max={4}
            step={0.01}
            value={state.velocityDissipation}
            onChange={(e) => update({ velocityDissipation: Number(e.target.value) })}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="opacity-80">pressure</label>
            <span className="tabular-nums opacity-80">{state.pressure.toFixed(2)}</span>
          </div>
          <input
            className="w-full"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={state.pressure}
            onChange={(e) => update({ pressure: Number(e.target.value) })}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="opacity-80">vorticity</label>
            <span className="tabular-nums opacity-80">{Math.round(state.vorticity)}</span>
          </div>
          <input
            className="w-full"
            type="range"
            min={0}
            max={50}
            step={1}
            value={state.vorticity}
            onChange={(e) => update({ vorticity: Number(e.target.value) })}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="opacity-80">splat radius</label>
            <span className="tabular-nums opacity-80">{state.splatRadius.toFixed(2)}</span>
          </div>
          <input
            className="w-full"
            type="range"
            min={0.01}
            max={1}
            step={0.01}
            value={state.splatRadius}
            onChange={(e) => update({ splatRadius: Number(e.target.value) })}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="opacity-80">splat force</label>
            <span className="tabular-nums opacity-80">{Math.round(state.splatForce)}</span>
          </div>
          <input
            className="w-full"
            type="range"
            min={0}
            max={12000}
            step={50}
            value={state.splatForce}
            onChange={(e) =>
              update({ splatForce: clampNumber(Number(e.target.value), 0, 12000) })
            }
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="opacity-80">shading</label>
          <input
            type="checkbox"
            checked={state.shading}
            onChange={(e) => update({ shading: e.target.checked })}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="opacity-80">colorful</label>
          <input
            type="checkbox"
            checked={state.colorful}
            onChange={(e) => update({ colorful: e.target.checked })}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="opacity-80">paused</label>
          <input
            type="checkbox"
            checked={state.paused}
            onChange={(e) => update({ paused: e.target.checked })}
          />
        </div>

        <button
          type="button"
          className="w-full rounded border border-white/10 bg-white/10 px-2 py-2 text-xs hover:bg-white/15"
          onClick={() => fluid?.randomSplats()}
        >
          Random splats
        </button>

        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label className="opacity-80">Bloom enabled</label>
            <input
              type="checkbox"
              checked={state.bloomEnabled}
              onChange={(e) => update({ bloomEnabled: e.target.checked })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="opacity-80">intensity</label>
              <span className="tabular-nums opacity-80">
                {state.bloomIntensity.toFixed(2)}
              </span>
            </div>
            <input
              className="w-full"
              type="range"
              min={0.1}
              max={2}
              step={0.01}
              value={state.bloomIntensity}
              onChange={(e) => update({ bloomIntensity: Number(e.target.value) })}
              disabled={!state.bloomEnabled}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="opacity-80">threshold</label>
              <span className="tabular-nums opacity-80">
                {state.bloomThreshold.toFixed(2)}
              </span>
            </div>
            <input
              className="w-full"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={state.bloomThreshold}
              onChange={(e) => update({ bloomThreshold: Number(e.target.value) })}
              disabled={!state.bloomEnabled}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label className="opacity-80">Sunrays enabled</label>
            <input
              type="checkbox"
              checked={state.sunraysEnabled}
              onChange={(e) => update({ sunraysEnabled: e.target.checked })}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="opacity-80">weight</label>
              <span className="tabular-nums opacity-80">{state.sunraysWeight.toFixed(2)}</span>
            </div>
            <input
              className="w-full"
              type="range"
              min={0}
              max={2}
              step={0.01}
              value={state.sunraysWeight}
              onChange={(e) => update({ sunraysWeight: Number(e.target.value) })}
              disabled={!state.sunraysEnabled}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label className="opacity-80">background</label>
            <input
              type="color"
              value={toHex(state.backColor)}
              onChange={(e) => update({ backColor: fromHex(e.target.value) })}
              className="h-7 w-12 bg-transparent border border-white/10 rounded"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="opacity-80">transparent</label>
            <input
              type="checkbox"
              checked={state.transparent}
              onChange={(e) => update({ transparent: e.target.checked })}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
