import * as T from 'three'
import { bake, ball, box, group, loft, ring, satin, tube } from './models.js'

const paper = 0xfff5db
function cone(root) {
  box(root, 0xe34b28, 0, 0.008, 0, 0.337, 0.036, 0.304, 0.017)
  tube(root, 0xff6528, 0, 0.131, 0, 0.039, 0.132, 0.226, 32)
  tube(root, paper, 0, 0.121, 0, 0.08, 0.103, 0.055, 32)
  tube(root, paper, 0, 0.2, 0, 0.053, 0.068, 0.033, 32)
  tube(root, 0xaf381e, 0, 0.244, 0, 0.023, 0.023, 0.003, 20)
}
function learner(root) {
  ball(root, 0x2289a0, 0, 0.018, 0, 0.187, 0.088, 0.15)
  ball(root, 0xffbb35, 0, 0.013, 0.134, 0.169, 0.021, 0.093)
  box(root, 0x183456, 0, 0.129, 0.06, 0.208, 0.194, 0.04, 0.019)
  box(root, paper, 0, 0.13, 0.078, 0.184, 0.171, 0.023, 0.011)
  box(root, 0xeb3933, -0.028, 0.132, 0.094, 0.038, 0.12, 0.016, 0.005)
  box(root, 0xeb3933, 0.004, 0.09, 0.094, 0.1, 0.037, 0.016, 0.005)
}
function doughnut(root) {
  const bun = group(root, 0, 0.083, 0.025)
  bun.rotation.x = 0.48
  for (const [y, colour] of [
    [0, 0xe89140],
    [0.026, 0xf86691]
  ]) {
    const icing = ring(bun, colour, 0, y, 0, 0.121, 0.073, 32)
    icing.rotation.x = Math.PI / 2
    icing.scale.z = 0.79
  }
  const candy = [0x8fffe1, paper, 0xffdb46, 0x7948be]
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11
    const radius = i % 2 ? 0.154 : 0.105
    const dash = ball(
      bun,
      candy[i % 4],
      Math.cos(a) * radius,
      i % 2 ? 0.078 : 0.082,
      Math.sin(a) * radius,
      0.019,
      0.008,
      0.008
    )
    dash.rotation.y = 2.5 * i
  }
}
function chef(root) {
  loft(root, paper, [
    [-0.014, 0.155, 0.129],
    [0.081, 0.159, 0.139],
    [0.147, 0.18, 0.16]
  ])
  tube(root, 0xef553f, 0, 0.037, 0, 0.161, 0.159, 0.033, 32)
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 3
    ball(root, 0xfff9ed, 0.116 * Math.cos(a), 0.14, 0.092 * Math.sin(a), 0.107, 0.094, 0.109)
  }
  ball(root, 0xfff9ed, 0, 0.182, 0, 0.139, 0.101, 0.126)
}

// Each model is built once. The head and its portrait share the same geometry.
const shapes = [null, cone, learner, doughnut, chef].map((make) => {
  if (!make) return null
  const root = new T.Group()
  make(root)
  return bake(root, satin).geometry
})

export function fitHat(head, role) {
  const hat = new T.Mesh(shapes[1], satin)
  hat.name = 'schoolHat'
  hat.visible = false
  const [height, front, scale, tilt] = [
    [0.315, 0.018, 1.05, 0.115],
    [0.304, 0.145, 0.83, -0.08],
    [0.315, 0.075, 0.83, -0.085]
  ][role]
  hat.position.set(0, height, front)
  hat.scale.setScalar(scale)
  hat.rotation.z = tilt
  head.add(hat)
}

export function wearHat(figure, choice) {
  const cap = figure.getObjectByName('captain')
  if (cap) cap.visible = choice === 0
  const hat = figure.getObjectByName('schoolHat')
  hat.visible = choice > 0
  if (choice) hat.geometry = shapes[choice]
}
