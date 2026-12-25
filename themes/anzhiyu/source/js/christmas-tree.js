/**
 * 首页圣诞树。枝叶和挂饰只画一次，前景逐帧绘制绕树的金光、星芒和飘雪。
 * 画面采用 600 × 540 的设计坐标，为雪橇横向飞行留白，适配时等比缩放。
 */
const width = 600, height = 540
const tau = Math.PI * 2
const clamp = value => Math.max(0, Math.min(1, value))
const smooth = value => clamp(value) ** 2 * (3 - 2 * clamp(value))

// 预先生成光晕贴图，避免每帧为每一盏灯创建径向渐变。
function makeGlow() {
  const lamp = document.createElement('canvas')
  lamp.width = lamp.height = 96
  const ctx = lamp.getContext('2d')
  const light = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  light.addColorStop(0, '#fffce7')
  light.addColorStop(.1, '#fff0a8ed')
  light.addColorStop(.26, '#ffc35580')
  light.addColorStop(.52, '#ffac3230')
  light.addColorStop(1, '#ffac3200')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 96, 96)
  return lamp
}

// 灯和雪粒共用的圆点。坐标、半径均为设计尺寸。
function dot(ctx, x, y, radius, color) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, tau)
  ctx.fillStyle = color
  ctx.fill()
}

// 从下到上叠放弯垂的松枝，枝梢的雪线和深色底层分开绘制。
function paintPine(ctx, random) {
  const pine = ['#092f32', '#0c4743', '#12614f', '#1c7960', '#368e70']
  ctx.fillStyle = '#74422a'
  ctx.fillRect(-9, 415, 18, 54)
  ctx.lineCap = 'round'
  for (let tier = 9; tier >= 0; tier--) {
    const span = 23 + 16.3 * tier
    const root = 78 + 35 * tier
    // 先铺实每层枝冠，再画向外生长的羽状细枝。
    ctx.fillStyle = pine[0]
    ctx.beginPath()
    ctx.moveTo(0, root - 10)
    ctx.quadraticCurveTo(span * .32, root + 48, span * .92, root + 64)
    ctx.quadraticCurveTo(0, root + 105, -span * .92, root + 64)
    ctx.quadraticCurveTo(-span * .32, root + 48, 0, root - 10)
    ctx.fill()
    const count = 5 + tier * 2
    for (let n = 0; n < count; n++) {
      const side = n % 2 ? 1 : -1
      const reach = 1 - n / count
      const dx = side * span * reach * (.9 + random() * .17)
      const dy = 55 + 27 * (1 - reach) + random() * 13
      const y = root + random() * 8
      // 每组小枝合成一个路径，减少移动端首帧的绘制次数。
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath()
        for (let j = 0; j < 18; j++) {
          const t = .13 + j * .049
          const px = dx * t * t
          const py = y + dy * (1.48 * t - .48 * t * t) - layer * 3
          const length = (1 - .6 * t) * (11 + 15 * random())
          ctx.moveTo(px, py)
          ctx.quadraticCurveTo(px + side * length * .5, py + 3,
            px + side * length * (.3 + random()), py + length * (.2 + random() * .9))
        }
        ctx.strokeStyle = pine[layer + Math.floor(random() * 2)]
        ctx.lineWidth = [6, 3.2, 1.6][layer]
        ctx.stroke()
      }
      // 不规则的短雪线勾出枝梢，保留松针间透出的暗部。
      if (random() < .77) {
        ctx.strokeStyle = random() < .5 ? '#a0dececb' : '#dbf7e7e0'
        ctx.lineWidth = 1.2 + random() * 2.1
        ctx.beginPath()
        ctx.moveTo(dx * .61, y + dy * .8 - 5)
        ctx.quadraticCurveTo(dx * .83, y + dy - 6, dx + side * 6, y + dy - 1)
        ctx.stroke()
      }
    }
  }
}

// 成串的金灯垂在枝条前方。记录少量灯的位置供动画层轮流点亮。
function paintDecorations(ctx, glow, random) {
  const lights = []
  for (let row = 0; row < 6; row++) {
    const half = 29 + row * 24
    const y = 130 + row * 53
    const bulbs = 6 + row * 4
    const chain = new Path2D()
    for (let j = 0; j <= bulbs; j++) {
      const u = j / bulbs * 2 - 1
      const x = half * u
      const py = y + (1 - u * u) * (12 + row * 2.8) + (row % 2 ? 1 : -1) * u * 12
      chain.lineTo(x, py)
      ctx.drawImage(glow, x - 12, py - 12, 24, 24)
      dot(ctx, x, py, 1.8 + random(), '#fff6ce')
      if (j % 3 === 0) lights.push({ x, y: py, phase: random() * tau })
    }
    ctx.strokeStyle = '#ffdd8fce'
    ctx.lineWidth = 1.1
    ctx.stroke(chain)
  }

  // 玻璃球上的反光保持在左上方。错开挂点，让各层大小和色彩有区别。
  const palette = [
    ['#ffb19a', '#e33332', '#861329'],
    ['#fff8cc', '#ffc657', '#b35a16'],
    ['#ffffff', '#d8eee9', '#619294']
  ]
  for (let row = 0; row < 6; row++) {
    const count = row + 2
    for (let j = 0; j < count; j++) {
      const u = (j + .35 + random() * .3) / count * 2 - 1
      const x = u * (32 + row * 26)
      const y = 169 + row * 53 + 16 * (1 - u * u) + random() * 12
      const r = 4.5 + random() * 4.5 + row * .45
      const colors = palette[(j + row * 2) % palette.length]
      const ball = ctx.createRadialGradient(x - .34 * r, y - .38 * r, 0, x, y, r)
      ball.addColorStop(0, colors[0])
      ball.addColorStop(.48, colors[1])
      ball.addColorStop(1, colors[2])
      ctx.fillStyle = '#f5ce79'
      ctx.fillRect(x - 2, y - r - 3, 4, 5)
      dot(ctx, x, y, r, ball)
      dot(ctx, x - .34 * r, y - .38 * r, r * .19, '#fffce8')
    }
  }
  return lights
}

// 交替明暗的十个切面组成树顶金星。
function paintStar(ctx, glow, intensity) {
  const radius = 28
  const halo = 75 + 12 * intensity
  ctx.drawImage(glow, -halo, 66 - halo, halo * 2, halo * 2)
  for (let i = 0; i < 10; i++) {
    ctx.beginPath()
    ctx.moveTo(0, 66)
    for (let j = i; j <= i + 1; j++) {
      const angle = j * Math.PI / 5
      const r = j % 2 ? radius * .44 : radius
      ctx.lineTo(Math.sin(angle) * r, 66 - Math.cos(angle) * r)
    }
    ctx.fillStyle = ['#fffadc', '#ffc44d', '#fff0a6', '#e89222'][i % 4]
    ctx.fill()
  }
}

// 窄屏用标题上方留白。跨年邮戳出现时改在社交按钮下方，避开烟花邀请。
function placeTree(header, canvas) {
  const box = header.getBoundingClientRect()
  const info = header.querySelector('#site-info').getBoundingClientRect()
  const wide = box.width >= 960 || (box.width >= 680 && box.height < 480)
  const stamp = header.querySelector('#new-year-postmark.is-active')
  let h, x, y
  if (wide) {
    const left = box.width / 2 + Math.min(215, box.width * .25)
    h = Math.min(635, box.height * .76, (box.width - left - 14) * height / width)
    x = (box.width + left - 14) / 2
    y = box.height * .51
  } else {
    const top = stamp ? info.bottom - box.top : 50
    // 下方同时留出音乐胶囊、下滑箭头和安全区。矮屏改放邮戳左上角的空位。
    const bottom = stamp ? box.height - 68 : info.top - box.top
    h = Math.min(box.width * height / width, Math.max(0, bottom - top) * 1.08, 440)
    x = box.width / 2
    y = (top + bottom) / 2
    if (stamp && h < 145) {
      h = Math.min(box.width * .34, Math.max(0, info.top - box.top - 58), 175)
      x = box.width * .2
      y = 52 + h / 2
    }
  }
  const w = h * width / height
  Object.assign(canvas.style, {
    width: w + 'px', height: h + 'px', left: (x - w / 2) + 'px', top: (y - h / 2) + 'px'
  })
}

// 以金色笔尖绕树上升，前一小段轨迹逐渐变细，树梢亮起后才点亮金星。
function paintTrail(ctx, glow, progress) {
  let x, y
  for (let j = 38; j >= 0; j--) {
    const p = Math.max(0, progress - j * .0019)
    const angle = p * tau * 5
    const size = 1 - j / 40
    x = (173 - 162 * p) * Math.sin(angle)
    y = 465 - 399 * p + (17 - 12 * p) * Math.cos(angle)
    if (j < 38) {
      ctx.lineWidth = size * 3.5
      ctx.strokeStyle = 'rgba(255,224,142,' + size + ')'
      ctx.lineTo(x, y)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(x, y)
    if (j % 4 === 0) ctx.drawImage(glow, x - 14, y - 14, 28, 28)
  }
  ctx.drawImage(glow, x - 36, y - 36, 72, 72)
  dot(ctx, x, y, 4, '#fffdeb')
}

// 雪橇与人物用固定的矢量轮廓，复用解析结果。活动关节在各自的局部坐标里旋转。
const paths = new Map()
function shape(ctx, outline, fill, stroke, weight = 2) {
  if (!paths.has(outline)) paths.set(outline, new Path2D(outline))
  const path = paths.get(outline)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(path)
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = weight
    ctx.stroke(path)
  }
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, tau)
  ctx.fillStyle = color
  ctx.fill()
}

// 同一只礼盒先由手套托住，离手后切换到场景坐标，落地仍然沿用同一造型。
function paintGift(ctx, x, y, rotation, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.scale(size, size)
  shape(ctx, 'M-29 -15H29V24Q29 28 25 28H-25Q-29 28 -29 24Z', '#df2137', '#81172b', 2.6)
  shape(ctx, 'M15 -15H29V25L26 28H15Z', '#aa132f')
  shape(ctx, 'M-32 -24H32V-10H-32Z', '#ff5143', '#891a2f')
  shape(ctx, 'M-6 -24H6V28H-6Z', '#ffc544')
  shape(ctx, 'M-6 -23H-2V27H-6ZM-30 -22H30V-19H-30Z', '#ffed92')
  shape(ctx, 'M0 -24C-41 -25 -22 -56 -8 -38L0 -26C12 -56 36 -32 13 -27Z', '#ee931d', '#ffdb61', 4)
  dot(ctx, 0, -27, 6, '#fff1a5')
  for (const side of [-1, 1]) {
    dot(ctx, 16 * side, 1, 2, '#ffe5b6')
    dot(ctx, 20 * side, 16, 2, '#ffe5b6')
  }
  ctx.restore()
}

// 奔跑时后腿蹬伸、前腿收拢。远侧提前半个步幅，蹄尖随小腿转动。
function paintLeg(ctx, front, far, phase) {
  const step = phase + (far ? 2.7 : 0) + (front ? 0 : 1.3)
  const fur = far ? '#763522' : '#b86131'
  ctx.save()
  ctx.translate((front ? 26 : -26) + (far ? -4 : 3), 7)
  ctx.rotate((front ? -.55 : .65) + .54 * Math.sin(step))
  shape(ctx, 'M-10 -7Q-12 9 -5 29Q0 36 5 29L10 -4Z', fur, '#562921', 1.8)
  ctx.translate(0, 28)
  ctx.rotate((front ? .63 : -.5) + .62 * Math.cos(step))
  shape(ctx, 'M-5 0L-4 24H4L5 0Z', fur, '#562921', 1.6)
  shape(ctx, 'M-5 21H5L10 29Q6 33 -5 30Z', '#38212a')
  ctx.restore()
}

function paintDeer(ctx, glow, stride) {
  paintLeg(ctx, true, true, stride)
  paintLeg(ctx, false, true, stride)
  // 尾梢、背脊、胸前的浅色绒毛与金铃。
  shape(ctx, 'M-36 -6Q-62 -7 -61 -30Q-43 -30 -34 -14Z', '#fff2d5', '#592719', 2.7)
  shape(ctx, 'M-44 5C-55 -26 -20 -35 12 -23Q31 -19 34 -53L61 -43C54 -17 56 14 33 21Q18 26 2 18Q-36 30 -44 5Z', '#c77137', '#542619', 3)
  shape(ctx, 'M-26 12Q5 16 27 4L51 -33Q52 13 32 20Q11 24 4 17Z', '#ffe5b6')
  for (const [x, y] of [[-30,-9],[-19,-14],[-8,-8],[-22,-3]]) dot(ctx, x, y, 2.7, '#fff2c6')
  paintLeg(ctx, false, false, stride)
  paintLeg(ctx, true, false, stride)
  shape(ctx, 'M24 -34L54 -22', null, '#761b22', 12)
  shape(ctx, 'M24 -36L54 -24', null, '#ef3633', 7)
  dot(ctx, 49, -20, 7, '#ffbd32')
  dot(ctx, 47, -23, 2.6, '#fffab1')

  ctx.save()
  ctx.translate(46, -58)
  ctx.rotate(Math.sin(stride + .5) * .08)
  const antlers = 'M-6 -19Q-28 -33 -24 -62M-24 -45Q-39 -46 -41 -59M-20 -36Q-10 -42 -11 -55M8 -19Q22 -39 16 -62M18 -44Q33 -51 30 -65M17 -36Q7 -43 6 -52'
  shape(ctx, antlers, null, '#572918', 8)
  shape(ctx, antlers, null, '#dc9552', 4)
  shape(ctx, 'M-16 -10Q-41 0 -42 -24Q-29 -30 -14 -19M10 -17Q20 -34 35 -28Q33 -9 17 -9', '#ce753e', '#58291e', 3)
  shape(ctx, 'M-21 -13Q-33 -12 -37 -21Q-30 -22 -21 -13', '#ffb399')
  shape(ctx, 'M-23 -7C-24 -36 16 -37 23 -12C25 -6 37 -7 37 7Q36 26 10 25Q-19 26 -23 -7Z', '#d88443', '#59291e', 3)
  oval(ctx, 17, 10, 20, 14, '#ffe6bc')
  oval(ctx, 4, -6, 4.3, 6.2, '#281e28')
  dot(ctx, 5, -8, 1.6, 'white')
  oval(ctx, -6, 4, 6.5, 3.4, '#f29271')
  shape(ctx, 'M11 12Q17 18 24 12', null, '#5b261e', 2.4)
  ctx.drawImage(glow, 10, -23, 46, 46)
  oval(ctx, 33, 0, 8, 6.7, '#482329')
  dot(ctx, 31, -2, 2.2, '#ffe6b6')
  ctx.restore()
}

// 根据伸手进度和挥手幅度求手套中心，递出与抛落共用这个锚点。
function glove(reach, wave, time) {
  const angle = .35 - reach * .56 - wave * (1.18 + .23 * Math.sin(time * 12))
  const length = 35 + 34 * reach + 26 * wave
  return { x: 24 + length * Math.cos(angle), y: -65 + length * Math.sin(angle), angle }
}

// 圣诞老人随雪橇俯仰。递出时探身，松手后抬起手套挥手。
function paintSanta(ctx, time, reach, wave) {
  ctx.save()
  ctx.translate(0, -38)
  ctx.rotate(.15 * reach + .022 * Math.sin(time * 3))
  shape(ctx, 'M-58 12Q-50 -65 -6 -66Q37 -66 47 12Z', '#cf1835', '#721c29', 3)
  shape(ctx, 'M-33 -16L-45 12H-22L-16 -26Z', '#f03a3c')
  dot(ctx, 7, -8, 4, '#ffd068')
  ctx.translate(-3, -76)
  ctx.rotate(-.085 + .06 * Math.sin(time * 2.8))
  // 毛边红帽、脸颊、两撇胡子和蓬松的大胡须。
  shape(ctx, 'M-44 -7C-65 -11 -55 21 -43 24C-52 40 -34 58 -20 54Q-10 79 12 62C29 70 44 48 40 38Q61 30 46 -3Z', '#fff8e5', '#803038', 3)
  shape(ctx, 'M-43 25Q-28 53 -17 42Q-6 68 15 49Q27 56 40 38Q32 65 12 60Q-8 75 -20 51Q-44 51 -43 25', '#d9e1ec')
  oval(ctx, 4, -4, 39, 35, '#ffbc8c')
  oval(ctx, -21, 5, 11, 7, '#f58a78')
  oval(ctx, 32, 4, 9, 6, '#f58a78')
  shape(ctx, 'M-40 -22Q-43 -49 -23 -64Q-57 -60 -67 -34Q-57 -81 -19 -83Q25 -88 42 -22Z', '#ce1731', '#741d30', 3)
  shape(ctx, 'M-29 -31Q-15 -63 -24 -70Q-3 -77 18 -48L28 -26Z', '#ff493e')
  dot(ctx, -67, -34, 13, '#fff9db')
  shape(ctx, 'M-43 -30Q-3 -45 42 -30Q55 -21 42 -9Q4 -20 -42 -9Q-55 -15 -43 -30Z', '#fff8ea', '#a94b45', 2)
  for (const x of [-9, 23]) {
    const blink = Math.cos(time * 3.4) > .989
    oval(ctx, x, -1, 3.6, blink ? .8 : 5.1, '#2e1b2b')
    if (!blink) dot(ctx, x + 1, -3, 1.35, 'white')
  }
  oval(ctx, 9, 25, 11, 8, '#8a2333')
  shape(ctx, 'M8 13Q-3 3 -17 16Q-23 22 -32 17Q-21 37 8 21Q33 35 42 17Q35 21 28 15Q18 4 8 13', '#fffefa', '#e7b4a0', 1.5)
  oval(ctx, 9, 10, 11, 8, '#f0755c')
  oval(ctx, 6, 7, 4, 2, '#ffc399')
  ctx.restore()

  // 手套末端是礼物的锚点，挥手时以肩关节为圆心。
  const { x, y, angle } = glove(reach, wave, time)
  ctx.beginPath()
  ctx.moveTo(23, -62)
  ctx.quadraticCurveTo(42, -34 + wave * -44, x, y)
  for (const [color, weight] of [['#801b2a', 29], ['#ed3037', 23]]) {
    ctx.strokeStyle = color
    ctx.lineWidth = weight
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  oval(ctx, 9, 0, 15, 12, '#083e3e')
  oval(ctx, 8, -9, 6, 8, '#106754')
  oval(ctx, -5, 0, 7, 16, '#fff9e7')
  ctx.restore()
  return { x, y }
}

function paintSled(ctx) {
  // 金色滑橇、深红车厢与车头卷边。
  shape(ctx, 'M-59 -9L-65 20M47 -10L53 20M-96 21H65Q103 18 93 -1Q88 -10 81 -1', null, '#77391c', 10)
  shape(ctx, 'M-59 -9L-65 20M47 -10L53 20M-96 21H65Q103 18 93 -1Q88 -10 81 -1', null, '#ffc450', 5)
  shape(ctx, 'M-104 -82C-54 -86 -69 -47 -23 -45H48Q65 -45 67 -60Q65 -73 55 -63C62 -87 95 -67 84 -43Q73 -11 49 1H-58Q-90 -13 -92 -54Z', '#b30d2b', '#641932', 4)
  shape(ctx, 'M-83 -58Q-66 -29 -23 -29H68Q61 -15 45 -7H-49Q-76 -19 -83 -58', '#ef3037')
  shape(ctx, 'M-104 -82C-54 -86 -69 -47 -23 -45H48Q65 -45 67 -60Q65 -73 55 -63M-55 0H49', null, '#ffda71', 5)
  shape(ctx, 'M-3 -38L1 -27L14 -23L1 -20L-3 -9L-7 -20L-20 -23L-7 -27Z', '#fff2ac')
  for (const x of [-52, -33, 27, 46]) dot(ctx, x, -23, 2.7, '#ffd875')
}

// 各段共享同一条时间轴，跳帧和恢复播放时也能根据当前秒数还原礼物位置。
const releaseAt = 6.7
const landAt = 7.55
const fadeEnd = 13

function flight(time) {
  const arrive = smooth((time - 2.75) / 2.65)
  const leave = smooth((time - 8.15) / 2.35)
  return {
    x: -107 - 112 * (1 - arrive) + 267 * leave,
    y: 336 - 233 * (1 - arrive) - 244 * leave + 4 * Math.sin(time * 3.6),
    angle: .2 * Math.sin(arrive * Math.PI) - .29 * Math.sin(leave * Math.PI) + .018 * Math.sin(time * 3),
    size: .4 + .63 * arrive - .77 * leave
  }
}

// 礼物的抛物线从手套离开那一刻开始。落地后短促回弹，缎带边缘迸出小星点。
function deliverGift(ctx, glow, time, hand, pose) {
  const fall = clamp((time - releaseAt) / (landAt - releaseAt))
  const bounce = clamp((time - landAt) / .42)
  const turn = pose.angle
  const gripX = hand.x + 33, gripY = hand.y - 16
  const startX = pose.x + pose.size * (gripX * Math.cos(turn) - gripY * Math.sin(turn))
  const startY = pose.y + pose.size * (gripX * Math.sin(turn) + gripY * Math.cos(turn))
  const x = startX + (55 - startX) * fall
  const y = startY + (451 - startY) * fall * fall - 128 * fall * (1 - fall) - 16 * Math.sin(Math.PI * bounce)
  const lift = smooth((time - 5.05) / .56)
  const size = lift * (1 + .33 * fall + .05 * Math.sin(2 * Math.PI * bounce))
  ctx.save()
  if (fall > .4) {
    ctx.save()
    ctx.globalAlpha *= smooth((fall - .4) / .6)
    oval(ctx, 55, 488, 52, 7, '#3d172865')
    ctx.restore()
  }
  const halo = Math.min(81, 72 * size)
  ctx.drawImage(glow, x - halo, y - halo, halo * 2, halo * 2)
  paintGift(ctx, x, y, (.16 * Math.sin(time * 3) - .3 * Math.sin(fall * tau)) * (1 - fall), size)
  const burst = clamp((time - landAt) / 1.25)
  if (burst > 0 && burst < 1) {
    ctx.globalAlpha *= (1 - burst) ** 1.3
    for (let i = 0; i < 22; i++) {
      const a = (i + .5) * Math.PI / 22
      const radius = 30 + Math.sqrt(burst) * (82 + 25 * Math.sin(i * 7))
      const px = x + Math.cos(a) * radius
      const py = 466 - Math.sin(a) * radius + 34 * burst ** 2
      ctx.drawImage(glow, px - 14, py - 14, 28, 28)
      dot(ctx, px, py, 2.6, '#fff8c3')
    }
  }
  ctx.restore()
}

// 先合成完整车队，避免淡出时透过胡须看到衣袖。返回手套在车厢中的位置。
function paintTeam(ctx, glow, time) {
  const reach = smooth((time - 5) / 1.3) * (1 - smooth((time - releaseAt) / .7))
  const wave = smooth((time - 7) / .65) * (1 - smooth((time - 9) / .6))
  const stride = 8 * time
  const deerY = -49 + 7 * Math.sin(stride)
  ctx.lineJoin = ctx.lineCap = 'round'
  // 车尾飞散的金粉有不同的速度，不需要在后台维护粒子队列。
  for (let i = 0; i < 21; i++) {
    const p = (time * .82 + i * .319) % 1
    const r = 9 * (1 - p)
    ctx.drawImage(glow, -69 - 138 * p, 13 + 40 * p * Math.sin(i * 4) - r, 2 * r, 2 * r)
  }
  for (const offset of [0, 9]) {
    ctx.beginPath()
    ctx.moveTo(65, -49 + offset)
    ctx.quadraticCurveTo(160, -5 + offset, 254, deerY - 29 + offset)
    ctx.strokeStyle = '#643229'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.strokeStyle = '#ffd16a'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(226, deerY)
  ctx.rotate(.07 * Math.sin(stride - 1))
  paintDeer(ctx, glow, stride)
  ctx.restore()

  // 车厢后侧的礼物袋和露出的包裹。
  shape(ctx, 'M-109 -58Q-129 -89 -94 -113L-100 -130L-78 -123L-61 -134L-67 -113Q-27 -96 -44 -38Z', '#176753', '#163e36', 3)
  shape(ctx, 'M-95 -113L-65 -110', null, '#ffc456', 6)
  const hand = paintSanta(ctx, time, reach, wave)
  paintSled(ctx)
  return hand
}

// 单独缓存车队的绘制区域。靠近和远离时整体缩放，离场后只保留树下的礼物。
function createDelivery(glow, scale) {
  const team = document.createElement('canvas')
  const brush = team.getContext('2d')
  const density = Math.min(scale, 1.5)
  team.width = Math.ceil(550 * density)
  team.height = Math.ceil(288 * density)
  brush.scale(density, density)
  brush.translate(225, 218)
  const releaseHand = glove(1, 0, releaseAt)
  const releasePose = flight(releaseAt)
  return (ctx, time) => {
    if (time <= 2.75) return
    let hand, pose
    if (time < 10.14) {
      pose = flight(time)
      brush.clearRect(-225, -218, 550, 288)
      hand = paintTeam(brush, glow, time)
      ctx.save()
      ctx.globalAlpha *= smooth((time - 2.75) / .72) * (1 - smooth((time - 9.2) / .94))
      ctx.translate(pose.x, pose.y)
      ctx.rotate(pose.angle)
      ctx.scale(pose.size, pose.size)
      ctx.drawImage(team, -225, -218, 550, 288)
      ctx.restore()
    }
    if (time >= releaseAt) {
      deliverGift(ctx, glow, time, releaseHand, releasePose)
    } else if (time > 5.05) {
      deliverGift(ctx, glow, time, hand, pose)
    }
  }
}

// 缓存画好的树。画布仅覆盖树周围，不创建全屏高分辨率图层。
function createScene(canvas) {
  const scale = Math.min(2, Math.max(1, canvas.clientHeight * window.devicePixelRatio / height))
  const still = document.createElement('canvas')
  canvas.width = still.width = Math.round(width * scale)
  canvas.height = still.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  const art = still.getContext('2d')
  const glow = makeGlow()
  const paintDelivery = createDelivery(glow, scale)
  // 固定构图，窗口旋转和每轮重播时挂饰不跳位。
  let seed = 1225
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (const brush of [ctx, art]) {
    brush.scale(scale, scale)
    brush.translate(width / 2, 0)
  }
  paintPine(art, random)
  const lights = paintDecorations(art, glow, random)
  const flakes = Array.from({ length: 66 }, () => ({
    x: (random() - .5) * 386, y: random() * height,
    speed: 12 + random() * 26, size: .6 + random() * 1.7
  }))

  // 树先成形，雪橇接近时向后让出空间，离场后树与礼物一起淡出。
  return seconds => {
    const p = clamp(seconds / 2.8)
    const fade = smooth(seconds / .55) * smooth((fadeEnd - seconds) / 2)
    ctx.clearRect(-width / 2, 0, width, height)
    if (!fade) return
    ctx.globalAlpha = fade * .68
    for (const flake of flakes) {
      const y = (flake.y + seconds * flake.speed) % height
      const x = flake.x + 9 * Math.sin(seconds + flake.y)
      dot(ctx, x, y, flake.size, '#fffde8')
    }

    // 金色椭圆在树底收束，让枝叶在明暗壁纸上都有落点。
    ctx.globalAlpha = fade
    ctx.save()
    const approach = smooth((seconds - 2.75) / 2.25) * (1 - smooth((seconds - 8.35) / 2))
    const depth = 1 - approach * .2
    ctx.translate(approach * 55, (1 - depth) * 465)
    ctx.scale(depth, depth)
    ctx.lineWidth = 1.6
    ctx.strokeStyle = '#ffe3a2cc'
    ctx.beginPath()
    ctx.ellipse(0, 465, 162, 19, -.035, 0, tau * smooth(seconds / .64))
    ctx.stroke()
    ctx.save()
    const front = 475 - 422 * p
    ctx.beginPath()
    ctx.moveTo(-width / 2, front - 12)
    ctx.quadraticCurveTo(0, front + 26, width / 2, front - 12)
    ctx.lineTo(width / 2, height)
    ctx.lineTo(-width / 2, height)
    ctx.clip()
    ctx.drawImage(still, -width / 2, 0, width, height)
    for (const light of lights) {
      const wave = (.5 + .5 * Math.cos(3.6 * seconds + light.phase)) ** 4
      const r = 10 + wave * 16
      ctx.drawImage(glow, light.x - r, light.y - r, 2 * r, 2 * r)
      if (wave > .5) {
        ctx.fillStyle = '#ffface'
        ctx.fillRect(light.x - .7, light.y - r * .35, 1.4, r * .7)
        ctx.fillRect(light.x - r * .25, light.y - .7, r * .5, 1.4)
      }
    }
    ctx.restore()
    if (p < 1) paintTrail(ctx, glow, p)
    if (seconds >= 2.7) {
      ctx.globalAlpha = fade * smooth((seconds - 2.7) / .36)
      paintStar(ctx, glow, Math.sin(seconds * 3.4))
    }
    ctx.restore()
    paintDelivery(ctx, seconds)
  }
}

/**
 * 每次进入首页独立播放。关闭档期、用户减少动态效果或 PJAX 离开时清理。
 * @param {HTMLElement} header 本轮首页页头
 * @param {number} end 北京时间圣诞档期结束时刻（毫秒），由 header/index.pug 传入
 * @param {MediaQueryList} motion 系统的减少动态效果设置
 */
export function playTree(header, end, motion) {
  if (!header.isConnected || motion.matches || Date.now() >= end || header.querySelector('.christmas-tree')) return
  const canvas = document.createElement('canvas')
  canvas.className = 'christmas-tree'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;pointer-events:none;z-index:1;display:block;max-width:none'
  if (!canvas.getContext('2d')) return
  header.appendChild(canvas)
  const stamp = header.querySelector('#new-year-postmark')
  const trigger = header.querySelector('.new-year-trigger')
  const loading = document.getElementById('loading-box')
  let frame, timer, scene, last, visible = false, elapsed = 0
  const expiry = setTimeout(dispose, end - Date.now())
  const changes = new MutationObserver(sync)
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  viewport.observe(canvas)
  for (const node of [loading, stamp, trigger]) {
    if (node) changes.observe(node, { attributes: true, attributeFilter: ['class'] })
  }

  // 使用时间差控制进度，按约 30 帧绘制。全透明的间隔不安排动画帧。
  function draw(now) {
    if (!canvas.isConnected || Date.now() >= end) return dispose()
    if (last === undefined) last = now
    if (!scene) scene = createScene(canvas)
    if (now - last >= 31) {
      elapsed += Math.min(100, now - last)
      last = now
      scene(elapsed / 1000)
    }
    if (elapsed >= fadeEnd * 1000) {
      elapsed = 0
      timer = setTimeout(sync, 2000)
    } else frame = requestAnimationFrame(draw)
  }

  // 不和加载遮罩或用户主动触发的烟花争抢画面，退到后台或滚出首屏暂停。
  function sync() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    last = undefined
    if (!canvas.isConnected || Date.now() >= end || motion.matches) return dispose()
    placeTree(header, canvas)
    const covered = loading && !loading.classList.contains('loaded')
    const playing = trigger?.classList.contains('is-playing')
    canvas.style.visibility = covered || playing ? 'hidden' : 'visible'
    if (visible && !document.hidden && !covered && !playing) frame = requestAnimationFrame(draw)
  }

  // 从浏览器前进后退缓存恢复时复用画好的枝叶，重新从第一笔开始。
  function onPageShow(event) {
    if (!event.persisted) return
    elapsed = 0
    if (scene) scene(0)
    sync()
  }

  function dispose() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    clearTimeout(expiry)
    changes.disconnect()
    viewport.disconnect()
    window.removeEventListener('resize', sync)
    window.removeEventListener('pageshow', onPageShow)
    document.removeEventListener('visibilitychange', sync)
    document.removeEventListener('pjax:send', dispose)
    motion.removeEventListener('change', sync)
    canvas.remove()
  }

  window.addEventListener('resize', sync)
  window.addEventListener('pageshow', onPageShow)
  document.addEventListener('visibilitychange', sync)
  document.addEventListener('pjax:send', dispose, { once: true })
  motion.addEventListener('change', sync)
  sync()
}
