import { VERT, SCENES, GLYPH } from './shaders.js'

const CHARS = ' .:-=+*#%@|/-\\' // 10 ramp glyphs, then 4 edge directions
const sub = (a, b) => a.map((v, i) => v - b[i])
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l) }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

export function createAscii(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const program = (frag) => {
    const p = gl.createProgram()
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    const cache = {}
    return { p, u: (n) => (cache[n] ??= gl.getUniformLocation(p, n)) }
  }
  const scenes = {}
  const glyph = program(GLYPH)
  gl.bindVertexArray(gl.createVertexArray())
  const texture = () => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    return t
  }
  const bufs = [texture(), texture()], fbos = [gl.createFramebuffer(), gl.createFramebuffer()], atlas = texture()
  let cell = [6, 11], cells = [1, 1], aspect = 1

  function resize(fine = false) { // fine: the dense grid of the eyes scene
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const cw = fine ? (w < 700 ? 3.5 : 4) : w < 700 ? 5 : 6.5
    cell = [Math.round(cw * dpr), Math.round(cw * 1.75 * dpr)]
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
    cells = [Math.ceil(canvas.width / cell[0]), Math.ceil(canvas.height / cell[1])]
    aspect = (cells[0] * cell[0]) / (cells[1] * cell[1])
    gl.activeTexture(gl.TEXTURE0)
    bufs.forEach((buf, i) => {
      gl.bindTexture(gl.TEXTURE_2D, buf)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cells[0], cells[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbos[i])
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, buf, 0)
    })
    const c = document.createElement('canvas')
    c.width = cell[0] * CHARS.length; c.height = cell[1]
    const x = c.getContext('2d')
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height)
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
    x.font = `700 ${Math.round(cell[1] * 0.98)}px "JetBrains Mono", monospace`
    ;[...CHARS].forEach((g, i) => {
      x.save(); x.beginPath(); x.rect(i * cell[0], 0, cell[0], cell[1]); x.clip()
      x.fillText(g, (i + 0.5) * cell[0], cell[1] * 0.54); x.restore()
    })
    gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
  }

  const basis = (cam) => {
    const f = norm(sub(cam.at, cam.ro)), r = norm(cross(f, [0, 1, 0]))
    return { f, r, u: cross(r, f) }
  }

  // one ray per character cell into buffer i
  function cellPass(i, { scene, t, scroll = 0, cam, objects, fog = 0, gaze, open = 1, text }) {
    const s = (scenes[scene] ??= program(SCENES[scene]))
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbos[i])
    gl.viewport(0, 0, ...cells)
    gl.useProgram(s.p)
    gl.uniform2f(s.u('uCells'), ...cells)
    gl.uniform1f(s.u('uAspect'), aspect); gl.uniform1f(s.u('uT'), t); gl.uniform1f(s.u('uS'), scroll)
    if (cam) {
      const b = basis(cam)
      gl.uniform3f(s.u('uRo'), ...cam.ro); gl.uniform3f(s.u('uF'), ...b.f); gl.uniform3f(s.u('uR'), ...b.r); gl.uniform3f(s.u('uU'), ...b.u)
      gl.uniform1f(s.u('uFov'), cam.fov); gl.uniform2f(s.u('uShift'), ...cam.shift); gl.uniform1f(s.u('uFog'), fog)
    }
    if (objects) gl.uniform4fv(s.u('uObj'), objects.flat())
    if (gaze) { gl.uniform2fv(s.u('uGaze[0]'), gaze.flat()); gl.uniform1f(s.u('uOpen'), open); gl.uniform4fv(s.u('uText[0]'), text.flat()) }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // `under` is the scene revealed where glyphs of the main one have fallen off
  function render(v) {
    const { scene, t, colors, mouse, dim = 1, scatter = 0, under } = v
    for (const unit of [gl.TEXTURE2, gl.TEXTURE0]) { gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, atlas) } // never sample the buffer being written
    cellPass(0, v)
    if (under) cellPass(1, { ...v, scene: under, gaze: null, cam: null, objects: null })

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(glyph.p)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, bufs[1])
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bufs[0])
    gl.uniform1i(glyph.u('uBuf2'), 2); gl.uniform1f(glyph.u('uUnder'), under ? 1 : 0)
    gl.uniform1i(glyph.u('uBuf'), 0); gl.uniform1i(glyph.u('uAtlas'), 1)
    gl.uniform2i(glyph.u('uCell'), ...cell); gl.uniform2f(glyph.u('uCells'), ...cells)
    gl.uniform3f(glyph.u('uBg'), ...rgb(colors.bg))
    gl.uniform3fv(glyph.u('uCol'), [colors.bg, colors.fg, colors.acc, colors.dim].flatMap(rgb))
    gl.uniform3f(glyph.u('uMouse'), mouse.x * cells[0], (1 - mouse.y) * cells[1], mouse.on)
    gl.uniform1f(glyph.u('uEdge'), scene === 'depth' ? 0.15 : 0.025)
    gl.uniform1f(glyph.u('uDim'), dim); gl.uniform1f(glyph.u('uScatter'), scatter); gl.uniform1f(glyph.u('uT'), t)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // world point -> CSS pixels, same camera as the shader
  function project(p, cam) {
    const b = basis(cam), d = sub(p, cam.ro), z = dot(d, b.f)
    const x = (dot(d, b.r) / z) * cam.fov + cam.shift[0], y = (dot(d, b.u) / z) * cam.fov + cam.shift[1]
    const h = canvas.clientHeight
    return { x: (x / aspect * 0.5 + 0.5) * canvas.clientWidth, y: (0.5 - y * 0.5) * h, k: (cam.fov / z) * h * 0.5, z }
  }
  return { resize, render, project, get aspect() { return aspect } }
}
