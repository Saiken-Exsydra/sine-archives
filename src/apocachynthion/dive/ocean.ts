import fragment from './ocean.frag.glsl?raw';

const vertex = 'attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }';
const pixelBudget = 524_288;

export function createOcean(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  });
  if (!gl) return null;

  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const shaders: WebGLShader[] = [];
  const dispose = () => {
    shaders.forEach(shader => gl.deleteShader(shader));
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
  };

  try {
    if (!program || !buffer) throw new Error('Ocean resources unavailable');
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind);
      if (!shader) throw new Error('Ocean shader unavailable');
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Ocean program could not link');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, 'resolution');
    const descent = gl.getUniformLocation(program, 'descent');
    const moodUniform = gl.getUniformLocation(program, 'mood');
    const strataUniform = gl.getUniformLocation(program, 'strata');
    const breachUniform = gl.getUniformLocation(program, 'breach');

    return {
      resize(width: number, height: number) {
        const scale = Math.min(devicePixelRatio || 1, 1, Math.sqrt(pixelBudget / Math.max(1, width * height)));
        canvas.width = Math.max(1, Math.floor(width * scale));
        canvas.height = Math.max(1, Math.floor(height * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(resolution, canvas.width, canvas.height);
      },
      draw(progress: number, mood = 0, strata = 0, breach = 0) {
        gl.uniform1f(descent, progress);
        gl.uniform1f(moodUniform, mood);
        gl.uniform1f(strataUniform, strata);
        gl.uniform1f(breachUniform, breach);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose,
    };
  } catch {
    dispose();
    return null;
  }
}
