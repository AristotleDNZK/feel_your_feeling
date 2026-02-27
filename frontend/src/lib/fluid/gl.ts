export type GL = WebGL2RenderingContext | WebGLRenderingContext;

export type SupportedFormat = { internalFormat: number; format: number } | null;

export type FluidExtensions = {
  formatRGBA: SupportedFormat;
  formatRG: SupportedFormat;
  formatR: SupportedFormat;
  halfFloatTexType: number;
  supportLinearFiltering: boolean;
  isWebGL2: boolean;
};

export function hashCode(input: string) {
  if (input.length === 0) return 0;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export function addKeywords(source: string, keywords?: string[] | null) {
  if (!keywords?.length) return source;
  const keywordsString = keywords.map((k) => `#define ${k}\n`).join("");
  return keywordsString + source;
}

export function compileShader(gl: GL, type: number, source: string, keywords?: string[] | null) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to create shader");
  gl.shaderSource(shader, addKeywords(source, keywords));
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    throw new Error(log || "Shader compile failed");
  }
  return shader;
}

export function createProgram(gl: GL, vertexShader: WebGLShader, fragmentShader: WebGLShader) {
  const program = gl.createProgram();
  if (!program) throw new Error("Failed to create program");
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    throw new Error(log || "Program link failed");
  }
  return program;
}

export function getUniforms(gl: GL, program: WebGLProgram) {
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < uniformCount; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return uniforms;
}

export class Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;

  constructor(gl: GL, vertexShader: WebGLShader, fragmentShader: WebGLShader) {
    this.program = createProgram(gl, vertexShader, fragmentShader);
    this.uniforms = getUniforms(gl, this.program);
  }

  bind(gl: GL) {
    gl.useProgram(this.program);
  }
}

export class Material {
  private gl: GL;
  private vertexShader: WebGLShader;
  private fragmentShaderSource: string;
  private programs: Record<number, WebGLProgram> = {};

  activeProgram: WebGLProgram | null = null;
  uniforms: Record<string, WebGLUniformLocation | null> = {};

  constructor(gl: GL, vertexShader: WebGLShader, fragmentShaderSource: string) {
    this.gl = gl;
    this.vertexShader = vertexShader;
    this.fragmentShaderSource = fragmentShaderSource;
  }

  setKeywords(keywords: string[]) {
    let hash = 0;
    for (let i = 0; i < keywords.length; i++) hash += hashCode(keywords[i]);

    let program = this.programs[hash];
    if (!program) {
      const fragmentShader = compileShader(this.gl, this.gl.FRAGMENT_SHADER, this.fragmentShaderSource, keywords);
      program = createProgram(this.gl, this.vertexShader, fragmentShader);
      this.programs[hash] = program;
    }

    if (program === this.activeProgram) return;
    this.uniforms = getUniforms(this.gl, program);
    this.activeProgram = program;
  }

  bind() {
    if (!this.activeProgram) return;
    this.gl.useProgram(this.activeProgram);
  }
}

export function getWebGLContext(canvas: HTMLCanvasElement): { gl: GL; ext: FluidExtensions } | null {
  const params: WebGLContextAttributes = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
  };

  const gl2 = canvas.getContext("webgl2", params) as WebGL2RenderingContext | null;
  const isWebGL2 = !!gl2;
  let gl: GL | null = gl2;
  if (!gl) {
    gl =
      (canvas.getContext("webgl", params) as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl", params) as WebGLRenderingContext | null);
  }
  if (!gl) return null;

  let halfFloat: any;
  let supportLinearFiltering = false;

  if (isWebGL2) {
    (gl as WebGL2RenderingContext).getExtension("EXT_color_buffer_float");
    supportLinearFiltering = !!gl.getExtension("OES_texture_float_linear");
  } else {
    halfFloat = gl.getExtension("OES_texture_half_float");
    supportLinearFiltering = !!gl.getExtension("OES_texture_half_float_linear");
  }

  const halfFloatTexType = isWebGL2
    ? (gl as WebGL2RenderingContext).HALF_FLOAT
    : (halfFloat?.HALF_FLOAT_OES as number | undefined);
  if (!halfFloatTexType) return null;

  const supportRenderTextureFormat = (internalFormat: number, format: number, type: number) => {
    const texture = gl.createTexture();
    if (!texture) return false;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

    const fbo = gl.createFramebuffer();
    if (!fbo) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  };

  const getSupportedFormat = (internalFormat: number, format: number, type: number): SupportedFormat => {
    if (!supportRenderTextureFormat(internalFormat, format, type)) {
      if (!isWebGL2) return null;
      const gl2 = gl as WebGL2RenderingContext;
      switch (internalFormat) {
        case gl2.R16F:
          return getSupportedFormat(gl2.RG16F, gl2.RG, type);
        case gl2.RG16F:
          return getSupportedFormat(gl2.RGBA16F, gl2.RGBA, type);
        default:
          return null;
      }
    }
    return { internalFormat, format };
  };

  let formatRGBA: SupportedFormat;
  let formatRG: SupportedFormat;
  let formatR: SupportedFormat;

  if (isWebGL2) {
    const gl2 = gl as WebGL2RenderingContext;
    formatRGBA = getSupportedFormat(gl2.RGBA16F, gl2.RGBA, halfFloatTexType);
    formatRG = getSupportedFormat(gl2.RG16F, gl2.RG, halfFloatTexType);
    formatR = getSupportedFormat(gl2.R16F, gl2.RED, halfFloatTexType);
  } else {
    formatRGBA = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
    formatRG = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
    formatR = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
  }

  gl.clearColor(0.0, 0.0, 0.0, 1.0);

  return {
    gl,
    ext: {
      formatRGBA,
      formatRG,
      formatR,
      halfFloatTexType,
      supportLinearFiltering,
      isWebGL2,
    },
  };
}
