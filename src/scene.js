import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BoxGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color,
  ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight, LatheGeometry, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Raycaster,
  SRGBColorSpace, Scene, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Three floors of five rooms, and one tool on the roof.
const COLUMNS = 5
const FLOORS = 3
const ROOM = { width: 4, height: 3.5, depth: 4.2 }
const ORDER = [
  'lastorders', 'daylater', 'whoknows', 'hangup', 'kyberscope',
  'onhold', 'wherelost', 'halfsaved', 'pipeproof', 'upsertmany',
  'maquininha', 'pagou', 'cnpj-com-letra', 'notinha', 'stillcooking',
]
const ON_ROOF = 'midsentence'
const AMBER = 0xffb547
const MOON = 0x8db9e2
const CHALK = 0xedf2f7
const NIGHT = 0x14233a

const LOOK = {
  night: { sky: 0x0a1422, moon: 0x7fa8e0, moonPower: 0.9, sun: [-9, 13, 12], fill: 0.35, lamp: 17, ground: 0x14253a, shell: 0x35465e, exposure: 1.12, glow: 0.5 },
  day: { sky: 0xd5e2f0, moon: 0xfff1da, moonPower: 3.1, sun: [-11, 16, 13], fill: 1.5, lamp: 7, ground: 0xc3d1e0, shell: 0xf3f6fa, exposure: 1.0, glow: 0 },
}

const standard = (color, options) => new MeshStandardMaterial({ color, roughness: 0.62, ...options })
const glow = (color, power = 1.6) => new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.5 })

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const object = new Mesh(geometry, material)
  object.position.set(x, y, z)
  object.castShadow = true
  object.receiveShadow = true
  return object
}
// Rounded corners are slow to calculate, so equal boxes share one shape.
const shapes = new Map()
function box(w, h, d, material, x, y, z, radius = 0.06) {
  const key = [w, h, d, radius].join()
  if (!shapes.has(key)) shapes.set(key, new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) < 0.5 ? 2 : 3, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)))
  return mesh(shapes.get(key), material, x, y, z)
}
const breathe = () => new Promise((resolve) => setTimeout(resolve))
const cylinder = (top, bottom, h, material, x, y, z, sides = 40) =>
  mesh(new CylinderGeometry(top, bottom, h, sides), material, x, y, z)

function picture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  draw(context, width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.redraw = (next) => {
    next(context, width, height)
    texture.needsUpdate = true
  }
  return texture
}
const panel = (w, h, texture, x, y, z, light = 0.9) =>
  mesh(
    new PlaneGeometry(w, h),
    new MeshStandardMaterial({ map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: light, roughness: 0.6 }),
    x, y, z,
  )

const floorShade = picture(256, 256, (c, w, h) => {
  const shade = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2)
  shade.addColorStop(0, 'rgba(8,12,20,.75)')
  shade.addColorStop(1, 'rgba(8,12,20,0)')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
})
function contact(size, depth = size) {
  const shade = new Mesh(new PlaneGeometry(size, depth), new MeshBasicMaterial({ map: floorShade, transparent: true, depthWrite: false }))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = 0.015
  return shade
}

/* The object of each tool. Each one returns what moves. */

const objects = {
  lastorders(room) {
    // A server beside a belt. When the belt reaches the end, some orders fall.
    const dark = standard(0x1d2c44, { metalness: 0.35, roughness: 0.42 })
    room.add(box(1.15, 2.25, 1.05, dark, -1.05, 1.13, -0.35, 0.08), contact(2.6))
    const lights = []
    for (let row = 0; row < 6; row++) {
      room.add(box(0.95, 0.25, 0.06, standard(0x31445f, { metalness: 0.3 }), -1.05, 0.4 + row * 0.33, 0.19, 0.03))
      for (let i = 0; i < 3; i++) {
        const light = box(0.07, 0.07, 0.03, glow(row === 2 && i === 0 ? AMBER : 0x55d69c, 2.2), -1.38 + i * 0.13, 0.4 + row * 0.33, 0.235, 0.015)
        lights.push(light)
        room.add(light)
      }
    }
    room.add(box(2, 0.16, 0.72, standard(0x42566f, { roughness: 0.4 }), 0.72, 0.78, 0.35), box(0.12, 0.74, 0.5, dark, 0, 0.37, 0.35), box(0.12, 0.74, 0.5, dark, 1.4, 0.37, 0.35))
    const orders = [0, 1, 2, 3].map((i) => {
      const order = box(0.38, 0.38, 0.38, standard(i === 2 ? AMBER : 0xd9a86a), 0, 1.06, 0.35, 0.05)
      room.add(order)
      return order
    })
    return (t) => {
      orders.forEach((order, i) => {
        const p = (t * 0.16 + i / 4) % 1
        const fall = Math.max(0, p - 0.8) / 0.2
        order.position.set(-0.25 + Math.min(p, 0.86) * 2.2, 1.06 - fall * fall * 0.95, 0.35)
        order.rotation.z = -fall * 1.5
        order.scale.setScalar(Math.min(1, p * 9, (1 - p) * 12))
      })
      lights.forEach((light, i) => (light.material.emissiveIntensity = Math.sin(t * 3 + i * 2.1) > -0.3 ? 2.4 : 0.2))
    }
  },

  daylater(room) {
    const face = mesh(new CylinderGeometry(0.98, 0.98, 0.12, 64), standard(CHALK, { roughness: 0.4 }), 0.42, 1.72, -1.2)
    face.rotation.x = Math.PI / 2
    const rim = mesh(new TorusGeometry(1, 0.085, 20, 80), standard(0x22334d, { metalness: 0.5, roughness: 0.3 }), 0.42, 1.72, -1.15)
    room.add(face, rim)
    const ink = standard(NIGHT)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const mark = box(0.05, i % 3 ? 0.1 : 0.19, 0.03, ink, 0.42 + Math.sin(a) * 0.8, 1.72 + Math.cos(a) * 0.8, -1.12, 0.01)
      mark.rotation.z = -a
      room.add(mark)
    }
    const hand = (w, l, material, z) => {
      const pivot = new Group()
      pivot.position.set(0.42, 1.72, z)
      pivot.add(box(w, l, 0.04, material, 0, l / 2 - 0.08, 0, 0.02))
      room.add(pivot)
      return pivot
    }
    const hour = hand(0.09, 0.56, ink, -1.08)
    const minute = hand(0.065, 0.82, glow(AMBER, 0.55), -1.04)
    room.add(cylinder(0.32, 0.32, 0.5, standard(0x22334d), 0.42, 0.25, -1.15))
    let day = 0
    const draw = (number) => (c, w, h) => {
      c.fillStyle = '#edf2f7'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffb547'
      c.fillRect(0, 0, w, h * 0.24)
      c.fillStyle = '#0c1626'
      c.font = `500 ${h * 0.5}px Unbounded`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(number, w / 2, h * 0.64)
    }
    const page = picture(256, 256, draw(24))
    const calendar = new Group()
    calendar.add(box(0.98, 1, 0.12, standard(CHALK), 0, 0.5, 0, 0.05), panel(0.92, 0.94, page, 0, 0.5, 0.065, 0.12))
    calendar.position.set(-1.05, 0.62, 0.15)
    calendar.rotation.set(-0.12, 0.22, 0)
    room.add(calendar, box(1.35, 0.62, 0.95, standard(0x8f6843), -1.05, 0.31, 0.1), contact(3.4))
    return (t) => {
      minute.rotation.z = -t * 1.7
      hour.rotation.z = -t * 0.142 - 1
      const next = Math.floor((t * 1.7) / (Math.PI * 2)) % 31
      if (next !== day) page.redraw(draw(((23 + (day = next)) % 31) + 1))
    }
  },

  whoknows(room) {
    // An ID card under a magnifying glass, on an inclined table.
    const card = picture(640, 400, (c, w, h) => {
      c.fillStyle = '#edf2f7'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#8db9e2'
      c.fillRect(0, 0, w, 74)
      c.fillStyle = '#c4d3e4'
      c.fillRect(44, 118, 160, 200)
      c.fillStyle = '#5f7896'
      c.beginPath()
      c.arc(124, 190, 40, 0, 7)
      c.fill()
      c.beginPath()
      c.ellipse(124, 318, 68, 76, 0, Math.PI, 0)
      c.fill()
      c.fillStyle = '#b4c1d0'
      c.fillRect(244, 124, 300, 22)
      c.fillRect(244, 166, 220, 22)
      c.fillStyle = '#0c1626'
      c.font = '500 44px "JetBrains Mono"'
      c.fillText('123.456.789-09', 244, 268)
      c.fillStyle = '#b4c1d0'
      c.fillRect(244, 298, 260, 22)
    })
    const table = new Group()
    table.add(box(2.9, 0.14, 1.9, standard(0x9a7048), 0, 0, 0, 0.05))
    const sheet = panel(2.25, 1.4, card, 0, 0.082, 0, 0.12)
    sheet.rotation.x = -Math.PI / 2
    table.add(sheet)
    table.position.set(0, 0.98, -0.05)
    table.rotation.x = 0.56
    const glass = new Group()
    const ring = mesh(new TorusGeometry(0.47, 0.075, 20, 64), glow(AMBER, 0.45))
    const lens = mesh(new CylinderGeometry(0.45, 0.45, 0.03, 48), new MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.26, roughness: 0.05 }))
    lens.rotation.x = Math.PI / 2
    lens.castShadow = false
    const handle = mesh(new CapsuleGeometry(0.085, 0.62, 6, 16), standard(0x22334d), 0.62, -0.62, 0)
    handle.rotation.z = Math.PI / 4
    glass.add(ring, lens, handle)
    glass.rotation.x = -Math.PI / 2
    table.add(glass)
    room.add(table, contact(3.6))
    for (const x of [-1.1, 1.1]) room.add(box(0.12, 0.95, 0.9, standard(0x22334d), x, 0.46, -0.1))
    return (t) => glass.position.set(0.42 + Math.sin(t * 0.7) * 0.5, 0.38, 0.12 + Math.cos(t * 0.95) * 0.14)
  },

  hangup(room) {
    // An orelhão, the Brazilian phone booth, with the handset off the hook.
    const profile = []
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI * 0.76
      profile.push(new Vector2(Math.sin(a) * 1.12 + 0.001, Math.cos(a) * 1.22))
    }
    const shell = mesh(new LatheGeometry(profile, 60, Math.PI * 0.32, Math.PI * 1.36), standard(0xf47b20, { side: DoubleSide, roughness: 0.32 }), 0, 1.7, -0.1)
    room.add(shell, cylinder(0.09, 0.11, 2.1, standard(0x2b3d56, { metalness: 0.5 }), 0, 1.05, -1.05), contact(3))
    const phone = standard(0x2f6fa8, { roughness: 0.4 })
    room.add(box(0.72, 0.95, 0.34, phone, 0, 1.62, -0.62, 0.08), box(0.46, 0.2, 0.05, glow(0xbfe3ff, 0.8), 0, 1.93, -0.43, 0.02))
    for (let i = 0; i < 9; i++) room.add(box(0.1, 0.085, 0.05, standard(CHALK), -0.15 + (i % 3) * 0.15, 1.7 - Math.floor(i / 3) * 0.13, -0.43, 0.02))
    const swing = new Group()
    swing.position.set(0.34, 1.35, -0.3)
    const curl = []
    for (let i = 0; i <= 90; i++) curl.push(new Vector3(Math.cos(i * 0.75) * 0.045, -i * 0.0085, Math.sin(i * 0.75) * 0.045))
    swing.add(mesh(new TubeGeometry(new CatmullRomCurve3(curl), 260, 0.016, 6), standard(0x18263b)))
    const handset = new Group()
    handset.add(mesh(new CapsuleGeometry(0.07, 0.44, 6, 16), standard(0x18263b)), box(0.2, 0.17, 0.22, standard(0x18263b), 0, 0.27, 0.07), box(0.2, 0.17, 0.22, standard(0x18263b), 0, -0.27, 0.07))
    handset.position.y = -0.78
    handset.rotation.set(0.1, -0.5, Math.PI)
    swing.add(handset)
    room.add(swing)
    return (t) => {
      swing.rotation.z = Math.sin(t * 1.9) * 0.24
      swing.rotation.x = Math.cos(t * 1.3) * 0.07
    }
  },

  kyberscope(room) {
    const steel = standard(0xc9d7e6, { metalness: 0.75, roughness: 0.25 })
    room.add(cylinder(0.75, 0.9, 0.42, standard(0x2b3d56), 0, 0.21, -0.1), contact(3.2))
    const lock = new Group()
    lock.add(box(1.15, 0.95, 0.5, standard(AMBER, { metalness: 0.35, roughness: 0.3 }), 0, 0, 0, 0.14))
    const arch = mesh(new TorusGeometry(0.37, 0.095, 18, 40, Math.PI), steel, 0, 0.62, 0)
    lock.add(arch, cylinder(0.095, 0.095, 0.3, steel, -0.37, 0.5, 0), cylinder(0.095, 0.095, 0.3, steel, 0.37, 0.5, 0))
    const key = standard(NIGHT)
    const hole = cylinder(0.12, 0.12, 0.06, key, 0, 0.08, 0.24)
    hole.rotation.x = Math.PI / 2
    lock.add(hole, box(0.09, 0.28, 0.06, key, 0, -0.1, 0.24, 0.02))
    lock.position.set(0, 1.22, -0.1)
    room.add(lock)
    // A lattice of points around it, which is what ML-KEM is built on.
    const lattice = new Group()
    lattice.position.set(0, 1.4, -0.1)
    const dots = []
    for (let ring = 0; ring < 3; ring++) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + ring * 0.2
        const dot = mesh(new SphereGeometry(0.038, 12, 12), glow(ring === 1 ? AMBER : MOON, 1.7), Math.cos(a) * 1.3, (ring - 1) * 0.42, Math.sin(a) * 1.05)
        dot.castShadow = false
        dots.push(dot)
        lattice.add(dot)
      }
    }
    room.add(lattice)
    return (t) => {
      lattice.rotation.y = t * 0.32
      lock.rotation.y = Math.sin(t * 0.6) * 0.28
      lock.position.y = 1.22 + Math.sin(t * 1.2) * 0.035
    }
  },

  onhold(room) {
    // A screen that never stops loading, and somebody's empty chair.
    const dark = standard(0x18263b, { roughness: 0.35 })
    room.add(box(2.5, 0.1, 1.05, standard(0x9a7048), 0.15, 1, -0.55), contact(3.6))
    for (const x of [-0.95, 1.25]) room.add(box(0.09, 0.98, 0.85, dark, x, 0.49, -0.55))
    room.add(box(1.75, 1.15, 0.09, dark, 0.15, 1.86, -0.72, 0.05), box(0.12, 0.3, 0.1, dark, 0.15, 1.2, -0.75), box(0.6, 0.05, 0.36, dark, 0.15, 1.07, -0.7))
    room.add(box(1.62, 1.02, 0.02, standard(0x0c1626, { emissive: 0x17304f, emissiveIntensity: 1 }), 0.15, 1.86, -0.67, 0.01))
    const dots = [...Array(10)].map((_, i) => {
      const a = (i / 10) * Math.PI * 2
      const dot = mesh(new SphereGeometry(0.052, 14, 14), glow(AMBER, 1), 0.15 + Math.sin(a) * 0.3, 1.86 + Math.cos(a) * 0.3, -0.63)
      dot.castShadow = false
      room.add(dot)
      return dot
    })
    const chair = new Group()
    const seat = standard(0x2f6fa8, { roughness: 0.8 })
    chair.add(box(0.72, 0.12, 0.66, seat, 0, 0.58, 0, 0.05), box(0.68, 0.72, 0.1, seat, 0, 1.02, 0.34, 0.05), cylinder(0.04, 0.04, 0.5, dark, 0, 0.32, 0))
    for (let i = 0; i < 5; i++) {
      const foot = box(0.36, 0.05, 0.07, dark, Math.cos(i * 1.257) * 0.18, 0.08, Math.sin(i * 1.257) * 0.18, 0.02)
      foot.rotation.y = -i * 1.257
      chair.add(foot)
    }
    chair.position.set(-0.95, 0, 0.75)
    room.add(chair)
    return (t) => {
      dots.forEach((dot, i) => {
        const p = (((t * 0.9 - i / 10) % 1) + 1) % 1
        dot.material.emissiveIntensity = 0.12 + (1 - p) ** 2 * 2.8
        dot.scale.setScalar(0.72 + (1 - p) * 0.5)
      })
      chair.rotation.y = 0.7 + Math.sin(t * 0.5) * 0.22
    }
  },

  wherelost(room) {
    // A baggage carousel. One of the bags goes around with no name.
    const metal = standard(0x31445f, { metalness: 0.45, roughness: 0.4 })
    room.add(cylinder(1.55, 1.6, 0.42, metal, 0, 0.21, -0.2, 64), cylinder(1.5, 1.5, 0.05, standard(0x141d2b, { roughness: 0.9 }), 0, 0.44, -0.2, 64), contact(4.4))
    room.add(cylinder(0.42, 0.62, 0.5, metal, 0, 0.68, -0.2, 48), cylinder(0.07, 0.07, 1.3, metal, 0, 1.5, -0.2, 20))
    const sign = picture(512, 256, (c, w, h) => {
      c.fillStyle = '#0c1626'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffb547'
      c.font = '700 62px "JetBrains Mono"'
      c.textBaseline = 'middle'
      c.fillText('req-ana', 40, 78)
      c.fillStyle = '#edf2f7'
      c.fillText('req-???', 40, 176)
    })
    room.add(box(1.7, 0.9, 0.12, standard(NIGHT), 0, 2.42, -0.2, 0.05), panel(1.56, 0.78, sign, 0, 2.42, -0.13, 0.9))
    const belt = new Group()
    belt.position.set(0, 0.47, -0.2)
    const bags = [[0x2f6fa8, 'ana'], [AMBER, 'bia'], [0xd9e3ee, '?'], [0xe0703a, 'caio'], [0x5f9e7a, '?']]
    bags.forEach(([color, name], i) => {
      const a = (i / bags.length) * Math.PI * 2
      const bag = new Group()
      const dark = standard(0x1a2536)
      bag.add(box(0.74, 0.62, 0.32, standard(color, { roughness: 0.45 }), 0, 0.33, 0, 0.09), box(0.3, 0.06, 0.07, dark, 0, 0.74, 0, 0.02))
      for (const x of [-0.13, 0.13]) bag.add(box(0.05, 0.13, 0.06, dark, x, 0.68, 0, 0.01))
      for (const x of [-0.24, 0.24]) bag.add(box(0.05, 0.63, 0.335, dark, x, 0.33, 0, 0.01))
      const tag = picture(160, 96, (c, w, h) => {
        c.fillStyle = name === '?' ? '#ffb547' : '#ffffff'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#0c1626'
        c.font = '600 52px Unbounded'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(name, w / 2, h / 2 + 2, w - 18)
      })
      bag.add(panel(0.38, 0.23, tag, 0, 0.33, 0.175, 0.25))
      bag.position.set(Math.sin(a) * 1.08, 0, Math.cos(a) * 1.08)
      bag.rotation.y = a
      belt.add(bag)
    })
    room.add(belt)
    return (t) => (belt.rotation.y = t * 0.34)
  },

  halfsaved(room) {
    // A floppy disk. One half is saved, and the other one is undone piece by piece.
    const body = standard(0x2f6fa8, { roughness: 0.42 })
    const disk = new Group()
    disk.add(box(1.02, 2.04, 0.2, body, -0.51, 0, 0, 0.05))
    disk.add(box(0.5, 0.6, 0.05, standard(0xc3cfdc, { metalness: 0.6, roughness: 0.3 }), -0.28, 0.68, 0.1, 0.02))
    disk.add(box(0.13, 0.42, 0.06, standard(0x1c3f63), -0.36, 0.68, 0.11, 0.02))
    const label = picture(256, 256, (c, w, h) => {
      c.fillStyle = '#edf2f7'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffb547'
      c.fillRect(0, 0, w, 44)
      c.fillStyle = '#9fb2c8'
      for (let i = 0; i < 4; i++) c.fillRect(28, 84 + i * 40, 228, 9)
    })
    disk.add(panel(0.78, 0.92, label, -0.39, -0.46, 0.106, 0.14))
    const pieces = []
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 8; y++) {
        const color = y < 4 && y > 0 && x < 3 ? 0xedf2f7 : y > 4 && y < 7 && x < 2 ? 0xc3cfdc : 0x2f6fa8
        const piece = box(0.245, 0.245, 0.2, standard(color, { roughness: 0.45 }), 0, 0, 0, 0.02)
        pieces.push({ piece, x: 0.13 + x * 0.255, y: -0.893 + y * 0.255, late: (x * 1.7 + ((y * 5) % 8)) / 13 })
        disk.add(piece)
      }
    }
    disk.position.set(0, 1.62, -0.45)
    disk.rotation.set(-0.06, -0.16, 0)
    room.add(disk, box(2.5, 0.5, 1.1, standard(0x9a7048), 0, 0.25, -0.45, 0.06), contact(4))
    return (t) => {
      const p = (t * 0.13) % 1
      for (const { piece, x, y, late } of pieces) {
        const go = Math.min(1, Math.max(0, (p - 0.2 - (1 - late) * 0.34) / 0.16))
        const back = Math.min(1, Math.max(0, (p - 0.88 - late * 0.06) / 0.06))
        const away = back > 0 ? 1 - back : go
        piece.position.set(x + away * 0.5, y + away * away * 0.75, away * 0.35)
        piece.rotation.set(away * 1.4, away * 1.9, 0)
        piece.scale.setScalar(Math.max(0.001, 1 - away))
      }
    }
  },

  pipeproof(room) {
    // A pipe with a cut in the middle. A few balls get across, and the others fall.
    const metal = standard(0x4b617c, { metalness: 0.6, roughness: 0.32 })
    const glass = new MeshStandardMaterial({ color: 0xa9cdf0, transparent: true, opacity: 0.26, roughness: 0.08, side: DoubleSide, depthWrite: false })
    const pipe = (from, to) => {
      const tube = mesh(new CylinderGeometry(0.33, 0.33, to - from, 40, 1, true), glass, (from + to) / 2, 1.72, -0.45)
      tube.rotation.z = Math.PI / 2
      tube.castShadow = false
      room.add(tube)
      for (const x of [from, to]) {
        const ring = mesh(new TorusGeometry(0.35, 0.065, 16, 40), metal, x, 1.72, -0.45)
        ring.rotation.y = Math.PI / 2
        room.add(ring)
      }
    }
    pipe(-1.82, -0.1)
    pipe(0.72, 1.82)
    for (const x of [-1.2, 1.3]) room.add(box(0.14, 1.36, 0.14, metal, x, 0.7, -0.45, 0.02), box(0.7, 0.08, 0.6, metal, x, 0.05, -0.45, 0.02))
    room.add(contact(4))
    const amber = standard(AMBER, { roughness: 0.35 })
    const ball = new SphereGeometry(0.17, 24, 18)
    for (const [x, y, z] of [[0.05, 0.17, -0.3], [0.42, 0.17, -0.55], [0.36, 0.17, -0.12], [0.72, 0.17, -0.3], [0.32, 0.44, -0.33], [-0.2, 0.17, 0.1], [0.62, 0.17, 0.2]]) room.add(mesh(ball, amber, x, y, z))
    const balls = [...Array(8)].map(() => {
      const one = mesh(ball, amber)
      room.add(one)
      return one
    })
    return (t) => {
      balls.forEach((one, i) => {
        const p = (((t * 0.2 - i / 8) % 1) + 1) % 1
        const across = i < 2
        if (across || p < 0.5) one.position.set(-1.75 + p * (across ? 3.5 : 3.6), 1.66, -0.45)
        else {
          const fall = (p - 0.5) / 0.5
          one.position.set(0.05 + Math.min(fall, 0.42) * 0.75, Math.max(0.3, 1.66 - fall * fall * 8), -0.45 + fall * 0.12)
        }
        one.scale.setScalar(Math.max(0.001, Math.min(1, p * 14, across ? (1 - p) * 14 : (0.98 - p) * 5)))
      })
    }
  },

  upsertmany(room) {
    const disk = (color, x, y, z) => {
      const group = new Group()
      group.add(cylinder(0.56, 0.56, 0.36, standard(color, { roughness: 0.35 }), 0, 0, 0, 56), cylinder(0.565, 0.565, 0.035, glow(MOON, 0.6), 0, -0.1, 0, 56))
      group.position.set(x, y, z)
      room.add(group)
      return group
    }
    for (let i = 0; i < 4; i++) disk(0x3c5a80, -0.62, 0.2 + i * 0.41, -0.35)
    const old = [0, 1].map((i) => disk(0x3c5a80, 0.84, 0.2 + i * 0.41, -0.2))
    const fresh = [2, 3].map((i) => disk(AMBER, 0.84, 0.2 + i * 0.41, -0.2))
    room.add(contact(4))
    return (t) => {
      const p = (t * 0.22) % 1
      fresh.forEach((d, i) => {
        const q = Math.min(1, Math.max(0, (p - 0.08 - i * 0.12) / 0.2))
        const land = 1 - (1 - q) ** 3
        const leave = Math.min(1, Math.max(0, (p - 0.9) / 0.1))
        d.position.y = 0.2 + (i + 2) * 0.41 + (1 - land) * 1.5
        d.scale.setScalar(Math.max(0.001, Math.min(1, q * 6) * (1 - leave)))
      })
      const push = p > 0.26 && p < 0.34 ? Math.sin(((p - 0.26) / 0.08) * Math.PI) * 0.04 : 0
      old[1].position.y = 0.61 - push
    }
  },

  maquininha(room) {
    const body = new Group()
    body.add(box(1.25, 2.05, 0.42, standard(CHALK, { roughness: 0.35 }), 0, 0, 0, 0.16))
    const screen = picture(400, 260, (c, w, h) => {
      c.fillStyle = '#12233b'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#5fdca6'
      c.font = '600 34px Onest'
      c.fillText('Aprovado', 34, 84)
      c.fillStyle = '#edf2f7'
      c.font = '500 62px Unbounded'
      c.fillText('49,90', 32, 172)
    })
    body.add(panel(1.02, 0.66, screen, 0, 0.52, 0.215, 1.1))
    for (let i = 0; i < 12; i++) {
      const color = i === 9 ? 0xe86a5c : i === 10 ? AMBER : i === 11 ? 0x3fbf86 : 0xc4d1df
      body.add(box(0.27, 0.19, 0.08, standard(color, { roughness: 0.45 }), -0.33 + (i % 3) * 0.33, 0.02 - Math.floor(i / 3) * 0.25, 0.22, 0.04))
    }
    body.add(box(0.95, 0.05, 0.12, standard(NIGHT), 0, 1.0, 0.02, 0.02))
    const receipt = picture(256, 384, (c, w, h) => {
      c.fillStyle = '#fbfcfd'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#0c1626'
      c.font = '700 30px "JetBrains Mono"'
      c.fillText('PIX 49,90', 28, 60)
      c.fillStyle = '#9aa8b8'
      for (let i = 0; i < 6; i++) c.fillRect(28, 96 + i * 40, i % 2 ? 140 : 196, 12)
    })
    const paper = panel(0.8, 1.2, receipt, 0, 1.3, 0.03, 0.2)
    paper.material.side = DoubleSide
    paper.geometry.translate(0, 0.6, 0)
    body.add(paper)
    body.position.set(0, 1.32, 0)
    body.rotation.set(-0.3, -0.24, 0)
    room.add(body, box(1.9, 0.34, 1.35, standard(0x9a7048), 0, 0.17, -0.05), contact(3.4))
    return (t) => {
      const p = (t * 0.2) % 1
      const out = p < 0.55 ? Math.floor((p / 0.55) * 14) / 14 : p < 0.9 ? 1 : 1 - (p - 0.9) / 0.1
      paper.scale.y = Math.max(0.02, out * 0.72)
      paper.position.y = 1
    }
  },

  pagou(room) {
    // The notice arrives twice, and only the first one passes the gate.
    const envelope = (color) => {
      const group = new Group()
      group.add(box(0.82, 0.54, 0.07, standard(color, { roughness: 0.5 }), 0, 0, 0, 0.03))
      const fold = standard(color === AMBER ? 0xd8902a : 0xb9c7d6)
      for (const side of [-1, 1]) {
        const line = box(0.47, 0.022, 0.02, fold, side * 0.19, 0.1, 0.04, 0.008)
        line.rotation.z = side * 0.62
        group.add(line)
      }
      room.add(group)
      return group
    }
    const dark = standard(0x22334d, { metalness: 0.3, roughness: 0.4 })
    room.add(box(3.3, 0.16, 0.8, standard(0x42566f, { roughness: 0.4 }), 0, 0.82, 0), box(0.16, 0.8, 0.6, dark, -1.3, 0.4, 0), box(0.16, 0.8, 0.6, dark, 1.3, 0.4, 0), contact(3.8))
    room.add(box(0.24, 1.5, 1, standard(0x2f6fa8, { roughness: 0.4 }), 0.25, 1.63, 0, 0.06))
    const lamp = mesh(new SphereGeometry(0.15, 24, 24), glow(0x55d69c, 2), 0.25, 2.48, 0)
    room.add(lamp)
    const first = envelope(CHALK)
    const second = envelope(AMBER)
    const green = new Color(0x55d69c)
    const amber = new Color(AMBER)
    return (t) => {
      const p = (t * 0.19) % 1
      const a = Math.min(1, p / 0.45)
      first.position.set(-1.45 + a * 2.85, 1.22, 0)
      first.visible = a < 1 && !(first.position.x > -0.1 && first.position.x < 0.6)
      const b = Math.min(1, Math.max(0, (p - 0.38) / 0.22))
      const drop = Math.min(1, Math.max(0, (p - 0.68) / 0.16))
      second.visible = p > 0.38 && drop < 1
      second.position.set(-1.45 + b * 1.05 - drop * 0.3, 1.22 - drop * drop * 0.9, drop * 0.75)
      second.rotation.z = drop * 0.8
      const blocked = p > 0.52 && p < 0.88
      lamp.material.color.copy(blocked ? amber : green)
      lamp.material.emissive.copy(blocked ? amber : green)
    }
  },

  'cnpj-com-letra'(room) {
    // A departures board that changes from an old number to a new one.
    const before = '12.034.345/0001-35'
    const after = '12.ABC.345/01DE-35'
    let shown = ''
    const write = (text) => (c, w, h) => {
      c.fillStyle = '#0c1626'
      c.fillRect(0, 0, w, h)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '700 74px "JetBrains Mono"'
      const lines = [text.slice(0, 6), text.slice(6, 11), text.slice(11)]
      lines.forEach((line, row) =>
        [...line].forEach((letter, i) => {
          const x = 44 + i * 82
          const y = 34 + row * 138
          c.fillStyle = '#1f3350'
          c.beginPath()
          c.roundRect(x, y, 74, 118, 10)
          c.fill()
          c.fillStyle = /[A-Z]/.test(letter) ? '#ffb547' : '#edf2f7'
          c.fillText(letter, x + 37, y + 62)
          c.fillStyle = '#0c1626'
          c.fillRect(x, y + 58, 74, 3)
        }),
      )
    }
    const board = picture(660, 450, write(before))
    room.add(box(2.95, 2.1, 0.22, standard(0x22334d, { metalness: 0.35, roughness: 0.4 }), 0, 1.72, -0.6, 0.09), panel(2.7, 1.84, board, 0, 1.72, -0.48, 0.75))
    for (const x of [-1.05, 1.05]) room.add(box(0.12, 0.75, 0.12, standard(0x22334d), x, 0.35, -0.6), box(0.5, 0.07, 0.75, standard(0x22334d), x, 0.035, -0.6))
    room.add(contact(3.8))
    const symbols = '0A3F7K9ZB5'
    return (t) => {
      const p = (t * 0.17) % 1
      const text = [...before]
        .map((from, i) => {
          const to = after[i]
          if (from === to) return from
          const start = 0.3 + i * 0.012
          if (p < start || p > 0.96) return from
          if (p < start + 0.07) return symbols[Math.floor(t * 18 + i * 3) % symbols.length]
          return to
        })
        .join('')
      if (text !== shown) board.redraw(write((shown = text)))
    }
  },

  notinha(room) {
    // Two copies of an invoice: the white one, and the pink one that the system may never get.
    const printer = new Group()
    const gray = standard(0xdde6ef, { roughness: 0.4 })
    printer.add(box(1.75, 0.82, 1.2, gray, 0, 0.41, 0, 0.12), box(1.4, 0.07, 0.1, standard(NIGHT), 0, 0.6, 0.57, 0.02), box(1.2, 0.09, 0.7, standard(0xb9c7d6), 0, 0.86, -0.15, 0.04))
    printer.add(box(0.12, 0.08, 0.04, glow(0x55d69c, 2), 0.66, 0.35, 0.6, 0.02))
    printer.position.set(0, 0.74, -0.55)
    room.add(printer, box(2.4, 0.74, 1.5, standard(0x9a7048), 0, 0.37, -0.5), contact(4))
    const invoice = (paper, ink) =>
      picture(256, 340, (c, w, h) => {
        c.fillStyle = paper
        c.fillRect(0, 0, w, h)
        c.fillStyle = ink
        c.font = '600 38px Unbounded'
        c.fillText('NFS-e', 26, 62)
        for (let i = 0; i < 6; i++) c.fillRect(26, 96 + i * 34, i % 3 === 2 ? 110 : 200, 9)
      })
    const sheets = [invoice('#ffffff', '#23395a'), invoice('#ffc9d6', '#a03a55')].map((map, i) => {
      const sheet = panel(0.84, 1.12, map, 0, 0, 0, 0.16)
      sheet.material.side = DoubleSide
      room.add(sheet)
      return { sheet, x: i ? 0.56 : -0.56 }
    })
    return (t) => {
      const p = (t * 0.18) % 1
      sheets.forEach(({ sheet, x }, i) => {
        const q = Math.min(1, Math.max(0, (p - i * 0.28) / 0.24))
        const ease = 1 - (1 - q) ** 3
        const gone = i ? Math.min(1, Math.max(0, (p - 0.72) / 0.12)) : Math.min(1, Math.max(0, (p - 0.92) / 0.08))
        sheet.position.set(x * ease, 1.36 + ease * 0.75 + gone * (i ? 0.5 : 0), 0.08 + ease * 0.42)
        sheet.rotation.set(-1.2 + ease * 1.12, x * 0.32, -x * 0.12 * ease)
        sheet.scale.setScalar(Math.max(0.001, Math.min(1, q * 5) * (1 - gone)))
      })
    }
  },

  stillcooking(room) {
    // The pots boil, the table is set, and the customer has left.
    room.position.x = 0.32
    const steel = standard(0xc9d7e6, { metalness: 0.6, roughness: 0.3 })
    const dark = standard(0x18263b, { metalness: 0.4, roughness: 0.35 })
    room.add(box(1.75, 1.05, 0.95, standard(0xdfe7f0, { roughness: 0.4 }), -0.85, 0.53, -1, 0.06), box(1.8, 0.07, 1, dark, -0.85, 1.08, -1, 0.03), contact(4.2))
    room.add(box(1.15, 0.55, 0.04, glow(0xff9d3b, 0.8), -0.85, 0.52, -0.52, 0.04), box(1.25, 0.05, 0.08, steel, -0.85, 0.88, -0.49, 0.02))
    for (let i = 0; i < 4; i++) {
      const knob = cylinder(0.05, 0.05, 0.05, dark, -1.4 + i * 0.37, 0.99, -0.52, 20)
      knob.rotation.x = Math.PI / 2
      room.add(knob)
    }
    room.add(box(1.5, 0.4, 0.75, steel, -0.85, 2.75, -1.1, 0.08), box(0.5, 0.5, 0.4, steel, -0.85, 3.1, -1.2, 0.04))
    const flames = []
    const pot = (x, size, color) => {
      const group = new Group()
      const body = standard(color, { metalness: 0.25, roughness: 0.35 })
      group.add(cylinder(size, size * 0.94, size * 1.15, body, 0, size * 0.6, 0))
      for (const side of [-1, 1]) group.add(box(size * 0.35, 0.05, 0.1, dark, side * size * 1.1, size * 0.85, 0, 0.02))
      const lid = new Group()
      lid.add(cylinder(size * 0.92, size * 1.04, 0.06, body, 0, 0.03, 0), mesh(new SphereGeometry(0.05, 16, 16), dark, 0, 0.1, 0))
      lid.position.y = size * 1.18
      group.add(lid)
      group.position.set(x, 1.17, -1)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const flame = mesh(new ConeGeometry(0.035, 0.11, 10), glow(AMBER, 2.4), x + Math.cos(a) * size * 0.8, 1.15, -1 + Math.sin(a) * size * 0.8)
        flame.castShadow = false
        flames.push(flame)
        room.add(flame)
      }
      room.add(group)
      return lid
    }
    const lids = [pot(-1.25, 0.3, AMBER), pot(-0.42, 0.24, 0x2f6fa8)]
    const steam = [...Array(9)].map((_, i) => {
      const puff = mesh(new SphereGeometry(0.13, 14, 12), new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 1, depthWrite: false }))
      puff.castShadow = puff.receiveShadow = false
      room.add(puff)
      return { puff, x: i % 2 ? -0.42 : -1.25, phase: i / 9 }
    })
    const cloth = standard(CHALK, { roughness: 0.85 })
    room.add(cylinder(0.62, 0.62, 0.06, cloth, 0.95, 0.92, 0.25, 48), cylinder(0.05, 0.05, 0.9, dark, 0.95, 0.45, 0.25, 16), cylinder(0.3, 0.34, 0.05, dark, 0.95, 0.03, 0.25))
    room.add(cylinder(0.27, 0.2, 0.035, standard(0x8db9e2, { roughness: 0.3 }), 0.95, 0.97, 0.3), cylinder(0.06, 0.05, 0.2, steel, 1.28, 1.05, 0.08, 20))
    for (const x of [0.59, 1.31]) room.add(box(0.03, 0.02, 0.3, steel, x, 0.96, 0.32, 0.008))
    // Pushed back, as when somebody leaves in a hurry.
    const chair = new Group()
    const seat = standard(0xe0703a, { roughness: 0.8 })
    chair.add(box(0.5, 0.07, 0.48, seat, 0, 0.55, 0, 0.03), box(0.5, 0.6, 0.06, seat, 0, 0.92, -0.22, 0.03))
    for (const x of [-0.2, 0.2]) for (const z of [-0.19, 0.19]) chair.add(box(0.05, 0.55, 0.05, dark, x, 0.27, z, 0.015))
    chair.position.set(1.42, 0, -0.75)
    chair.rotation.y = -0.75
    room.add(chair)
    const cat = new Group()
    const fur = standard(0x2a2f3a, { roughness: 0.9 })
    cat.add(mesh(new CapsuleGeometry(0.13, 0.2, 6, 16), fur, 0, 0.2, 0), mesh(new SphereGeometry(0.12, 20, 20), fur, 0, 0.47, 0.05))
    for (const x of [-0.065, 0.065]) cat.add(mesh(new ConeGeometry(0.045, 0.1, 12), fur, x, 0.6, 0.04), mesh(new SphereGeometry(0.017, 10, 10), glow(AMBER, 2), x * 0.7, 0.49, 0.16))
    const tail = new Group()
    const curve = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.18, 0.02, 0.04), new Vector3(0.3, 0.14, 0.03), new Vector3(0.3, 0.3, 0)])
    tail.add(mesh(new TubeGeometry(curve, 24, 0.032, 10), fur))
    tail.position.set(0.06, 0.08, -0.05)
    cat.add(tail)
    cat.position.set(-0.2, 0, 0.95)
    cat.rotation.y = 0.3
    room.add(cat)
    return (t) => {
      tail.rotation.y = Math.sin(t * 1.4) * 0.35
      lids.forEach((lid, i) => {
        lid.rotation.z = Math.sin(t * 17 + i * 2) * 0.035
        lid.rotation.x = Math.cos(t * 13 + i) * 0.03
      })
      flames.forEach((flame, i) => flame.scale.setScalar(0.85 + Math.sin(t * 9 + i * 1.7) * 0.25))
      steam.forEach(({ puff, x, phase }) => {
        const p = (t * 0.22 + phase) % 1
        puff.position.set(x + Math.sin(t * 0.9 + phase * 20) * 0.1 * p, 1.65 + p * 0.95, -0.9)
        puff.scale.setScalar(0.5 + p * 1.3)
        puff.material.opacity = Math.sin(p * Math.PI) * 0.34
      })
    }
  },

  // A sign that writes a sentence, stops in the middle of it, and says that all went well.
  midsentence(room) {
    const steel = standard(0x31445f, { metalness: 0.4, roughness: 0.4 })
    const lines = ['The report is ready.', 'Do not publ']
    const whole = lines.join('').length
    const write = (letters, hasCursor) => (c, w, h) => {
      c.fillStyle = '#0a1220'
      c.fillRect(0, 0, w, h)
      c.font = '500 104px Onest'
      c.textBaseline = 'middle'
      let left = letters
      let end = [70, 118]
      lines.forEach((line, i) => {
        if (i && left <= 0) return
        const part = line.slice(0, Math.max(0, left))
        left -= line.length
        c.fillStyle = i ? '#ffb547' : '#edf2f7'
        c.fillText(part, 70, 118 + i * 136)
        end = [70 + c.measureText(part).width, 118 + i * 136]
      })
      if (hasCursor) {
        c.fillStyle = '#ffb547'
        c.fillRect(end[0] + 14, end[1] - 54, 12, 104)
      }
      if (letters < whole) return
      c.fillStyle = '#7fe0a3'
      c.beginPath()
      c.arc(w - 330, 256, 17, 0, Math.PI * 2)
      c.fill()
      c.font = '700 66px "JetBrains Mono"'
      c.fillText('200 OK', w - 290, 258)
    }
    const text = picture(1160, 372, write(whole, true))
    room.add(box(5.3, 1.78, 0.22, steel, 0, 1.2, 0, 0.08), panel(5.08, 1.63, text, 0, 1.2, 0.12, 1.15), contact(5.6, 2.4))
    for (const x of [-1.9, 1.9]) {
      room.add(box(0.14, 0.5, 0.14, steel, x, 0.22, 0, 0.03), box(0.5, 0.07, 0.9, steel, x, 0.035, 0, 0.03))
      room.add(box(0.08, 0.08, 0.75, steel, x, 2.16, 0.3, 0.02), box(0.42, 0.09, 0.2, glow(0xffcf8a, 1.4), x, 2.13, 0.68, 0.03))
    }
    let known = ''
    return (t) => {
      const now = t % 9
      const letters = Math.min(whole, Math.floor(now * 9))
      const hasCursor = letters < whole || now % 1 < 0.55
      const state = `${letters} ${hasCursor}`
      if (state === known) return
      known = state
      text.redraw(write(letters, hasCursor))
    }
  },
}

function plant(x, y, z, size) {
  const leaf = standard(0x2f6b3c, { roughness: 0.9 })
  const bush = mesh(new SphereGeometry(size, 22, 16), leaf, x, y + size * 1.55, z)
  bush.scale.y = 0.92
  return [cylinder(size * 0.62, size * 0.48, size * 0.95, standard(0x33465f), x, y + size * 0.47, z, 24), bush]
}

export async function createScene(canvas, { still = false, onSelect = () => {} } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still, failIfMajorPerformanceCaveat: true })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.background = new Color()
  scene.fog = new Fog(0, 44, 84)
  const camera = new PerspectiveCamera(24, 1, 1, 120)

  const ambient = new AmbientLight(0xffffff, 0.2)
  const hemisphere = new HemisphereLight(0xaecbf0, 0x26313f, 0.4)
  const sun = new DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -8, near: 1, far: 56 })
  sun.shadow.normalBias = 0.04
  sun.shadow.radius = 4
  scene.add(ambient, hemisphere, sun)

  const ground = mesh(new PlaneGeometry(160, 90), standard(0x14253a, { roughness: 0.92 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.28
  ground.castShadow = false
  scene.add(ground)

  // Building
  const shell = standard(0x35465e, { roughness: 0.7 })
  const total = COLUMNS * ROOM.width
  const building = new Group()
  scene.add(building)
  for (let floor = 0; floor <= FLOORS; floor++) building.add(box(total + 0.9, 0.3, ROOM.depth + 0.9, shell, 0, floor * ROOM.height - 0.15, 0.05, 0.1))
  building.add(box(total + 1.6, 0.14, ROOM.depth + 2.2, shell, 0, -0.24, 0.5, 0.06))
  const divider = standard(0x7d8da2, { roughness: 0.85 })
  for (let c = 0; c <= COLUMNS; c++) {
    const edge = c === 0 || c === COLUMNS
    building.add(box(edge ? 0.3 : 0.14, FLOORS * ROOM.height, ROOM.depth, edge ? shell : divider, -total / 2 + c * ROOM.width, (FLOORS * ROOM.height) / 2, 0, 0.03))
  }

  await breathe()
  const wallTexture = (tone) =>
    picture(512, 448, (c, w, h) => {
      c.fillStyle = tone.wall
      c.fillRect(0, 0, w, h)
      if (tone.slats) {
        for (let x = 0; x < w; x += 16) {
          c.fillStyle = 'rgba(40,20,4,.28)'
          c.fillRect(x, 0, 4, h)
          c.fillStyle = 'rgba(255,230,190,.10)'
          c.fillRect(x + 4, 0, 3, h)
        }
      }
      for (const [x0, y0, x1, y1, a] of [[0, h, 0, h * 0.6, 0.42], [0, 0, w * 0.22, 0, 0.32], [w, 0, w * 0.78, 0, 0.32], [0, 0, 0, h * 0.16, 0.2]]) {
        const shade = c.createLinearGradient(x0, y0, x1, y1)
        shade.addColorStop(0, `rgba(12,14,22,${a})`)
        shade.addColorStop(1, 'rgba(12,14,22,0)')
        c.fillStyle = shade
        c.fillRect(0, 0, w, h)
      }
    })
  const walls = [
    { wall: '#c79e6c', slats: true }, { wall: '#d8cbb6' }, { wall: '#6f9fe0' }, { wall: '#ddd3c2' }, { wall: '#4a7fd0' }, { wall: '#c79e6c', slats: true },
  ].map((tone) => new MeshStandardMaterial({ map: wallTexture(tone), roughness: 0.88 }))
  const woodTexture = picture(512, 512, (c, w, h) => {
    for (let i = 0; i < 8; i++) {
      const light = [46, 50, 43, 48, 52, 45, 49, 47][i]
      c.fillStyle = `hsl(28 34% ${light}%)`
      c.fillRect(0, (i * h) / 8, w, h / 8)
      c.fillStyle = 'rgba(30,14,2,.35)'
      c.fillRect(0, (i * h) / 8, w, 2)
      c.fillRect((i * 173) % w, (i * h) / 8, 2, h / 8)
    }
  })
  const wood = new MeshStandardMaterial({ map: woodTexture, roughness: 0.55 })
  const strip = new MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffcf8a, emissiveIntensity: 2 })

  const rooms = []
  for (const [index, id] of ORDER.entries()) {
    await breathe()
    const storey = FLOORS - 1 - Math.floor(index / COLUMNS)
    const column = index % COLUMNS
    const group = new Group()
    group.position.set(-total / 2 + (column + 0.5) * ROOM.width, storey * ROOM.height, 0)
    building.add(group)
    const back = mesh(new PlaneGeometry(ROOM.width, ROOM.height), walls[(column + (FLOORS - 1 - storey) * 2) % walls.length], 0, ROOM.height / 2, -ROOM.depth / 2 + 0.05)
    const floor = mesh(new PlaneGeometry(ROOM.width - 0.12, ROOM.depth), wood, 0, 0.008, 0)
    floor.rotation.x = -Math.PI / 2
    const bulb = box(2.3, 0.05, 0.14, strip, 0, ROOM.height - 0.34, -0.2, 0.02)
    bulb.castShadow = false
    group.add(back, floor, bulb)
    const light = new PointLight(0xffc583, 20, 6.4, 1.7)
    light.position.set(0, ROOM.height - 0.65, 0.75)
    group.add(light)
    const content = new Group()
    content.position.z = -0.15
    if (storey < FLOORS - 1) content.scale.setScalar(0.88)
    group.add(content)
    const move = objects[id](content)
    const target = new Mesh(new BoxGeometry(ROOM.width, ROOM.height, 0.1), new MeshBasicMaterial({ visible: false }))
    target.position.set(0, ROOM.height / 2, ROOM.depth / 2)
    target.userData.id = id
    group.add(target)
    move(index * 3.1)
    rooms.push({ id, group, light, move, target, clock: index * 3.1, level: 1, content })
  }
  await breathe()

  // Roof
  const roof = FLOORS * ROOM.height
  {
    const group = new Group()
    group.position.set(-3.4, roof, 0)
    building.add(group)
    const light = new PointLight(0xffc583, 20, 6.4, 1.7)
    light.position.set(0, 2.3, 2)
    const content = new Group()
    content.position.z = 1.1
    const target = new Mesh(new BoxGeometry(5.6, 2.4, 0.1), new MeshBasicMaterial({ visible: false }))
    target.position.set(0, 1.2, ROOM.depth / 2)
    target.userData.id = ON_ROOF
    group.add(light, content, target)
    const move = objects[ON_ROOF](content)
    rooms.push({ id: ON_ROOF, group, light, move, target, clock: 4, level: 1, content })
  }
  for (const [x, z, size] of [[-9.2, 0.9, 0.42], [-7.8, -0.9, 0.36], [0.5, 0.8, 0.42], [9.3, 0.9, 0.44]]) building.add(...plant(x, roof, z, size))
  const sign = picture(1400, 280, (c, w, h) => {
    c.fillStyle = '#0a1220'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffb547'
    c.beginPath()
    c.roundRect(92, 104, 72, 72, 16)
    c.fill()
    c.fillStyle = '#edf2f7'
    c.font = '500 128px Unbounded'
    c.textBaseline = 'middle'
    c.fillText('marden melo', 214, 146)
  })
  building.add(box(6.7, 1.42, 0.24, standard(0x0a1220), 4.9, roof + 1.12, 1.2, 0.08), panel(6.5, 1.3, sign, 4.9, roof + 1.12, 1.33, 1.25))
  for (const x of [2.5, 7.3]) building.add(box(0.12, 0.6, 0.12, shell, x, roof + 0.25, 1.2))
  building.add(box(1.9, 0.75, 1.3, shell, -6.6, roof + 0.37, -0.9, 0.06), box(1.2, 0.5, 1, shell, -0.4, roof + 0.25, -1.1, 0.06))

  // Trees and the light that leaves the building
  for (const [x, z, s] of [[-13.4, 1.2, 1.35], [-16.2, -2.5, 1.75], [13.6, 0.6, 1.5], [16.6, -2.8, 1.85]]) {
    const leaf = standard(0x2f6b3c, { roughness: 0.95 })
    scene.add(cylinder(0.09 * s, 0.14 * s, 2 * s, standard(0x5a4632), x, 0.7 * s, z, 12))
    for (const [dx, dy, dz, r] of [[0, 2.4, 0, 0.95], [0.6, 1.95, 0.2, 0.62], [-0.58, 2.05, -0.1, 0.66], [0.1, 3.05, -0.1, 0.62]]) scene.add(mesh(new SphereGeometry(r * s, 22, 16), leaf, x + dx * s, dy * s, z + dz * s))
  }
  const spillTexture = picture(512, 256, (c, w, h) => {
    const shade = c.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, 'rgba(255,190,110,.75)')
    shade.addColorStop(0.35, 'rgba(255,180,100,.28)')
    shade.addColorStop(1, 'rgba(255,180,100,0)')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'destination-in'
    const sides = c.createLinearGradient(0, 0, w, 0)
    sides.addColorStop(0, 'rgba(0,0,0,0)')
    sides.addColorStop(0.12, '#000')
    sides.addColorStop(0.88, '#000')
    sides.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = sides
    c.fillRect(0, 0, w, h)
  })
  const spill = new Mesh(new PlaneGeometry(total + 5, 7), new MeshBasicMaterial({ map: spillTexture, transparent: true, blending: AdditiveBlending, depthWrite: false }))
  spill.rotation.x = -Math.PI / 2
  spill.position.set(0, -0.26, ROOM.depth / 2 + 4.4)
  scene.add(spill)

  await breathe()

  /* State */
  let look = LOOK.night
  let selected = null
  let hovered = null
  let narrow = false
  let frame = 0
  let last = 0
  let level = 0
  let pace = 1 / 60
  let measured = 0
  const pointer = new Vector2()
  const drift = new Vector2()
  const aim = new Vector3(0, 5.25, 0)
  const aimNow = aim.clone()
  let distance = 40
  let distanceNow = 0

  function theme(name) {
    look = LOOK[name]
    scene.background.set(look.sky)
    scene.fog.color.set(look.sky)
    sun.color.set(look.moon)
    sun.intensity = look.moonPower
    sun.position.set(...look.sun)
    ambient.intensity = look.fill * 0.4
    hemisphere.intensity = look.fill
    ground.material.color.set(look.ground)
    shell.color.set(look.shell)
    spill.material.opacity = look.glow
    strip.emissiveIntensity = name === 'night' ? 2 : 1
    renderer.toneMappingExposure = look.exposure
    request()
  }

  function frameRooms() {
    const width = canvas.clientWidth || 1
    const height = canvas.clientHeight || 1
    narrow = width / height < 1.5
    renderer.setPixelRatio(Math.min(devicePixelRatio, [narrow ? 1.75 : 2, 1.25, 1][Math.min(level, 2)]))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const half = Math.tan((camera.fov * Math.PI) / 360)
    const room = rooms.find((r) => r.id === selected)
    if (narrow) {
      const wide = 5.6
      distance = Math.max(wide / (2 * half * camera.aspect), 4.9 / (2 * half)) + ROOM.depth / 2
      if (room) aim.set(room.group.position.x, room.group.position.y + ROOM.height / 2 - 0.6, 0)
    } else {
      distance = Math.max((total + 5.6) / (2 * half * camera.aspect), 15.7 / (2 * half)) + ROOM.depth / 2
      aim.set(0, 5.2, 0)
    }
    if (!distanceNow) {
      distanceNow = distance
      aimNow.copy(aim)
    }
    request()
  }

  function draw(time) {
    frame = 0
    const gap = (time - last) / 1000 || 0.016
    const step = Math.min(0.05, gap)
    if (!still) watch(gap)
    last = time
    const ease = still ? 1 : 1 - Math.exp(-step * 5)
    drift.lerp(pointer, ease * 0.6)
    aimNow.lerp(aim, ease)
    distanceNow += (distance - distanceNow) * ease
    const turn = narrow ? drift.x * 0.05 - 0.06 : drift.x * 0.09 - 0.075
    const lift = (narrow ? 0.1 : 0.15) - drift.y * 0.03
    camera.position.set(aimNow.x + Math.sin(turn) * distanceNow, aimNow.y + Math.sin(lift) * distanceNow, Math.cos(turn) * Math.cos(lift) * distanceNow)
    camera.lookAt(aimNow)
    for (const room of rooms) {
      const active = room.id === selected
      const goal = active ? 1.75 : room.id === hovered ? 1.35 : 0.85
      room.level += (goal - room.level) * ease
      room.light.intensity = look.lamp * room.level
      if (!still) {
        room.clock += step * (active ? 1 : 0.45)
        room.move(room.clock)
      }
    }
    renderer.render(scene, camera)
    place()
    if (!still && running) request()
  }
  let running = true
  let ready = false
  const request = () => {
    if (!frame && ready) frame = requestAnimationFrame(draw)
  }

  // When the device cannot keep up, the picture gets lighter: fewer pixels first, then still shadows, then no motion.
  function watch(gap) {
    if (gap > 0.25) return
    pace += (gap - pace) * 0.05
    if (++measured < 45 || pace < 1 / 34) return
    measured = 0
    pace = 1 / 60
    level++
    if (level === 2) renderer.shadowMap.autoUpdate = false
    if (level === 3) still = true
    else frameRooms()
  }

  const point = new Vector3()
  let labels = new Map()
  function place() {
    for (const [id, label] of labels) {
      const room = rooms.find((r) => r.id === id)
      point.set(0, -0.15, ROOM.depth / 2 + 0.5).add(room.group.position).project(camera)
      label.style.transform = `translate(-50%, -50%) translate(${((point.x + 1) / 2) * canvas.clientWidth}px, ${((1 - point.y) / 2) * canvas.clientHeight}px)`
    }
  }

  const ray = new Raycaster()
  const under = (event) => {
    const area = canvas.getBoundingClientRect()
    const at = new Vector2(((event.clientX - area.left) / area.width) * 2 - 1, 1 - ((event.clientY - area.top) / area.height) * 2)
    ray.setFromCamera(at, camera)
    return ray.intersectObjects(rooms.map((r) => r.target))[0]?.object.userData.id
  }
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    const area = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - area.left) / area.width) * 2 - 1, ((event.clientY - area.top) / area.height) * 2 - 1)
    hovered = under(event)
    canvas.style.cursor = hovered ? 'pointer' : ''
  })
  canvas.addEventListener('pointerleave', () => {
    pointer.set(0, 0)
    hovered = null
  })
  canvas.addEventListener('click', (event) => {
    const id = under(event)
    if (id) onSelect(id)
  })
  new ResizeObserver(frameRooms).observe(canvas)
  theme('night')

  return {
    theme,
    // The browser prepares the materials in the background, so the page does not freeze.
    async prepare() {
      await renderer.compileAsync(scene, camera)
      ready = true
      last = performance.now()
      request()
    },
    label: (map) => {
      labels = map
      request()
    },
    select(id) {
      selected = id
      frameRooms()
    },
    play(on) {
      running = on
      if (on) {
        last = performance.now()
        request()
      }
    },
    renderAt(time) {
      rooms.forEach((room, i) => room.move(time[room.id] ?? 8 + i * 3.1))
      draw(performance.now())
    },
  }
}
