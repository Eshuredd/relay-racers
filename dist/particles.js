import * as T from 'three'
import { center } from './course.js'

// Keep cosmetic randomness separate from the AI's sign interpretation.
export function tyreFX(scene) {
  let seed = 16,
    cursor = 0,
    lastRun = null,
    budget = 0
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const pool = Array.from({ length: 100 }, () => ({ life: 0 }))
  const dummy = new T.Object3D(),
    color = new T.Color()
  function batch(geometry, material) {
    const mesh = new T.InstancedMesh(geometry, material, pool.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.count = 0
    scene.add(mesh)
    return mesh
  }
  const star = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.43 : 1,
      a = i * Math.PI * 0.2
    star[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a))
  }
  const sparks = batch(new T.ShapeGeometry(star), new T.MeshBasicMaterial({ side: T.DoubleSide }))
  const ribbons = batch(new T.PlaneGeometry(0.099, 0.244), new T.MeshBasicMaterial({ side: T.DoubleSide }))
  const streaks = batch(
    new T.BoxGeometry(0.016, 0.014, 1.45),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.36, depthWrite: false })
  )
  const skid = batch(
    new T.PlaneGeometry(0.165, 0.66),
    new T.MeshBasicMaterial({ color: 0x252a3e, transparent: true, opacity: 0.34, depthWrite: false })
  )
  const marks = Array.from({ length: 48 }, () => ({ life: 0 })),
    colors = [0xff4d44, 0xffd745, 0x37efe1, 0x7db0ff]
  let ended = false,
    mark = 0,
    interval = 0
  // One soft sprite shared by all puffs. Reduce the density at the near
  // plane so a tight corner never covers the Spotter’s view.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')
  const falloff = context.createRadialGradient(32, 32, 1, 32, 32, 32)
  falloff.addColorStop(0, '#fff')
  falloff.addColorStop(0.54, '#ffffffab')
  falloff.addColorStop(1, '#ffffff00')
  context.fillStyle = falloff
  context.fillRect(0, 0, 64, 64)
  const dust = batch(
    new T.PlaneGeometry(2, 2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      color: 0xffdea3,
      transparent: true,
      opacity: 0.23,
      depthWrite: false
    })
  )
  const cameraPosition = new T.Vector3(),
    billboard = new T.Quaternion()
  const forward = new T.Vector3(),
    across = new T.Vector3()
  function emit(r, side, spark, rough) {
    const p = pool[cursor++ % pool.length]
    p.confetti = false
    p.spark = spark
    const lateral = side * (1.44 + random() * 0.19)
    const axle = spark ? 2.38 : random() < 0.28 ? -1.45 : 1.47
    p.x = r.x + forward.x * axle + across.x * lateral
    p.z = -r.s + forward.z * axle + across.z * lateral
    p.y = spark ? 0.66 : 0.12
    const spread = spark ? -side * random() * 6 : side * (random() * 2 - 0.3)
    const speed = spark ? 7 + random() * 8 : r.speed * (rough ? 0.84 : 0.48) + random() * 2
    p.vx = forward.x * speed + across.x * spread
    p.vz = forward.z * speed + across.z * spread
    p.vy = spark ? 3 + random() * 7 : (rough ? 4.5 : 1.3) + random() * 1.6
    p.life = p.span = spark ? 0.26 + random() * 0.37 : 0.46 + random() * 0.39
    p.scale = 0.7 + random() * 0.6
    p.shade = random()
  }
  return (r, dt, hit, reduced, camera, tier) => {
    sparks.count = dust.count = ribbons.count = streaks.count = skid.count = 0
    if (lastRun !== r) {
      lastRun = r
      interval = 0
      budget = 0
      ended = false
      for (const m of marks) m.life = 0
      for (const p of pool) p.life = 0
    }
    if (reduced) return
    camera.getWorldPosition(cameraPosition)
    camera.getWorldQuaternion(billboard)
    forward.set(Math.sin(r.yaw), 0, -Math.cos(r.yaw))
    across.set(-forward.z, 0, forward.x)
    const offset = r.x - center(r.s),
      side = offset < 0 ? -1 : 1,
      rough = Math.abs(offset) > 3.55
    if (r.ended && !ended) {
      ended = true
      for (let i = 0; i < (tier ? 88 : 36); i++) {
        const p = pool[i]
        p.life = p.span = 2.8 + random() * 1.4
        p.x = r.x + random() * 11 - 5.5
        p.z = -r.s - 3 - random() * 7
        p.y = 4 + random() * 2
        p.vx = random() * 2 - 1
        p.vy = 3 + 3 * random()
        p.vz = random() * 1.3
        p.confetti = true
        p.spark = false
        p.shade = i % 4
        p.scale = 0.6 + random()
      }
    }
    interval += r.speed * dt
    if (interval > 0.51 && (rough || Math.abs(r.wheel) > 0.66 || (!r.cruise && r.speed > 2))) {
      interval = 0
      for (const k of [-1, 1]) {
        const m = marks[mark++ % marks.length]
        m.x = r.x + across.x * k * 1.24 - forward.x
        m.z = -r.s + across.z * k * 1.24 - forward.z
        m.yaw = -r.yaw
        m.life = 2
      }
    }
    dummy.scale.setScalar(1)
    for (const m of marks)
      if (m.life > 0) {
        m.life -= dt
        dummy.position.set(m.x, 0.03, m.z)
        dummy.rotation.set(-1.571, m.yaw, 0, 'YXZ')
        dummy.updateMatrix()
        skid.setMatrixAt(skid.count++, dummy.matrix)
      }
    if (skid.count) skid.instanceMatrix.needsUpdate = true
    if (r.speed > 16 && tier) {
      for (let i = 0; i < 10; i++) {
        const d = 4 + ((i * 3.71 - (r.s % 12) + 12) % 12),
          k = i % 2 ? 1 : -1
        dummy.position.set(
          r.x + forward.x * d + across.x * k * 4.66,
          0.56 + i * 0.097,
          -r.s + forward.z * d + across.z * k * 4.66
        )
        dummy.rotation.set(0, -r.yaw, 0)
        dummy.updateMatrix()
        streaks.setMatrixAt(streaks.count++, dummy.matrix)
      }
      streaks.instanceMatrix.needsUpdate = true
    }
    budget += r.speed * dt * (rough ? 3.4 : 0.76) * (tier ? 1 : 0.42)
    while (budget >= 1) {
      budget--
      emit(r, 1, false, rough)
      emit(r, -1, false, rough)
    }
    if (hit) for (let i = 0; i < (tier ? 28 : 12); i++) emit(r, side, i < (tier ? 21 : 9), true)
    for (const p of pool) {
      if (p.life <= 0) continue
      p.life = Math.max(0, p.life - dt)
      const f = p.life / p.span
      p.vy -= dt * (p.spark ? 18 : 4)
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      dummy.position.set(p.x, p.y, p.z)
      if (p.confetti) {
        dummy.rotation.set(f * 19, p.shade + f * 12, f * 9)
        dummy.scale.setScalar(p.scale)
        dummy.updateMatrix()
        ribbons.setMatrixAt(ribbons.count, dummy.matrix)
        ribbons.setColorAt(ribbons.count++, color.setHex(colors[p.shade]))
      } else if (p.spark) {
        dummy.quaternion.copy(billboard)
        dummy.rotateZ(f * 6)
        dummy.scale.setScalar(0.148 * p.scale * f)
        dummy.updateMatrix()
        sparks.setMatrixAt(sparks.count, dummy.matrix)
        sparks.setColorAt(sparks.count++, color.setRGB(5, 1 + p.shade * 2.6, 0.095))
      } else {
        const fade = Math.min(1, Math.max(0, dummy.position.distanceTo(cameraPosition) - 0.75))
        dummy.quaternion.copy(billboard)
        dummy.scale.setScalar(0.36 * p.scale * Math.sin(Math.PI * f) * fade)
        dummy.updateMatrix()
        dust.setMatrixAt(dust.count++, dummy.matrix)
      }
    }
    if (ribbons.count) {
      ribbons.instanceMatrix.needsUpdate = true
      ribbons.instanceColor.needsUpdate = true
    }
    if (sparks.count) {
      sparks.instanceMatrix.needsUpdate = true
      sparks.instanceColor.needsUpdate = true
    }
    if (dust.count) dust.instanceMatrix.needsUpdate = true
  }
}
