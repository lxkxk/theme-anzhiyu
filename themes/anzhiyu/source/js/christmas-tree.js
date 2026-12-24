/**
 * 首页圣诞树。枝叶和挂饰只画一次，前景逐帧绘制绕树的金光、星芒和飘雪。
 * 画面采用 440 × 540 的设计坐标，树干位于横向中心，适配时等比缩放。
 */
const width = 440, height = 540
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
    const left = box.width / 2 + Math.min(225, box.width * .24)
    h = Math.min(635, box.height * .76, (box.width - left - 34) * height / width)
    x = (box.width + left - 34) / 2
    y = box.height * .51
  } else {
    const top = stamp ? info.bottom - box.top : 50
    // 下方同时留出音乐胶囊、下滑箭头和安全区。矮屏改放邮戳左上角的空位。
    const bottom = stamp ? box.height - 68 : info.top - box.top
    h = Math.min(box.width * 1.04, Math.max(0, bottom - top) * 1.08, 440)
    x = box.width / 2
    y = (top + bottom) / 2
    if (stamp && h < 145) {
      h = Math.min(box.width * .42, Math.max(0, info.top - box.top - 58), 175)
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

// 缓存画好的树。画布仅覆盖树周围，不创建全屏高分辨率图层。
function createScene(canvas) {
  const scale = Math.min(2, Math.max(1, canvas.clientHeight * window.devicePixelRatio / height))
  const still = document.createElement('canvas')
  canvas.width = still.width = Math.round(width * scale)
  canvas.height = still.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  const art = still.getContext('2d')
  const glow = makeGlow()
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

  // 每轮约十秒。2.8 秒成形，停留后用两秒淡出，余下时间留给原壁纸。
  return seconds => {
    const p = clamp(seconds / 2.8)
    const fade = smooth(seconds / .55) * smooth((8 - seconds) / 2)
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
  }
}

/**
 * 每次进入首页独立播放。关闭档期、用户减少动态效果或 PJAX 离开时清理。
 * @param {HTMLElement} header 本轮首页页头
 * @param {number} end 北京时间 12 月 30 日零点的时间戳（毫秒）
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
    if (elapsed >= 8000) {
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
