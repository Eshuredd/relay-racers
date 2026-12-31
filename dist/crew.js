import * as T from 'three'
import { fitHat, wearHat } from './hats.js'
import {
  group,
  ball,
  box,
  loft,
  bake,
  ring,
  tube,
  stick,
  cord,
  navy,
  cream,
  red,
  gold,
  satin,
  shadow
} from './models.js'
import { clamp, center } from './course.js'

const ink = 0x241939,
  white = 0xfff8e3,
  peach = 0xf7785e,
  pink = 0xf7768b,
  duck = 0xffb925,
  mint = 0x48c496
const blue = 0x20749b,
  orange = 0xef6a25
const sides = [-1, 1]
const up = new T.Vector3(0, 1, 0),
  delta = new T.Vector3()
function between(mesh, a, b) {
  mesh.position.copy(a).lerp(b, 0.5)
  delta.subVectors(b, a)
  mesh.scale.y = delta.length()
  mesh.quaternion.setFromUnitVectors(up, delta.normalize())
}
// Curved enamel frames and a view-dependent reflection of the bright
// upper windscreen. The lens uses a single draw per eye in every view.
function shades(frame, side) {
  const surround = group(frame)
  surround.rotation.x = Math.PI / 2
  const contour = [
    [-0.048, 0.134, 0.084],
    [-0.04, 0.164, 0.119],
    [-0.024, 0.175, 0.13],
    [0.021, 0.175, 0.13],
    [0.038, 0.164, 0.123],
    [0.043, 0.141, 0.097],
    [0.044, 0.01, 0.01]
  ]
  loft(surround, ink, contour, 40, 0.49)
  const lens = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 viewNormal;
      varying vec3 local;
      void main(){
        local=position;
        viewNormal=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 viewNormal;
      varying vec3 local;
      void main(){
        vec3 n=normalize(viewNormal);
        float x=local.x+.48*local.z+.12*n.x;
        float height=smoothstep(-.104,.104,-local.z);
        vec3 tint=mix(vec3(.04,.016,.075),vec3(.008,.023,.061),height);
        float line=-local.z+.13*local.x+.025*n.y;
        float sky=smoothstep(-.008,-.002,line);
        tint+=vec3(.022,.126,.204)*sky*(.37+.63*height);
        float flare=1.-smoothstep(.006,.01,abs(x+.008));
        flare+=.51*(1.-smoothstep(.016,.022,abs(x+.049)));
        tint+=vec3(.46,.81,.92)*flare*(.08+height*.68);
        tint+=vec3(.13,.24,.34)*pow(1.-abs(n.z),3.);
        gl_FragColor=vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  loft(
    surround,
    lens,
    [
      [0.032, 0.154, 0.11],
      [0.046, 0.154, 0.11],
      [0.055, 0.138, 0.095],
      [0.063, 0.00001, 0.00001]
    ],
    40,
    0.5
  )
  for (const y of [-0.025, 0.025]) ball(frame, gold, side * 0.166, y, 0.027, 0.009)
}

// Tint the contact side of each finger within the existing vertex batch.
function gloveShade(mesh) {
  const { color, normal } = mesh.geometry.attributes
  for (let i = 0; i < color.count; i++) {
    const shade = Math.abs(normal.getX(i)) ** 3 * 0.48
    color.setXYZ(
      i,
      color.getX(i) * (1 - shade),
      color.getY(i) * (1 - shade),
      color.getZ(i) * (1 - shade * 0.79)
    )
  }
}
function face(root, role) {
  const head = group(root),
    shell = group(head),
    lids = group(head),
    pupils = group(lids),
    brows = group(head),
    mouth = group(head)
  const driver = role === 0,
    caller = role === 1,
    frog = role === 2,
    color = [duck, pink, mint][role]
  const swing = []
  const shape = driver
    ? [
        [-0.32, 0.01, 0.01],
        [-0.3, 0.22, 0.2],
        [-0.23, 0.33, 0.29],
        [-0.12, 0.382, 0.348],
        [0, 0.38, 0.346],
        [0.13, 0.346, 0.32],
        [0.245, 0.28, 0.264],
        [0.317, 0.17, 0.17],
        [0.343, 0.01, 0.01]
      ]
    : caller
      ? [
          [-0.32, 0.01, 0.01],
          [-0.3, 0.21, 0.18],
          [-0.253, 0.308, 0.252],
          [-0.175, 0.376, 0.294],
          [-0.08, 0.395, 0.32],
          [0.035, 0.355, 0.307],
          [0.17, 0.307, 0.264],
          [0.25, 0.22, 0.212],
          [0.295, 0.12, 0.118],
          [0.31, 0.004, 0.004]
        ]
      : [
          [-0.275, 0.01, 0.01],
          [-0.254, 0.25, 0.23],
          [-0.18, 0.372, 0.304],
          [-0.06, 0.424, 0.344],
          [0.05, 0.401, 0.321],
          [0.156, 0.31, 0.241],
          [0.19, 0.05, 0.04]
        ]
  loft(shell, color, shape, 36, 0.91)
  if (frog) {
    ball(shell, 0xc8ee9e, 0, -0.148, 0.12, 0.353, 0.14, 0.247)
    const band = loft(
      shell,
      red,
      [
        [0.102, 0.371, 0.295],
        [0.12, 0.375, 0.303],
        [0.18, 0.339, 0.272],
        [0.19, 0.322, 0.26]
      ],
      32
    )
    band.rotation.z = -0.07
    for (const k of sides) ball(shell, red, 0.37, 0.15, -0.118, 0.11, 0.043, 0.05).rotation.z = k * 0.53
  }
  if (caller) {
    ball(shell, 0xffded0, 0, -0.161, 0.181, 0.32, 0.151, 0.157)
    for (let i = 0; i < 3; i++)
      ball(shell, pink, (i - 1) * 0.069, 0.243, 0.138, 0.07, 0.107, 0.07).rotation.z = -0.5
  }
  for (const k of sides) {
    if (caller) {
      const ear = group(head, k * 0.164, 0.175, -0.032)
      // A soft kink in the right ear gives Dot a different silhouette at every angle.
      loft(ear, pink, [
        [0, 0.074, 0.069],
        [0.12, 0.105, 0.078],
        [0.27, 0.113, 0.08],
        [0.37, 0.098, 0.077, 0, k > 0 ? 0.055 : 0],
        [0.44, 0.068, 0.06, 0, k > 0 ? 0.139 : 0],
        [0.466, 0.005, 0.005, 0, k > 0 ? 0.17 : 0]
      ])
      ball(ear, 0xc73962, 0, 0.238, 0.054, 0.064, 0.174, 0.032)
      if (k > 0) ball(ear, pink, 0, 0.387, 0.169, 0.088, 0.119, 0.063).rotation.x = -0.43
      else
        for (let i = 0; i < 2; i++)
          box(ear, i ? cream : gold, 0, 0.157 + i * 0.056, 0.088, 0.195, 0.037, 0.034, 0.016).rotation.z =
            0.19
      bake(ear, satin)
      swing.push(ear)
      const blush = group(shell, k * 0.243, -0.113, 0.269)
      blush.rotation.y = k * 0.53
      ball(blush, 0xff6371, 0, 0, 0, 0.071, 0.033, 0.012)
      for (let i = -1; i <= 1; i++) ball(blush, 0xffc191, i * 0.027, i === 0 ? 0.009 : -0.005, 0.012, 0.007)
    }
    if (frog) ball(shell, mint, k * 0.212, 0.187, 0.078, 0.183, 0.211, 0.184)
    const x = k * (frog ? 0.209 : 0.153),
      y = frog ? 0.18 : 0.036,
      z = frog ? 0.219 : driver ? 0.31 : 0.284
    if (!driver) {
      cord(
        lids,
        ink,
        [
          [x - k * 0.07, y + 0.092, z + 0.026],
          [x, y + 0.13, z + 0.023],
          [x + k * 0.083, y + 0.089, z + 0.028],
          [x + k * 0.103, y + 0.057, z + 0.021]
        ],
        0.011
      )
      if (caller)
        cord(
          lids,
          ink,
          [
            [x + k * 0.082, y + 0.09, z + 0.023],
            [x + k * 0.106, y + 0.09, z + 0.021],
            [x + k * 0.123, y + 0.104, z + 0.018]
          ],
          0.008
        )
    }
    ball(lids, white, x, y, z, 0.113, 0.134, 0.071)
    ball(pupils, 0x2a1836, x, y - 0.008, z + 0.052, 0.073, 0.096, 0.041)

    ball(pupils, 0xffffff, x - 0.022, y + 0.034, z + 0.09, 0.022)
    ball(pupils, 0xffdbad, x + 0.019, y - 0.051, z + 0.086, 0.01)
    cord(
      brows,
      driver ? 0x944121 : ink,
      [
        [x - 0.076, y + 0.135 + k * 0.018, z + 0.012],
        [x, y + 0.16, z + 0.028],
        [x + 0.07, y + 0.132 - k * 0.018, z + 0.006]
      ],
      0.019
    )
    if (driver) {
      const frame = group(shell, k * 0.182, 0.032, 0.369)
      frame.rotation.y = k * 0.27
      shades(frame, k)
      cord(
        shell,
        ink,
        [
          [k * 0.32, 0.097, 0.319],
          [k * 0.39, 0.094, 0.102],
          [k * 0.36, 0.038, -0.127]
        ],
        0.025
      )
      ball(shell, gold, k * 0.34, 0.083, 0.338, 0.016)
    }
    if (!caller)
      ball(
        shell,
        driver ? 0xf68826 : caller ? 0xf45570 : 0xf68368,
        k * (driver ? 0.281 : 0.294),
        -0.084,
        driver ? 0.225 : caller ? 0.206 : 0.226,
        0.068,
        0.042,
        0.032
      ).rotation.y = k * 0.79
  }
  if (driver) {
    box(shell, ink, 0, 0.072, 0.403, 0.107, 0.053, 0.042, 0.02)
    for (let i = -1; i < 2; i++)
      ball(shell, duck, i * 0.058, 0.278, 0.052, 0.057, 0.135, 0.073).rotation.z = 0.52 + i * 0.34
    const cap = group(head, -0.058, 0.303, -0.049)
    cap.name = 'captain'
    loft(cap, white, [
      [0, 0.171, 0.159],
      [0.057, 0.203, 0.186],
      [0.108, 0.224, 0.21],
      [0.147, 0.219, 0.2],
      [0.179, 0.136, 0.128],
      [0.18, 0.01, 0.01]
    ])
    tube(cap, navy, 0, 0.035, 0, 0.196, 0.183, 0.064, 36)
    ball(cap, blue, 0, 0.012, 0.153, 0.193, 0.025, 0.117)
    ring(cap, gold, 0, 0.155, 0.209, 0.012, 0.005)
    stick(cap, gold, [0, 0.069, 0.217], [0, 0.158, 0.217], 0.008)
    cord(
      cap,
      gold,
      [
        [-0.042, 0.102, 0.209],
        [0, 0.07, 0.213],
        [0.042, 0.102, 0.209]
      ],
      0.007
    )
    for (const k of sides) {
      stick(cap, gold, [0, 0.162, 0.211], [k * 0.025, 0.162, 0.211], 0.007)
      ball(cap, gold, k * 0.042, 0.102, 0.209, 0.009)
    }
    bake(cap, satin)
    swing.push(cap)
    // One curved bill with a smile following its surface around to the cheek.
    const bill = group(shell, 0, -0.147, 0.385)
    const beak = loft(bill, 0xff9226, [
      [-0.069, 0.001, 0.001],
      [-0.065, 0.083, 0.075],
      [-0.052, 0.15, 0.128],
      [-0.032, 0.183, 0.152],
      [-0.009, 0.193, 0.16],
      [0.014, 0.189, 0.158],
      [0.037, 0.168, 0.143],
      [0.06, 0.125, 0.108, 0, -0.018],
      [0.073, 0.068, 0.068, 0, -0.04],
      [0.076, 0.001, 0.001, 0, -0.04]
    ], 48)
    const pos = beak.geometry.attributes.position
    const curve = (x) => 0.024 * (x / 0.193) ** 2
    const normals = beak.geometry.attributes.normal
    const normal = new T.Vector3()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      pos.setY(i, pos.getY(i) + curve(x))
      normal.fromBufferAttribute(normals, i)
      normal.x -= normal.y * (0.048 * x / 0.193 ** 2)
      normal.normalize()
      normals.setXYZ(i, normal.x, normal.y, normal.z)
    }
    const smile = []
    for (let i = -12; i <= 12; i++) {
      const a = i * 0.132
      const x = 0.193 * Math.sin(a)
      smile.push([x, -0.009 + curve(x), 0.16 * Math.cos(a)])
    }
    cord(bill, 0x923822, smile, 0.004, 48)
    for (const k of sides) ball(bill, 0xb84d22, 0.052 * k, 0.054, 0.087, 0.012, 0.006, 0.015)
  } else {
    if (caller) {
      ball(shell, ink, 0, -0.083, 0.342, 0.037, 0.024, 0.023)
      for (const k of sides)
        cord(
          shell,
          ink,
          [
            [0, -0.093, 0.336],
            [k * 0.038, -0.116, 0.342],
            [k * 0.075, -0.105, 0.334]
          ],
          0.008
        )
    } else for (const k of sides) ball(shell, ink, k * 0.041, 0.005, 0.348, 0.011, 0.016, 0.009)
    mouth.position.set(0, caller ? -0.162 : -0.103, caller ? 0.336 : 0.363)
    const width = caller ? 0.079 : 0.168
    if (caller) {
      loft(
        mouth,
        0x46162b,
        [
          [-0.044, 0.005, 0.006],
          [-0.04, 0.042, 0.012],
          [-0.021, 0.069, 0.019],
          [0.012, 0.087, 0.019],
          [0.022, 0.08, 0.012],
          [0.018, 0.006, 0.004]
        ],
        28,
        0.8
      )
    } else ball(mouth, 0x43182f, 0, 0, 0, width, 0.04, 0.024)
    ball(mouth, 0xff6077, 0, -0.015, 0.016, width * 0.67, 0.02, 0.012)
    if (caller) box(mouth, white, 0, 0.014, 0.021, 0.045, 0.019, 0.01, 0.005)
    else
      cord(
        shell,
        ink,
        [
          [-0.199, -0.047, 0.295],
          [-0.12, -0.079, 0.339],
          [0, -0.095, 0.36],
          [0.12, -0.079, 0.339],
          [0.199, -0.047, 0.295]
        ],
        0.009
      )
  }
  for (const g of [shell, lids, brows, mouth]) bake(g, satin)
  fitHat(head, role)
  const iris = bake(pupils, satin).geometry.attributes
  for (let i = 0; i < iris.position.count; i++) {
    if (iris.color.getX(i) > 0.2) continue
    const scatter = Math.max(0, -iris.normal.getY(i)) ** 2
    iris.color.setX(i, iris.color.getX(i) + scatter * (frog ? 0.015 : 0.16))
    iris.color.setY(i, iris.color.getY(i) + scatter * (frog ? 0.22 : 0.035))
    iris.color.setZ(i, iris.color.getZ(i) + scatter * 0.09)
  }
  return {
    head,
    pose(t, motion, talk, alert, look, finish, lag) {
      const blink = motion
        ? Math.max(0, 1 - Math.abs(((t + role * 1.37) % (3.15 + role * 0.47)) - 0.19) * 10)
        : 0
      lids.scale.y = 1 - 0.95 * blink + 0.12 * alert
      lids.position.y = (frog ? 0.18 : 0.036) * (1 - lids.scale.y)
      pupils.position.set(0.024 * look, -0.018 * talk + 0.007 * Math.sin(t * 2.45 + role) * motion, 0)
      brows.position.y = alert * 0.057 + 0.023 * talk + 0.007 * Math.sin(t * 3.2 + role) * motion
      brows.rotation.z = look * 0.115 + alert * 0.16
      mouth.scale.y =
        (driver ? 1 : caller ? 0.84 : 0.52) +
        talk * (1.19 + 0.67 * Math.sin(t * 29)) +
        alert * 1.55 +
        finish * 0.9
      mouth.scale.x = 1 - 0.37 * alert
      swing.forEach((e, i) => {
        e.rotation.z =
          (driver ? 0.17 : i ? -0.37 : 0.23) +
          motion * (0.062 * Math.sin(t * 3 + i) + lag * 0.28 + talk * 0.14)
        e.rotation.x = -0.09 + motion * (0.07 * Math.sin(t * 3.6 + role + i) + alert * 0.31)
      })
    }
  }
}
function actor(car, role) {
  const root = group(car),
    body = group(root),
    faceRig = face(root, role),
    tint = [blue, 0x5263a2, orange][role]
  const form = group(body)
  loft(
    form,
    tint,
    [
      [-0.905, 0.11, 0.11],
      [-0.874, 0.247, 0.235],
      [-0.75, 0.325, 0.253],
      [-0.55, 0.321, 0.247],
      [-0.353, 0.266, 0.208],
      [-0.26, 0.16, 0.138]
    ],
    24,
    0.85
  )
  for (const k of sides) {
    ball(form, navy, 0.153 * k, -0.815, 0.174, 0.142, 0.126, 0.265)
    ball(form, cream, 0.153 * k, -0.903, 0.347, 0.129, 0.12, 0.154)
  }
  if (!role) {
    for (let j = 0; j < 3; j++) ball(form, cream, 0, -0.5 - j * 0.112, 0, 0.326, 0.026, 0.254)
    for (const k of sides)
      box(form, red, k * 0.066, -0.367, 0.221, 0.095, 0.143, 0.065, 0.03).rotation.z = -k * 0.52
  } else {
    ball(form, role === 1 ? 0x36c2bc : cream, 0, -0.339, 0, 0.315, 0.081, 0.27)
    if (role === 1) {
      ball(form, blue, 0.18, -0.447, 0.216, 0.067, 0.164, 0.049).rotation.z = 0.38
      ball(form, 0x159f9e, 0.12, -0.355, 0.24, 0.074)
      const berry = group(form, 0.12, -0.359, 0.296)
      berry.rotation.z = -0.32
      loft(
        berry,
        0xf4474d,
        [
          [-0.063, 0.005, 0.005],
          [-0.035, 0.038, 0.023],
          [0.012, 0.054, 0.031],
          [0.036, 0.046, 0.02],
          [0.043, 0.004, 0.004]
        ],
        16
      )
      for (const k of [-1, 0, 1]) {
        ball(berry, 0x66ae59, k * 0.024, 0.041, 0.009, 0.015, 0.03, 0.013).rotation.z = -k * 0.92
        ball(berry, 0xffd384, k * 0.025, k ? 0.007 : -0.019, 0.029, 0.004, 0.008, 0.004)
      }
    } else {
      box(form, cream, 0, -0.596, 0.248, 0.027, 0.469, 0.023)
      for (let j = 0; j < 3; j++) ball(form, navy, 0, -0.48 - j * 0.115, 0.258, 0.021)
    }
  }
  cord(
    form,
    0x193043,
    [
      [-0.267, -0.343, 0.129],
      [-0.116, -0.483, 0.257],
      [0.234, -0.83, 0.271]
    ],
    0.037
  )
  box(form, 0xb7c8c7, 0.151, -0.757, 0.281, 0.084, 0.11, 0.045, 0.013).rotation.z = 0.77
  bake(form, satin)
  shadow(body, 0, 0, 0.85, 0.72, -0.877)
  return { root, body, ...faceRig }
}
function arm(car, side, role) {
  const color = [blue, 0x5263a2, orange][role]
  const sleeve = tube(car, color, 0, 0, 0, 0.085, 0.117, 1)
  const fore = tube(car, color, 0, 0, 0, 0.063, 0.081, 1)
  const joint = ball(car, color, 0, 0, 0, 0.089),
    cap = ball(car, color, 0, 0, 0, 0.116)
  const palm = group(car),
    glove = group(palm),
    fold = group(palm)
  ball(glove, white, 0, 0.027, 0, 0.106, 0.113, 0.066)
  ball(glove, white, -side * 0.089, 0.052, 0.012, 0.048, 0.084, 0.046).rotation.z = side * 0.57
  tube(glove, cream, 0, -0.065, 0, 0.098, 0.084, 0.052)
  tube(glove, role === 2 ? 0x14978e : navy, 0, -0.102, 0, 0.085, 0.086, 0.045)
  for (let j = 0; j < 4; j++) {
    const finger = group(j || role === 0 ? fold : glove, side * (j - 1.5) * 0.047, 0.089, 0)
    finger.rotation.z = side * (1.5 - j) * 0.106
    ball(finger, white, 0, 0.057, 0, 0.028, 0.08 - (j === 3 ? 0.019 : 0), 0.033)
  }
  // Retain the original finger shading and cuff paint across repeated changes.
  const fabrics = [glove, fold].map((part) => {
    const mesh = bake(part, satin)
    gloveShade(mesh)
    const color = mesh.geometry.attributes.color
    return { color, original: color.array.slice() }
  })
  const shoulder = new T.Vector3(),
    elbow = new T.Vector3(),
    wrist = new T.Vector3()
  return {
    palm,
    shoulder,
    dye(tint) {
      const ratio = new T.Color(tint)
      const paper = new T.Color(white)
      for (const { color, original } of fabrics) {
        for (let i = 0; i < color.count; i++) {
          const j = i * 3
          if (original[j] < 0.5) continue
          color.setXYZ(i, original[j] * ratio.r / paper.r,
            original[j + 1] * ratio.g / paper.g, original[j + 2] * ratio.b / paper.b)
        }
        color.needsUpdate = true
      }
    },
    solve(curl, bend, relax = 0) {
      fold.rotation.x = -curl * 1.82
      fold.position.set(0, 0.087 * (1 - Math.cos(fold.rotation.x)), -0.087 * Math.sin(fold.rotation.x))
      wrist.set(0, -0.104, 0).applyQuaternion(palm.quaternion).add(palm.position)
      elbow.copy(shoulder).lerp(wrist, 0.48)
      elbow.y -= bend
      elbow.x += side * (0.103 + relax)
      elbow.z += 0.058
      joint.position.copy(elbow)
      cap.position.copy(shoulder)
      between(sleeve, shoulder, elbow)
      between(fore, elbow, wrist)
    }
  }
}

function perform(hand, k, move, t, amount, dt, narrow, back, facing) {
  const { palm } = hand,
    dir = /left/i.test(move) ? -1 : 1
  const hard = move.startsWith('hard'),
    point = /left|right/i.test(move)
  const active = hard || move === 'slow' || move === 'stop' || (point ? dir === k : k === 1)
  const a = active ? amount : 0
  let x = k * 0.3,
    y = -0.25,
    z = narrow ? -0.789 : -0.732,
    rx = -0.23,
    ry = -k * 0.15,
    rz = 0,
    curl = 0
  if (point) {
    x = dir * (hard ? -0.108 + 0.391 * clamp((t - 0.08) * 3.1, 0, 1) : 0.25) + (hard ? k * 0.114 : 0)
    y = -0.19 + (hard ? -k * dir * 0.102 : 0)
    rz = -dir * (hard ? 1.19 : 1.51)
    curl = hard ? 0.08 : 1
  } else if (move === 'stop') {
    x = -k * 0.121
    y = -0.238
    rz = k * 0.76
    rx = -0.08
    z += k * 0.08
  } else if (move === 'straight') {
    x = 0.124
    y = -0.224
    rx = -1.04
    ry = -0.35
    rz = 0.08
    z = -0.74
  } else if (move === 'faster') {
    x = 0.175
    y = -0.193 + 0.053 * Math.sin(t * 20)
    rx = -0.67 + 0.65 * Math.cos(t * 20)
    z -= 0.06 * Math.sin(t * 20)
  } else if (move === 'slow') {
    x = k * 0.217
    y = -0.291 + 0.08 * Math.cos(t * 17)
    rx = -1.57 + 0.21 * Math.cos(t * 17)
  }
  if (back && !facing) {
    x -= narrow ? 0.094 : 0.153
    y -= 0.042
  }
  // Face the Caller. Use screen-space left and right even though the
  // frog is looking back. Bring the palm forwards, below the chin.
  if (facing) {
    z = -1.075
    y -= 0.11
    if (move === 'straight') rx = -0.18
    if (move === 'faster') rx = -0.06 + 0.3 * Math.cos(t * 20)
  }
  const restX = k * 0.312,
    restY = facing ? -0.702 : -0.61
  const ease = 1 - Math.exp(-dt * 32)
  const w = facing ? (narrow ? 0.77 : 0.95) : narrow ? 0.47 : 0.9
  palm.position.x += ((restX + (x - restX) * a) * w - palm.position.x) * ease
  palm.position.y += (restY + (y - restY) * a - palm.position.y) * ease
  palm.position.z += ((facing ? -1.32 : -0.473) * (1 - a) + z * a - palm.position.z) * ease
  palm.rotation.x += ((facing ? -0.53 : -1.18) * (1 - a) + rx * a - palm.rotation.x) * ease
  palm.rotation.y += (ry * a - palm.rotation.y) * ease
  palm.rotation.z += (-k * 0.08 + (rz + k * 0.08) * a - palm.rotation.z) * ease
  hand.solve(0.28 + (curl - 0.28) * a, 0.17 - 0.045 * a)
}

// These arms live in the actor's frame, separate from the sign and
// steering solvers. Their ordinary hand poses keep updating off camera.
function seatedGesture(hand, side, { choice, time, weight }) {
  const beat = Math.sin(time * 10), laugh = Math.sin(time * 21)
  let x = 0.27, y = -0.61, z = 0.3, tilt = 0, curl = 0.22, pitch = -0.86
  switch (choice) {
    case 0:
      if (side < 0) {
        x = 0.5 + beat * 0.045
        y = -0.055 + 0.04 * beat
        z = 0.23
        tilt = 0.46 * Math.sin(time * 15)
        pitch = -0.08
        curl = 0
      }
      break
    case 1:
      x = 0.17
      y = -0.43 + 0.043 * laugh
      z = 0.35
      tilt = 0.45
      pitch = -0.26
      curl = 0.75
      break
    case 2:
      x = 0.114
      y = -0.405 + 0.026 * beat
      z = 0.36
      tilt = 0.46
      pitch = 0
      curl = 0.38
      break
    case 3:
      x = 0.34
      y = -0.16 + 0.028 * beat
      z = 0.28
      tilt = 0.25
      pitch = -0.14
      curl = 0
      break
    case 4:
      x = 0.425 + 0.04 * Math.cos(time * 10)
      y = -0.22 + side * 0.23 * beat
      z = 0.24
      tilt = -0.28 + beat * 0.2
      pitch = -0.17
      curl = 0.83
      break
    case 5:
      x = 0.33 + side * 0.035
      y = -0.29 + side * 0.086 + 0.02 * Math.sin(time * 4)
      z = 0.3
      tilt = side * -0.91
      pitch = -0.2
      break
  }
  hand.shoulder.set(side * 0.25, -0.41, 0.03)
  hand.palm.position.set(side * 0.27, -0.61, 0.3)
  hand.palm.position.x += ((choice === 5 ? -x : x * side) - hand.palm.position.x) * weight
  hand.palm.position.y += (y + 0.61) * weight
  hand.palm.position.z += (z - 0.3) * weight
  hand.palm.rotation.set(-0.86 + (pitch + 0.86) * weight, 0, side * tilt * weight)
  hand.solve(curl, 0.145)
}

export function cast(car) {
  // Each seat owns its body and both arms, even while the van is parked.
  const places = { skipper: group(car), dot: group(car), pip: group(car) }
  const [driver, caller, player] = Object.values(places).map((p, i) => actor(p, i))
  const working = Object.values(places).map((place) => group(place))
  const reach = working[2]
  const arms = working.map((p, i) => sides.map((k) => arm(p, k, i)))
  const gestures = []
  const wheelPoint = new T.Vector3(),
    target = new T.Vector3()
  let old,
    prior,
    glance = 0,
    talk = 0,
    alert = 0,
    nod = 0,
    stress = 0,
    relief = 0
  function update(r, dt, t, back, signal, msg, waiting, reduced, wheel, camera, lag, inspection, role, facingRear) {
    const facing = role === 'dot'
    caller.head.visible = !facing
    driver.head.visible = role !== 'skipper'
    for (const rig of working) rig.visible = true
    for (const rig of gestures) rig.visible = false
    reach.visible = role !== 'skipper'
    if (facing || role === 'skipper') inspection = true
    const fresh = old !== r
    if (fresh) {
      old = r
      prior = null
      glance = talk = alert = stress = nod = relief = 0
    }
    const motion = +!reduced,
      approach = clamp((Math.abs(r.x - center(r.s)) - 3.6) * 0.44, 0, 1)
    const age = msg ? t - msg.at : 100
    if (msg && prior !== msg) {
      prior = msg
      if (msg.misread || msg.unclear) stress = Math.min(1, stress + 0.44)
      else {
        relief = stress
        stress *= 0.4
      }
    }
    stress *= Math.exp(-dt * 0.29)
    relief *= Math.exp(-dt * 2.3)
    const mix = 1 - Math.exp(-dt * 13)
    const done = +r.ended
    glance += ((waiting || age < 0.55 ? 1 : 0) - glance) * mix
    talk += ((age < 0.61 && !msg?.unclear ? 1 : 0) - talk) * mix
    nod += ((age < 0.28 && !msg?.unclear ? 1 : 0) - nod) * mix
    alert += (Math.min(1, stress + approach + (r.bump > 0 ? 0.94 : 0) + (r.blocked ? 0.5 : 0)) - alert) * mix
    const p = back ? 0 : 0.593,
      z = back ? 1.53 : 0.45
    driver.root.position.set(-0.759, 1.563, -0.176)
    caller.root.position.set(back ? 0.767 : -0.038, 1.59, back ? -0.122 : 1.28)
    player.root.position.set(p, 1.78, z)
    driver.root.rotation.y = 2.98
    caller.root.rotation.y = back ? -0.55 : Math.PI - 0.18
    player.root.rotation.y = Math.PI - 0.12
    if (facingRear) {
      caller.root.position.set(0.7, 1.68, -0.15)
      player.root.position.set(0, 1.77, 1.53)
      player.root.rotation.y = Math.PI - 0.39
    } else if (facing) {
      caller.root.position.set(0.12, 1.73, 1.48)
      player.root.position.set(0.69, 1.77, -0.12)
      player.root.rotation.y = -0.35
    }
    if (player.head.userData.inspect !== inspection) {
      player.head.userData.inspect = inspection
      player.head.traverse((node) => node.layers.set(inspection ? 0 : 1))
    }

    for (const [i, c] of [driver, caller, player].entries()) {
      const wave = Math.sin(t * (2.28 + i * 0.32) + i * 4) * motion
      c.body.position.y = wave * 0.009
      c.head.position.set(
        -lag * 0.039,
        0.012 * wave + lag * 0.039 + done * 0.056 * Math.sin(t * 9 + i) * motion,
        -alert * 0.045
      )
      c.head.rotation.z =
        lag * 0.08 + wave * (i === 1 ? 0.073 : 0.025) + (i === 1 ? stress * 0.36 : relief * 0.087)
      c.head.rotation.x = (i === 0 ? nod * 0.17 : glance * 0.12) + 0.028 * wave - alert * 0.125
      c.head.rotation.y =
        i === 0
          ? -0.63 - 0.31 * nod - 0.16 * Math.max(0, Math.sin(t * 0.95)) * motion
          : i === 1
            ? (back ? -0.018 : 0) +
              0.083 * wave +
              glance * (back ? 0.24 : -0.24) +
              talk * (back ? -0.51 : 0.58)
            : r.wheel * 0.41 + 0.093 * motion * Math.sin(t * 1.41)
      c.head.scale.set(1 + alert * 0.05, 1 - alert * 0.07 + 0.023 * wave, 1 + alert * 0.025)
      c.pose(
        t,
        motion,
        i === 1 ? talk : 0,
        alert,
        i === 1 ? glance * (back ? -1 : 1) - talk * 0.87 : Math.sin(t * 1.8 + i) * motion,
        done,
        lag
      )
    }
    reach.position.copy(camera.position)
    if (role === 'skipper') reach.position.set(0.56, 1.78, 0.42)
    reach.position.y -= 0.015
    reach.rotation.y = camera.rotation.y
    const u = signal ? t - signal.time : 10,
      move = signal?.move || ''
    const amount = Math.max(0, Math.min(1, u * 7, ((facing ? 1.26 : 0.79) - u) * 4.9))
    for (let j = 0; j < 2; j++) {
      const k = sides[j],
        d = arms[0][j],
        c = arms[1][j]
      d.shoulder.copy(driver.root.position)
      d.shoulder.x += k * 0.264
      d.shoulder.y -= 0.415
      wheelPoint
        .set(k * 0.277, 0.074, 0.008)
        .applyQuaternion(wheel.quaternion)
        .add(wheel.position)
      d.palm.position.copy(wheelPoint)
      d.palm.rotation.set(-1.29, k * 0.08, -k * 0.34 + wheel.rotation.z)
      d.solve(0.91 + alert * 0.14, 0.125 - alert * 0.032)
      c.shoulder
        .set(k * 0.255, -0.421, 0.018)
        .applyQuaternion(caller.root.quaternion)
        .add(caller.root.position)
      const lift = Math.max(done, talk, alert * 0.38)
      target.set(k * (0.252 - 0.048 * lift), -0.646 + 0.32 * lift + done * 0.48, 0.31 + 0.14 * lift)
      target
        .applyAxisAngle(up, caller.root.rotation.y + caller.head.rotation.y * 0.89)
        .add(caller.root.position)
      c.palm.position.copy(target)
      c.palm.rotation.set(
        -1.04 + 0.94 * lift,
        caller.root.rotation.y + k * 0.64 * lift,
        k * (0.18 - 0.53 * lift)
      )
      c.solve(0.31 - 0.27 * lift, 0.13)
      arms[2][j].shoulder
        .set((facing ? k : -k) * 0.251, -0.435, 0.041)
        .applyQuaternion(player.root.quaternion)
        .add(player.root.position)
        .sub(reach.position)
        .applyAxisAngle(up, -reach.rotation.y)
      perform(arms[2][j], k, move, u, amount, fresh ? 1 : dt, camera.aspect < 0.82, back, facing)
    }
  }
  const friends = {}
  for (const [index, name] of ['skipper', 'dot', 'pip'].entries()) {
    const actor = [driver, caller, player][index]
    const figure = actor.root.clone()
    const rig = group(actor.root)
    const hands = sides.map((k) => arm(rig, k, index))
    rig.visible = false
    gestures.push(rig)
    friends[name] = {
      root: actor.root,
      gesture(action) {
        working[index].visible = false
        rig.visible = true
        for (const [j, hand] of hands.entries()) seatedGesture(hand, sides[j], action)
      },
      head: actor.head,
      figure,
      hat(index) {
        wearHat(actor.head, index)
        wearHat(figure, index)
      },
      hand: arms[index][1].palm.clone(),
      dye: (tint) => [...arms[index], ...hands].forEach((arm) => arm.dye(tint))
    }
  }
  return { driver, caller, player, update, friends, places }
}
