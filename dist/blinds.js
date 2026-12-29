import * as T from 'three'
import { group, put, surface } from './models.js'

// The club's blackout curtains. The street group is also culled entirely
// for these seats, including at extreme aspect ratios and during a bump.
export function blinds(parent) {
  const cloth = surface(768, 384, (g, w, h) => {
    const ink = g.createLinearGradient(0, 0, 0, h)
    ink.addColorStop(0, '#142036')
    ink.addColorStop(0.65, '#294262')
    ink.addColorStop(1, '#17243d')
    g.fillStyle = ink
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 24; i++) {
      const pleat = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0)
      pleat.addColorStop(0, '#0d112634')
      pleat.addColorStop(0.46, '#9ad7ed10')
      pleat.addColorStop(1, '#0d112634')
      g.fillStyle = pleat
      g.fillRect(32 * i, 0, 32, h)
    }
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 10; i++) {
        g.save()
        g.translate(i * 84 + (j % 2) * 42, 36 + j * 64)
        g.fillStyle = (j + i) % 3 ? '#75bccb55' : '#ffd575b3'
        g.beginPath()
        g.moveTo(0, -8)
        for (let k = 0; k < 4; k++) {
          g.quadraticCurveTo(0, 0, 8, 0)
          g.rotate(Math.PI / 2)
        }
        g.fill()
        g.restore()
      }
    g.strokeStyle = '#fab86a'
    g.setLineDash([9, 6])
    g.lineWidth = 2
    g.strokeRect(7, 14, w - 14, h - 28)
    g.setLineDash([])
    // A sleepy gull stitched onto each panel.
    g.translate(179, 202)
    g.fillStyle = '#151e38'
    g.beginPath()
    g.roundRect(-91, -43, 182, 86, 39)
    g.fill()
    g.lineWidth = 5
    g.strokeStyle = '#75cfc2'
    g.stroke()
    g.lineCap = 'round'
    g.strokeStyle = '#fff1c3'
    for (const k of [-1, 1]) {
      g.beginPath()
      g.arc(43 * k, -11, 21, 0.2 * Math.PI, 0.8 * Math.PI)
      g.stroke()
    }
    g.fillStyle = '#ffad3f'
    g.beginPath()
    g.ellipse(0, 19, 18, 9, 0, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#ffe4a2'
    g.font = '32px Titan'
    g.rotate(-0.13)
    g.fillText('z', 86, -19)
    g.fillText('Z', 110, -41)
  })
  const curtains = group(parent)
  const fabric = new T.MeshBasicMaterial({ map: cloth, side: T.DoubleSide })
  function panel(x, y, z, w, h, pitch, yaw) {
    put(curtains, new T.Mesh(new T.PlaneGeometry(w, h), fabric), x, y, z).rotation.set(pitch, yaw, 0)
  }
  panel(0, 1.87, -1.664, 2.72, 1.24, 0.321, 0)
  for (const k of [-1, 1]) panel(k * 1.286, 1.85, 0.17, 3.93, 1.25, 0, (-k * Math.PI) / 2)
  panel(0, 1.85, 2.08, 2.72, 1.25, 0, Math.PI)
  return curtains
}
