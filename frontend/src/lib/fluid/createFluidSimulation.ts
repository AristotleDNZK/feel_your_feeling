import { createDoubleFBO, createFBO, type DoubleFBO, type FBO } from "@/lib/fluid/fbo";
import {
  Material,
  Program,
  compileShader,
  getWebGLContext,
  type FluidExtensions,
  type GL,
} from "@/lib/fluid/gl";
import { SHADERS } from "@/lib/fluid/shaders";

export type FluidSimulationOptions = {
  dyeResolution?: number;
  simResolution?: number;
  paused?: boolean;
  shading?: boolean;
  bloom?: boolean;
  sunrays?: boolean;
  transparent?: boolean;
  backgroundColor?: { r: number; g: number; b: number }; // 0..1
  userSplatColor?: { r: number; g: number; b: number }; // 0..1
  userSplatIntensity?: number;
};

type TextureObject = {
  texture: WebGLTexture;
  width: number;
  height: number;
  attach: (id: number) => number;
};

type Pointer = {
  id: number;
  texcoordX: number;
  texcoordY: number;
  prevTexcoordX: number;
  prevTexcoordY: number;
  deltaX: number;
  deltaY: number;
  down: boolean;
  moved: boolean;
  colorLocked: boolean;
  color: { r: number; g: number; b: number };
};

type FluidConfig = {
  SIM_RESOLUTION: number;
  DYE_RESOLUTION: number;
  DENSITY_DISSIPATION: number;
  VELOCITY_DISSIPATION: number;
  PRESSURE: number;
  PRESSURE_ITERATIONS: number;
  CURL: number;
  SPLAT_RADIUS: number;
  SPLAT_FORCE: number;
  SHADING: boolean;
  COLORFUL: boolean;
  COLOR_UPDATE_SPEED: number;
  PAUSED: boolean;
  BACK_COLOR: { r: number; g: number; b: number };
  TRANSPARENT: boolean;
  BLOOM: boolean;
  BLOOM_ITERATIONS: number;
  BLOOM_RESOLUTION: number;
  BLOOM_INTENSITY: number;
  BLOOM_THRESHOLD: number;
  BLOOM_SOFT_KNEE: number;
  SUNRAYS: boolean;
  SUNRAYS_RESOLUTION: number;
  SUNRAYS_WEIGHT: number;
};

function isMobileUserAgent() {
  if (typeof navigator === "undefined") return false;
  return /Mobi|Android/i.test(navigator.userAgent);
}

function scaleByPixelRatio(input: number) {
  const pixelRatio = window.devicePixelRatio || 1;
  return Math.floor(input * pixelRatio);
}

function normalizeColor255(input: { r: number; g: number; b: number }) {
  return { r: input.r / 255, g: input.g / 255, b: input.b / 255 };
}

function HSVtoRGB(h: number, s: number, v: number) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);

  const mod = i % 6;
  const r = mod === 0 ? v : mod === 1 ? q : mod === 2 ? p : mod === 3 ? p : mod === 4 ? t : v;
  const g = mod === 0 ? t : mod === 1 ? v : mod === 2 ? v : mod === 3 ? q : mod === 4 ? p : p;
  const b = mod === 0 ? p : mod === 1 ? p : mod === 2 ? t : mod === 3 ? v : mod === 4 ? v : q;

  return { r, g, b };
}

function generateColor() {
  const c = HSVtoRGB(Math.random(), 1.0, 1.0);
  c.r *= 0.15;
  c.g *= 0.15;
  c.b *= 0.15;
  return c;
}

function getTextureScale(texture: TextureObject, width: number, height: number) {
  return { x: width / texture.width, y: height / texture.height };
}

function getResolution(gl: GL, resolution: number) {
  let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight;
  if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;

  const min = Math.round(resolution);
  const max = Math.round(resolution * aspectRatio);

  if (gl.drawingBufferWidth > gl.drawingBufferHeight) return { width: max, height: min };
  return { width: min, height: max };
}

function correctDeltaX(canvas: HTMLCanvasElement, delta: number) {
  const aspectRatio = canvas.width / canvas.height;
  if (aspectRatio < 1) delta *= aspectRatio;
  return delta;
}

function correctDeltaY(canvas: HTMLCanvasElement, delta: number) {
  const aspectRatio = canvas.width / canvas.height;
  if (aspectRatio > 1) delta /= aspectRatio;
  return delta;
}

function correctRadius(canvas: HTMLCanvasElement, radius: number) {
  const aspectRatio = canvas.width / canvas.height;
  if (aspectRatio > 1) radius *= aspectRatio;
  return radius;
}

export type FluidSimulationHandle = {
  getConfig: () => FluidSimulationConfig;
  setConfig: (patch: Partial<FluidSimulationConfig>) => void;
  randomSplats: (amount?: number) => void;
  setInteractionMode: (mode: "fixed" | "colorful") => void;
  setFixedInteractionColor: (color: { r: number; g: number; b: number }, intensity?: number) => void;
  destroy: () => void;
};

export type FluidSimulationConfig = {
    SIM_RESOLUTION: number;
    DYE_RESOLUTION: number;
    DENSITY_DISSIPATION: number;
    VELOCITY_DISSIPATION: number;
    PRESSURE: number;
    PRESSURE_ITERATIONS: number;
    CURL: number;
    SPLAT_RADIUS: number;
    SPLAT_FORCE: number;
    SHADING: boolean;
    COLORFUL: boolean;
    COLOR_UPDATE_SPEED: number;
    PAUSED: boolean;
    BACK_COLOR: { r: number; g: number; b: number };
    TRANSPARENT: boolean;
    BLOOM: boolean;
    BLOOM_ITERATIONS: number;
    BLOOM_RESOLUTION: number;
    BLOOM_INTENSITY: number;
    BLOOM_THRESHOLD: number;
    BLOOM_SOFT_KNEE: number;
    SUNRAYS: boolean;
    SUNRAYS_RESOLUTION: number;
    SUNRAYS_WEIGHT: number;
  };

function createTextureAsync(gl: GL, url: string): { obj: TextureObject; image: HTMLImageElement } {
  const texture = gl.createTexture();
  if (!texture) throw new Error("Failed to create texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGB,
    1,
    1,
    0,
    gl.RGB,
    gl.UNSIGNED_BYTE,
    new Uint8Array([255, 255, 255])
  );

  const obj: TextureObject = {
    texture,
    width: 1,
    height: 1,
    attach: (id: number) => {
      gl.activeTexture(gl.TEXTURE0 + id);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return id;
    },
  };

  const image = new Image();
  image.onload = () => {
    obj.width = image.width;
    obj.height = image.height;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  };
  image.src = url;

  return { obj, image };
}

export function createFluidSimulation(
  canvas: HTMLCanvasElement,
  options: FluidSimulationOptions = {}
): FluidSimulationHandle | null {
  const context = getWebGLContext(canvas);
  if (!context) return null;
  const { gl, ext } = context;
  if (!ext.formatRGBA || !ext.formatRG || !ext.formatR) return null;

  const config: FluidConfig = {
    SIM_RESOLUTION: options.simResolution ?? 128,
    DYE_RESOLUTION: options.dyeResolution ?? (isMobileUserAgent() ? 512 : 1024),
    DENSITY_DISSIPATION: 1,
    VELOCITY_DISSIPATION: 0.2,
    PRESSURE: 0.8,
    PRESSURE_ITERATIONS: 20,
    CURL: 30,
    SPLAT_RADIUS: 0.25,
    SPLAT_FORCE: 6000,
    SHADING: options.shading ?? true,
    COLORFUL: true,
    COLOR_UPDATE_SPEED: 10,
    PAUSED: options.paused ?? false,
    BACK_COLOR: options.backgroundColor ?? normalizeColor255({ r: 242, g: 234, b: 211 }), // rice
    TRANSPARENT: options.transparent ?? false,
    BLOOM: options.bloom ?? true,
    BLOOM_ITERATIONS: 8,
    BLOOM_RESOLUTION: 256,
    BLOOM_INTENSITY: 0.8,
    BLOOM_THRESHOLD: 0.6,
    BLOOM_SOFT_KNEE: 0.7,
    SUNRAYS: options.sunrays ?? true,
    SUNRAYS_RESOLUTION: 196,
    SUNRAYS_WEIGHT: 1.0,
  };

  if (!ext.supportLinearFiltering) {
    config.DYE_RESOLUTION = 512;
    config.SHADING = false;
    config.BLOOM = false;
    config.SUNRAYS = false;
  }

  const userSplatIntensity = options.userSplatIntensity ?? 8.0;
  const userSplatColor = options.userSplatColor ?? normalizeColor255({ r: 168, g: 155, b: 130 }); // incense
  let interactionMode: "fixed" | "colorful" = "fixed";
  let fixedInteractionColor = { ...userSplatColor };
  let fixedInteractionIntensity = userSplatIntensity;

  const pointers: Pointer[] = [
    {
      id: -1,
      texcoordX: 0,
      texcoordY: 0,
      prevTexcoordX: 0,
      prevTexcoordY: 0,
      deltaX: 0,
      deltaY: 0,
      down: false,
      moved: false,
      colorLocked: false,
      color: { r: 0.12, g: 0.0, b: 0.3 },
    },
  ];

  const splatStack: number[] = [];

  const baseVertexShader = compileShader(gl, gl.VERTEX_SHADER, SHADERS.baseVertex);
  const blurVertexShader = compileShader(gl, gl.VERTEX_SHADER, SHADERS.blurVertex);

  const blurShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.blur);
  const copyShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.copy);
  const clearShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.clear);
  const colorShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.color);
  const checkerboardShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.checkerboard);
  const bloomPrefilterShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.bloomPrefilter);
  const bloomBlurShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.bloomBlur);
  const bloomFinalShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.bloomFinal);
  const sunraysMaskShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.sunraysMask);
  const sunraysShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.sunrays);
  const splatShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.splat);
  const advectionShader = compileShader(
    gl,
    gl.FRAGMENT_SHADER,
    SHADERS.advection,
    ext.supportLinearFiltering ? null : ["MANUAL_FILTERING"]
  );
  const divergenceShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.divergence);
  const curlShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.curl);
  const vorticityShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.vorticity);
  const pressureShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.pressure);
  const gradientSubtractShader = compileShader(gl, gl.FRAGMENT_SHADER, SHADERS.gradientSubtract);

  const blurProgram = new Program(gl, blurVertexShader, blurShader);
  const copyProgram = new Program(gl, baseVertexShader, copyShader);
  const clearProgram = new Program(gl, baseVertexShader, clearShader);
  const colorProgram = new Program(gl, baseVertexShader, colorShader);
  const checkerboardProgram = new Program(gl, baseVertexShader, checkerboardShader);
  const bloomPrefilterProgram = new Program(gl, baseVertexShader, bloomPrefilterShader);
  const bloomBlurProgram = new Program(gl, baseVertexShader, bloomBlurShader);
  const bloomFinalProgram = new Program(gl, baseVertexShader, bloomFinalShader);
  const sunraysMaskProgram = new Program(gl, baseVertexShader, sunraysMaskShader);
  const sunraysProgram = new Program(gl, baseVertexShader, sunraysShader);
  const splatProgram = new Program(gl, baseVertexShader, splatShader);
  const advectionProgram = new Program(gl, baseVertexShader, advectionShader);
  const divergenceProgram = new Program(gl, baseVertexShader, divergenceShader);
  const curlProgram = new Program(gl, baseVertexShader, curlShader);
  const vorticityProgram = new Program(gl, baseVertexShader, vorticityShader);
  const pressureProgram = new Program(gl, baseVertexShader, pressureShader);
  const gradientSubtractProgram = new Program(gl, baseVertexShader, gradientSubtractShader);

  const displayMaterial = new Material(gl, baseVertexShader, SHADERS.display);

  const blit = (() => {
    const vertexBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    if (!vertexBuffer || !indexBuffer) throw new Error("Failed to create buffers");

    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    return (target: FBO | null, clear = false) => {
      if (target == null) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      }
      if (clear) {
        gl.clearColor(0.0, 0.0, 0.0, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };
  })();

  const resizeFBO = (target: FBO, w: number, h: number, format: any, type: number, param: number) => {
    const newFBO = createFBO(gl, w, h, format.internalFormat, format.format, type, param);
    copyProgram.bind(gl);
    gl.uniform1i(copyProgram.uniforms.uTexture, target.attach(0));
    blit(newFBO);
    return newFBO;
  };

  const resizeDoubleFBO = (
    target: DoubleFBO,
    w: number,
    h: number,
    format: any,
    type: number,
    param: number
  ) => {
    if (target.width === w && target.height === h) return target;
    target.read = resizeFBO(target.read, w, h, format, type, param);
    target.write = createFBO(gl, w, h, format.internalFormat, format.format, type, param);
    target.width = w;
    target.height = h;
    target.texelSizeX = 1.0 / w;
    target.texelSizeY = 1.0 / h;
    return target;
  };

  const dithering = createTextureAsync(gl, "/fluid/LDR_LLL1_0.png");
  const ditheringTexture = dithering.obj;

  let dye: DoubleFBO | null = null;
  let velocity: DoubleFBO | null = null;
  let divergence: FBO | null = null;
  let curl: FBO | null = null;
  let pressure: DoubleFBO | null = null;

  let bloom: FBO | null = null;
  const bloomFramebuffers: FBO[] = [];
  let sunrays: FBO | null = null;
  let sunraysTemp: FBO | null = null;

  const initBloomFramebuffers = () => {
    const res = getResolution(gl, config.BLOOM_RESOLUTION);
    const texType = ext.halfFloatTexType;
    const rgba = ext.formatRGBA!;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    bloom = createFBO(gl, res.width, res.height, rgba.internalFormat, rgba.format, texType, filtering);

    bloomFramebuffers.length = 0;
    for (let i = 0; i < config.BLOOM_ITERATIONS; i++) {
      const width = res.width >> (i + 1);
      const height = res.height >> (i + 1);
      if (width < 2 || height < 2) break;
      bloomFramebuffers.push(
        createFBO(gl, width, height, rgba.internalFormat, rgba.format, texType, filtering)
      );
    }
  };

  const initSunraysFramebuffers = () => {
    const res = getResolution(gl, config.SUNRAYS_RESOLUTION);
    const texType = ext.halfFloatTexType;
    const r = ext.formatR!;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    sunrays = createFBO(gl, res.width, res.height, r.internalFormat, r.format, texType, filtering);
    sunraysTemp = createFBO(gl, res.width, res.height, r.internalFormat, r.format, texType, filtering);
  };

  const initFramebuffers = () => {
    const simRes = getResolution(gl, config.SIM_RESOLUTION);
    const dyeRes = getResolution(gl, config.DYE_RESOLUTION);

    const texType = ext.halfFloatTexType;
    const rgba = ext.formatRGBA!;
    const rg = ext.formatRG!;
    const r = ext.formatR!;
    const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    gl.disable(gl.BLEND);

    dye = dye
      ? resizeDoubleFBO(dye, dyeRes.width, dyeRes.height, rgba, texType, filtering)
      : createDoubleFBO(gl, dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);

    velocity = velocity
      ? resizeDoubleFBO(velocity, simRes.width, simRes.height, rg, texType, filtering)
      : createDoubleFBO(gl, simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);

    divergence = createFBO(gl, simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    curl = createFBO(gl, simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    pressure = createDoubleFBO(gl, simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);

    if (config.BLOOM) initBloomFramebuffers();
    if (config.SUNRAYS) initSunraysFramebuffers();
  };

  const updateKeywords = () => {
    const displayKeywords: string[] = [];
    if (config.SHADING) displayKeywords.push("SHADING");
    if (config.BLOOM) displayKeywords.push("BLOOM");
    if (config.SUNRAYS) displayKeywords.push("SUNRAYS");
    displayMaterial.setKeywords(displayKeywords);
  };

  const resizeCanvas = () => {
    const width = scaleByPixelRatio(canvas.clientWidth);
    const height = scaleByPixelRatio(canvas.clientHeight);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      return true;
    }
    return false;
  };

  const blur = (target: FBO, temp: FBO, iterations: number) => {
    blurProgram.bind(gl);
    for (let i = 0; i < iterations; i++) {
      gl.uniform2f(blurProgram.uniforms.texelSize, target.texelSizeX, 0.0);
      gl.uniform1i(blurProgram.uniforms.uTexture, target.attach(0));
      blit(temp);

      gl.uniform2f(blurProgram.uniforms.texelSize, 0.0, target.texelSizeY);
      gl.uniform1i(blurProgram.uniforms.uTexture, temp.attach(0));
      blit(target);
    }
  };

  const applyBloom = (source: FBO, destination: FBO) => {
    if (bloomFramebuffers.length < 2) return;
    let last: FBO = destination;

    gl.disable(gl.BLEND);
    bloomPrefilterProgram.bind(gl);
    const knee = config.BLOOM_THRESHOLD * config.BLOOM_SOFT_KNEE + 0.0001;
    const curve0 = config.BLOOM_THRESHOLD - knee;
    const curve1 = knee * 2;
    const curve2 = 0.25 / knee;
    gl.uniform3f(bloomPrefilterProgram.uniforms.curve, curve0, curve1, curve2);
    gl.uniform1f(bloomPrefilterProgram.uniforms.threshold, config.BLOOM_THRESHOLD);
    gl.uniform1i(bloomPrefilterProgram.uniforms.uTexture, source.attach(0));
    blit(last);

    bloomBlurProgram.bind(gl);
    for (let i = 0; i < bloomFramebuffers.length; i++) {
      const dest = bloomFramebuffers[i];
      gl.uniform2f(bloomBlurProgram.uniforms.texelSize, last.texelSizeX, last.texelSizeY);
      gl.uniform1i(bloomBlurProgram.uniforms.uTexture, last.attach(0));
      blit(dest);
      last = dest;
    }

    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.BLEND);
    for (let i = bloomFramebuffers.length - 2; i >= 0; i--) {
      const baseTex = bloomFramebuffers[i];
      gl.uniform2f(bloomBlurProgram.uniforms.texelSize, last.texelSizeX, last.texelSizeY);
      gl.uniform1i(bloomBlurProgram.uniforms.uTexture, last.attach(0));
      gl.viewport(0, 0, baseTex.width, baseTex.height);
      blit(baseTex);
      last = baseTex;
    }

    gl.disable(gl.BLEND);
    bloomFinalProgram.bind(gl);
    gl.uniform2f(bloomFinalProgram.uniforms.texelSize, last.texelSizeX, last.texelSizeY);
    gl.uniform1i(bloomFinalProgram.uniforms.uTexture, last.attach(0));
    gl.uniform1f(bloomFinalProgram.uniforms.intensity, config.BLOOM_INTENSITY);
    blit(destination);
  };

  const applySunrays = (source: FBO, mask: FBO, destination: FBO) => {
    gl.disable(gl.BLEND);
    sunraysMaskProgram.bind(gl);
    gl.uniform1i(sunraysMaskProgram.uniforms.uTexture, source.attach(0));
    blit(mask);

    sunraysProgram.bind(gl);
    gl.uniform1f(sunraysProgram.uniforms.weight, config.SUNRAYS_WEIGHT);
    gl.uniform1i(sunraysProgram.uniforms.uTexture, mask.attach(0));
    blit(destination);
  };

  const drawColor = (target: FBO | null, color: { r: number; g: number; b: number }) => {
    colorProgram.bind(gl);
    gl.uniform4f(colorProgram.uniforms.color, color.r, color.g, color.b, 1.0);
    blit(target);
  };

  const drawCheckerboard = (target: FBO | null) => {
    checkerboardProgram.bind(gl);
    gl.uniform1f(checkerboardProgram.uniforms.aspectRatio, canvas.width / canvas.height);
    blit(target);
  };

  const drawDisplay = (target: FBO | null) => {
    const width = target == null ? gl.drawingBufferWidth : target.width;
    const height = target == null ? gl.drawingBufferHeight : target.height;

    displayMaterial.bind();
    if (config.SHADING) gl.uniform2f(displayMaterial.uniforms.texelSize, 1.0 / width, 1.0 / height);
    gl.uniform1i(displayMaterial.uniforms.uTexture, dye!.read.attach(0));
    if (config.BLOOM) {
      gl.uniform1i(displayMaterial.uniforms.uBloom, bloom!.attach(1));
      gl.uniform1i(displayMaterial.uniforms.uDithering, ditheringTexture.attach(2));
      const scale = getTextureScale(ditheringTexture, width, height);
      gl.uniform2f(displayMaterial.uniforms.ditherScale, scale.x, scale.y);
    }
    if (config.SUNRAYS) gl.uniform1i(displayMaterial.uniforms.uSunrays, sunrays!.attach(3));
    blit(target);
  };

  const render = (target: FBO | null) => {
    if (config.BLOOM) applyBloom(dye!.read, bloom!);
    if (config.SUNRAYS) {
      applySunrays(dye!.read, dye!.write, sunrays!);
      blur(sunrays!, sunraysTemp!, 1);
    }

    if (target == null || !config.TRANSPARENT) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.BLEND);
    } else {
      gl.disable(gl.BLEND);
    }

    if (!config.TRANSPARENT) drawColor(target, config.BACK_COLOR);
    if (target == null && config.TRANSPARENT) drawCheckerboard(target);
    drawDisplay(target);
  };

  const splat = (x: number, y: number, dx: number, dy: number, color: { r: number; g: number; b: number }) => {
    splatProgram.bind(gl);
    gl.uniform1i(splatProgram.uniforms.uTarget, velocity!.read.attach(0));
    gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / canvas.height);
    gl.uniform2f(splatProgram.uniforms.point, x, y);
    gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0.0);
    gl.uniform1f(splatProgram.uniforms.radius, correctRadius(canvas, config.SPLAT_RADIUS / 100.0));
    blit(velocity!.write);
    velocity!.swap();

    gl.uniform1i(splatProgram.uniforms.uTarget, dye!.read.attach(0));
    gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
    blit(dye!.write);
    dye!.swap();
  };

  const splatPointer = (pointer: Pointer) => {
    const dx = pointer.deltaX * config.SPLAT_FORCE;
    const dy = pointer.deltaY * config.SPLAT_FORCE;
    splat(pointer.texcoordX, pointer.texcoordY, dx, dy, pointer.color);
  };

  const multipleSplats = (amount: number) => {
    for (let i = 0; i < amount; i++) {
      const c = generateColor();
      c.r *= 10.0;
      c.g *= 10.0;
      c.b *= 10.0;
      const x = Math.random();
      const y = Math.random();
      const dx = 1000 * (Math.random() - 0.5);
      const dy = 1000 * (Math.random() - 0.5);
      splat(x, y, dx, dy, c);
    }
  };

  const applyInputs = () => {
    if (splatStack.length > 0) multipleSplats(splatStack.pop()!);
    for (const p of pointers) {
      if (p.moved) {
        p.moved = false;
        splatPointer(p);
      }
    }
  };

  let colorUpdateTimer = 0.0;
  const updateColors = (dt: number) => {
    if (!config.COLORFUL) return;
    colorUpdateTimer += dt * config.COLOR_UPDATE_SPEED;
    if (colorUpdateTimer < 1) return;
    colorUpdateTimer = ((colorUpdateTimer % 1) + 1) % 1;
    for (const p of pointers) {
      if (p.colorLocked) continue;
      p.color = generateColor();
    }
  };

  const step = (dt: number, ext: FluidExtensions) => {
    gl.disable(gl.BLEND);

    curlProgram.bind(gl);
    gl.uniform2f(curlProgram.uniforms.texelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    gl.uniform1i(curlProgram.uniforms.uVelocity, velocity!.read.attach(0));
    blit(curl!);

    vorticityProgram.bind(gl);
    gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity!.read.attach(0));
    gl.uniform1i(vorticityProgram.uniforms.uCurl, curl!.attach(1));
    gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL);
    gl.uniform1f(vorticityProgram.uniforms.dt, dt);
    blit(velocity!.write);
    velocity!.swap();

    divergenceProgram.bind(gl);
    gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity!.read.attach(0));
    blit(divergence!);

    clearProgram.bind(gl);
    gl.uniform1i(clearProgram.uniforms.uTexture, pressure!.read.attach(0));
    gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE);
    blit(pressure!.write);
    pressure!.swap();

    pressureProgram.bind(gl);
    gl.uniform2f(pressureProgram.uniforms.texelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence!.attach(0));
    for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, pressure!.read.attach(1));
      blit(pressure!.write);
      pressure!.swap();
    }

    gradientSubtractProgram.bind(gl);
    gl.uniform2f(gradientSubtractProgram.uniforms.texelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    gl.uniform1i(gradientSubtractProgram.uniforms.uPressure, pressure!.read.attach(0));
    gl.uniform1i(gradientSubtractProgram.uniforms.uVelocity, velocity!.read.attach(1));
    blit(velocity!.write);
    velocity!.swap();

    advectionProgram.bind(gl);
    gl.uniform2f(advectionProgram.uniforms.texelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    if (!ext.supportLinearFiltering)
      gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, velocity!.texelSizeX, velocity!.texelSizeY);
    const velocityId = velocity!.read.attach(0);
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocityId);
    gl.uniform1i(advectionProgram.uniforms.uSource, velocityId);
    gl.uniform1f(advectionProgram.uniforms.dt, dt);
    gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION);
    blit(velocity!.write);
    velocity!.swap();

    if (!ext.supportLinearFiltering)
      gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, dye!.texelSizeX, dye!.texelSizeY);
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity!.read.attach(0));
    gl.uniform1i(advectionProgram.uniforms.uSource, dye!.read.attach(1));
    gl.uniform1f(advectionProgram.uniforms.dissipation, config.DENSITY_DISSIPATION);
    blit(dye!.write);
    dye!.swap();
  };

  const getPointerById = (id: number) => pointers.find((p) => p.id === id);

  const ensurePointer = (id: number) => {
    let p = getPointerById(id);
    if (!p) {
      p = {
        id,
        texcoordX: 0,
        texcoordY: 0,
        prevTexcoordX: 0,
        prevTexcoordY: 0,
        deltaX: 0,
        deltaY: 0,
        down: false,
        moved: false,
        colorLocked: false,
        color: generateColor(),
      };
      pointers.push(p);
    }
    return p;
  };

  const updatePointerDownData = (pointer: Pointer, posX: number, posY: number) => {
    pointer.down = true;
    pointer.moved = false;
    pointer.texcoordX = posX / canvas.width;
    pointer.texcoordY = 1.0 - posY / canvas.height;
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.deltaX = 0;
    pointer.deltaY = 0;
    if (interactionMode === "fixed") {
      pointer.colorLocked = true;
      pointer.color = {
        r: fixedInteractionColor.r * fixedInteractionIntensity,
        g: fixedInteractionColor.g * fixedInteractionIntensity,
        b: fixedInteractionColor.b * fixedInteractionIntensity,
      };
      return;
    }
    pointer.colorLocked = false;
    pointer.color = generateColor();
  };

  const updatePointerMoveData = (pointer: Pointer, posX: number, posY: number) => {
    pointer.prevTexcoordX = pointer.texcoordX;
    pointer.prevTexcoordY = pointer.texcoordY;
    pointer.texcoordX = posX / canvas.width;
    pointer.texcoordY = 1.0 - posY / canvas.height;
    pointer.deltaX = correctDeltaX(canvas, pointer.texcoordX - pointer.prevTexcoordX);
    pointer.deltaY = correctDeltaY(canvas, pointer.texcoordY - pointer.prevTexcoordY);
    pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
  };

  const updatePointerUpData = (pointer: Pointer) => {
    pointer.down = false;
    pointer.colorLocked = false;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest("[data-fluid-ignore]")) return;
    const rect = canvas.getBoundingClientRect();
    const posX = scaleByPixelRatio(e.clientX - rect.left);
    const posY = scaleByPixelRatio(e.clientY - rect.top);
    const pointer = ensurePointer(e.pointerId);
    pointer.id = e.pointerId;
    updatePointerDownData(pointer, posX, posY);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest("[data-fluid-ignore]")) return;
    const pointer = getPointerById(e.pointerId);
    if (!pointer?.down) return;
    const rect = canvas.getBoundingClientRect();
    const posX = scaleByPixelRatio(e.clientX - rect.left);
    const posY = scaleByPixelRatio(e.clientY - rect.top);
    updatePointerMoveData(pointer, posX, posY);
  };

  const onPointerUpOrCancel = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest("[data-fluid-ignore]")) return;
    const pointer = getPointerById(e.pointerId);
    if (!pointer) return;
    updatePointerUpData(pointer);
  };

  updateKeywords();
  resizeCanvas();
  initFramebuffers();
  multipleSplats(Math.floor(Math.random() * 20) + 5);

  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerUpOrCancel, { passive: true });
  window.addEventListener("pointercancel", onPointerUpOrCancel, { passive: true });

  let destroyed = false;
  let rafId: number | null = null;
  let lastUpdateTime = performance.now();

  const calcDeltaTime = () => {
    const now = performance.now();
    let dt = (now - lastUpdateTime) / 1000;
    dt = Math.min(dt, 1 / 60);
    lastUpdateTime = now;
    return dt;
  };

  const update = () => {
    if (destroyed) return;
    const dt = calcDeltaTime();
    if (resizeCanvas()) initFramebuffers();
    updateColors(dt);
    applyInputs();
    if (!config.PAUSED) step(dt, ext);
    render(null);
    rafId = window.requestAnimationFrame(update);
  };

  update();

  return {
    getConfig: () => ({ ...config, BACK_COLOR: { ...config.BACK_COLOR } }),
    setConfig: (patch) => {
      const prev = {
        SIM_RESOLUTION: config.SIM_RESOLUTION,
        DYE_RESOLUTION: config.DYE_RESOLUTION,
        BLOOM: config.BLOOM,
        SUNRAYS: config.SUNRAYS,
        SHADING: config.SHADING,
        BLOOM_RESOLUTION: config.BLOOM_RESOLUTION,
        BLOOM_ITERATIONS: config.BLOOM_ITERATIONS,
        SUNRAYS_RESOLUTION: config.SUNRAYS_RESOLUTION,
      };

      Object.assign(config, patch);

      if (!ext.supportLinearFiltering) {
        config.DYE_RESOLUTION = Math.min(config.DYE_RESOLUTION, 512);
        config.SHADING = false;
        config.BLOOM = false;
        config.SUNRAYS = false;
      }

      const keywordsChanged =
        prev.SHADING !== config.SHADING || prev.BLOOM !== config.BLOOM || prev.SUNRAYS !== config.SUNRAYS;
      const framebufferChanged =
        prev.SIM_RESOLUTION !== config.SIM_RESOLUTION ||
        prev.DYE_RESOLUTION !== config.DYE_RESOLUTION ||
        prev.BLOOM !== config.BLOOM ||
        prev.SUNRAYS !== config.SUNRAYS ||
        prev.BLOOM_RESOLUTION !== config.BLOOM_RESOLUTION ||
        prev.BLOOM_ITERATIONS !== config.BLOOM_ITERATIONS ||
        prev.SUNRAYS_RESOLUTION !== config.SUNRAYS_RESOLUTION;

      if (keywordsChanged) updateKeywords();
      if (framebufferChanged) initFramebuffers();
    },
    randomSplats: (amount = Math.floor(Math.random() * 20) + 5) => {
      splatStack.push(amount);
    },
    setInteractionMode: (mode) => {
      interactionMode = mode;
    },
    setFixedInteractionColor: (color, intensity) => {
      fixedInteractionColor = { ...color };
      if (typeof intensity === "number") fixedInteractionIntensity = intensity;
    },
    destroy: () => {
      destroyed = true;
      if (rafId != null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUpOrCancel);
      window.removeEventListener("pointercancel", onPointerUpOrCancel);

      try {
        dithering.image.onload = null;
        dithering.image.src = "";
      } catch {}
    },
  };
}
