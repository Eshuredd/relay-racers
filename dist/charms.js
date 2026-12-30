import * as T from 'three'
import { bake, ball, cord, loft, navy, stick, put } from './models.js'

function orange(root) {
  ball(root, 0xff9225, 0, -0.211, 0, 0.056, 0.06, 0.026)
  ball(root, 0x249681, 0.036, -0.154, 0, 0.033, 0.015, 0.013).rotation.z = 0.49
}
function star(root) {
  const shape = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5
    const radius = i % 2 ? 0.033 : 0.062
    const x = radius * Math.sin(angle),
      y = radius * Math.cos(angle)
    if (i) shape.lineTo(x, y)
    else shape.moveTo(x, y)
  }
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelSize: 0.009,
    bevelThickness: 0.009,
    bevelSegments: 3
  })
  put(root, new T.Mesh(geo, new T.MeshLambertMaterial({ color: 0xffcd36 })), 0, -0.211, -0.015)
}
function berry(root) {
  loft(root, 0xfa536b, [
    [-0.274, 0.001, 0.001],
    [-0.257, 0.028, 0.02],
    [-0.206, 0.055, 0.026],
    [-0.174, 0.051, 0.024],
    [-0.161, 0.032, 0.019],
    [-0.156, 0.001, 0.001]
  ])
  for (const i of [-1, 0, 1]) {
    ball(root, 0x62c579, 0.026 * i, -0.161, 0.011, 0.013, 0.032, 0.011).rotation.z = -i * 1.23
    ball(root, 0xffdd95, 0.019 * i, -0.244 + Math.abs(i) * 0.004, 0.019, 0.003, 0.005, 0.003)
  }
}
function ghost(root) {
  loft(root, 0xb5f8eb, [
    [-0.25, 0.056, 0.021],
    [-0.208, 0.052, 0.026],
    [-0.177, 0.045, 0.02],
    [-0.16, 0.031, 0.019],
    [-0.149, 0.001, 0.001]
  ])
  for (const i of [-1, 0, 1]) ball(root, 0xb5f8eb, i * 0.036, -0.248, 0, 0.02, 0.019, 0.02)
}
const shapes = [orange, star, berry, ghost].map((make) => {
  const root = new T.Group()
  stick(root, navy, [0, 0, 0], [0, -0.177, 0], 0.004)
  make(root)
  for (const k of [-1, 1]) ball(root, navy, k * 0.021, -0.208, 0.025, 0.006)
  cord(
    root,
    navy,
    [
      [-0.012, -0.226, 0.025],
      [0, -0.232, 0.028],
      [0.012, -0.226, 0.025]
    ],
    0.003
  )
  return bake(root)
})

export function makeCharm(parent) {
  const charm = shapes[0].clone()
  parent.add(charm)
  charm.select = (index) => {
    charm.geometry = shapes[index].geometry
  }
  return charm
}
