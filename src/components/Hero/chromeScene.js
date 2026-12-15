// Chrome "PORTFOLIO" tag + chains + glossy icons (three.js, no external assets)
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Text as canvas maps: alpha (sharp) + bump (blurred) => embossed chrome letters in the site font
function textMaps(label) {
  const W = 2048, H = 512
  const make = (blur) => {
    const c = document.createElement('canvas')
    c.width = W; c.height = H
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, W, H)
    ctx.filter = blur ? `blur(${blur}px)` : 'none'
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = "900 300px Unbounded, 'Arial Black', sans-serif"
    const w = ctx.measureText(label).width
    ctx.save()
    ctx.translate(W / 2, H / 2 + 14)
    ctx.scale(Math.min(1, (W * 0.94) / w), 1)
    ctx.fillText(label, 0, 0)
    ctx.restore()
    const tex = new THREE.CanvasTexture(c)
    tex.anisotropy = 4
    return tex
  }
  return { alpha: make(0), bump: make(14) }
}

export function mountChromeScene(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)

  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(3, 5, 6)
  scene.add(key)

  // ---------- materials ----------
  const chrome = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.1 })
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x6b6b6b, metalness: 1, roughness: 0.38 })
  const glossy = (color) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 })

  const root = new THREE.Group()
  scene.add(root)

  // ---------- tag ----------
  const tag = new THREE.Group()
  root.add(tag)

  const plate = new THREE.Mesh(new RoundedBoxGeometry(5.6, 1.75, 0.32, 5, 0.22), darkMetal)
  tag.add(plate)
  const rim = new THREE.Mesh(new RoundedBoxGeometry(5.2, 1.4, 0.06, 3, 0.03), chrome)
  rim.position.z = 0.15
  rim.scale.set(1, 1, 1)
  tag.add(rim)
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 1, roughness: 0.5 })
  const inner = new THREE.Mesh(new RoundedBoxGeometry(5.05, 1.25, 0.08, 3, 0.03), innerMat)
  inner.position.z = 0.17
  tag.add(inner)

  const maps = textMaps('PORTFOLIO')
  const textGeo = new THREE.PlaneGeometry(5.0, 1.25)
  // stacked dark layers shifted down-right fake the extrusion, bright bumped chrome on top
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.6, roughness: 0.6, alphaMap: maps.alpha, alphaTest: 0.5 })
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, metalness: 1, roughness: 0.06,
    alphaMap: maps.alpha, alphaTest: 0.5, bumpMap: maps.bump, bumpScale: 8,
  })
  for (let i = 0; i < 6; i++) {
    const front = i === 5
    const layer = new THREE.Mesh(textGeo, front ? faceMat : sideMat)
    const off = (5 - i) * 0.008
    layer.position.set(off, -off, 0.22 + i * 0.016)
    tag.add(layer)
  }

  // ring on the tag
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 12, 32), chrome)
  ring.position.set(-2.55, 0.62, 0.2)
  tag.add(ring)

  // ---------- chains ----------
  const linkGeo = new THREE.TorusGeometry(0.17, 0.045, 8, 20)
  linkGeo.scale(1.55, 1, 1)
  const linkSpacing = 0.36

  function chain(points) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    const n = Math.floor(curve.getLength() / linkSpacing)
    const mesh = new THREE.InstancedMesh(linkGeo, chrome, n)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), twist = new THREE.Quaternion()
    const xAxis = new THREE.Vector3(1, 0, 0), one = new THREE.Vector3(1, 1, 1)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      const pos = curve.getPointAt(t)
      const tan = curve.getTangentAt(t)
      q.setFromUnitVectors(xAxis, tan)
      twist.setFromAxisAngle(xAxis, i % 2 ? Math.PI / 2 : 0)
      q.multiply(twist)
      m.compose(pos, q, one)
      mesh.setMatrixAt(i, m)
    }
    root.add(mesh)
    return mesh
  }

  chain([[-2.55, 0.62, 0.2], [-3.3, 1.6, 0.4], [-3.0, 2.8, -0.4], [-1.2, 3.4, -0.9], [1.4, 3.1, -1.2], [3.6, 2.2, -0.8], [4.6, 0.6, -0.4]])
  chain([[-4.6, -1.9, -0.2], [-2.6, -1.3, 0.5], [-0.6, -1.65, 0.7], [1.6, -1.25, 0.6], [3.3, -1.8, 0.2], [4.8, -3.2, -0.3]])

  // ---------- glossy icons ----------
  const icons = []

  // phone
  const phone = new THREE.Group()
  phone.add(new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.9, 0.28, 4, 0.14), chrome))
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.52),
    new THREE.MeshBasicMaterial({ color: 0x3b5cff })
  )
  screen.position.set(0, 0.42, 0.145)
  phone.add(screen)
  const keyGeo = new RoundedBoxGeometry(0.16, 0.1, 0.06, 2, 0.03)
  const keyMat = glossy(0x1a1a1a)
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const k = new THREE.Mesh(keyGeo, keyMat)
    k.position.set((c - 1) * 0.21, -0.18 - r * 0.15, 0.15)
    phone.add(k)
  }
  phone.position.set(-2.2, -1.75, 0.9)
  phone.rotation.set(0.2, 0.35, 0.35)
  root.add(phone)
  icons.push(phone)

  // cursor arrow (Win98 style), glossy blue
  const arrow = new THREE.Shape()
  ;[[0, 0], [0, -1.6], [0.38, -1.22], [0.66, -1.86], [0.9, -1.74], [0.62, -1.12], [1.12, -1.12]].forEach(([x, y], i) =>
    i ? arrow.lineTo(x, y) : arrow.moveTo(x, y))
  arrow.closePath()
  const arrowMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(arrow, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4 }),
    glossy(0x1f5bff)
  )
  arrowMesh.scale.setScalar(0.85)
  arrowMesh.position.set(3.0, 2.1, 0.6)
  arrowMesh.rotation.set(0.1, -0.4, 0.25)
  root.add(arrowMesh)
  icons.push(arrowMesh)

  // envelope, glossy yellow
  const env = new THREE.Group()
  env.add(new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.85, 0.16, 4, 0.07), glossy(0xe8f04a)))
  const flapGeo = new RoundedBoxGeometry(0.85, 0.06, 0.05, 2, 0.02)
  const flapMat = glossy(0x2a2a00)
  const f1 = new THREE.Mesh(flapGeo, flapMat); f1.position.set(-0.3, 0.12, 0.09); f1.rotation.z = -0.62
  const f2 = new THREE.Mesh(flapGeo, flapMat); f2.position.set(0.3, 0.12, 0.09); f2.rotation.z = 0.62
  env.add(f1, f2)
  env.position.set(3.2, -1.6, 0.8)
  env.rotation.set(-0.2, -0.5, -0.2)
  root.add(env)
  icons.push(env)

  icons.forEach((o, i) => { o.userData.base = o.position.clone(); o.userData.phase = i * 2.1 })

  // ---------- layout / resize ----------
  let mobile = false
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    mobile = w / h < 0.9
    // fit ~11 units wide on desktop, the tag (+icons) on portrait
    const fitW = mobile ? 6.8 : 11.5
    const fitH = mobile ? 9 : 7.5
    const vFov = THREE.MathUtils.degToRad(camera.fov)
    const distW = fitW / 2 / Math.tan(vFov / 2) / camera.aspect
    const distH = fitH / 2 / Math.tan(vFov / 2)
    camera.position.set(0, 0, Math.max(distW, distH))
    camera.updateProjectionMatrix()
    if (mobile) {
      phone.position.set(-1.9, -2.6, 0.9); env.position.set(2.1, -2.7, 0.8); arrowMesh.position.set(1.7, 3.3, 0.6)
    } else {
      phone.position.set(-2.2, -1.75, 0.9); env.position.set(3.2, -1.6, 0.8); arrowMesh.position.set(3.0, 2.1, 0.6)
    }
    icons.forEach((o) => o.userData.base.copy(o.position))
    renderOnce()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  // ---------- interaction ----------
  const pointer = { x: 0, y: 0 }
  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  // ---------- loop ----------
  const clock = new THREE.Clock()
  let raf = 0, visible = true

  function renderOnce() { renderer.render(scene, camera) }

  function frame() {
    raf = 0
    const t = clock.getElapsedTime()
    const ty = pointer.x * 0.25 + Math.sin(t * 0.35) * 0.12
    const tx = pointer.y * 0.15
    root.rotation.y += (ty - root.rotation.y) * 0.06
    root.rotation.x += (tx - root.rotation.x) * 0.06
    tag.rotation.z = Math.sin(t * 0.6) * 0.02
    icons.forEach((o) => {
      o.position.y = o.userData.base.y + Math.sin(t * 1.1 + o.userData.phase) * 0.08
      o.rotation.y += 0.003
    })
    renderOnce()
    if (visible) raf = requestAnimationFrame(frame)
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !raf && !reducedMotion) raf = requestAnimationFrame(frame)
  })
  io.observe(canvas)

  resize()
  if (!reducedMotion) raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    window.removeEventListener('pointermove', onMove)
    scene.traverse((o) => {
      o.geometry?.dispose?.()
    })
    envTex.dispose()
    pmrem.dispose()
    renderer.dispose()
  }
}
