"use client";

import { useEffect, useRef } from "react";
import {
  createFluidSimulation,
  type FluidSimulationHandle,
  type FluidSimulationOptions,
} from "@/lib/fluid/createFluidSimulation";

export default function FluidBackground({
  className,
  style,
  options,
  onReady,
}: {
  className?: string;
  style?: React.CSSProperties;
  options?: FluidSimulationOptions;
  onReady?: (handle: FluidSimulationHandle | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<FluidSimulationHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handle = createFluidSimulation(canvas, options);
    handleRef.current = handle;
    onReady?.(handle);
    return () => {
      handleRef.current?.destroy();
      handleRef.current = null;
      onReady?.(null);
    };
    // options are only used for initial create; runtime updates should use handle APIs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
