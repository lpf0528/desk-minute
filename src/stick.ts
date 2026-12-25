export function createStick(c: CanvasRenderingContext2D, mode: number | string, period: number) {
  c.scale(5, 5)
  c.translate(90, 0)
  c.strokeStyle = '#202426'
  const accent = '#00866b'
  const pulses = Math.round(period / 2)
  let pulse = 0
  function point(x: number, y: number, radius = 3.8) {
    c.save()
    c.strokeStyle = accent
    c.lineWidth = radius * .48
    for (const offset of [0, .5]) {
      const t = (pulse + offset) % 1
      c.globalAlpha = .34 * (1 - t) ** 1.5
      c.beginPath()
      c.arc(x, y, radius * (1 + 2.5*t), 0, 2*Math.PI)
      c.stroke()
    }
    c.globalAlpha = 1
    c.beginPath()
    c.arc(x, y, radius, 0, 2*Math.PI)
    c.fillStyle = 'white'
    c.fill()
    c.stroke()
    c.restore()
  }

  // Centre each arrow beside the moving joint, in its local coordinate system.
  function arrow(x: number, y: number, dx: number, dy: number, size = 1) {
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(dy, dx))
    c.scale(size, size)
    c.strokeStyle = accent
    line('M-8 0H8M3 -5L8 0L3 5', 2.6)
    c.restore()
  }
  const line = (d: string, width = 3.4) => {
    c.lineWidth = width
    c.stroke(new Path2D(d))
  }
  function both(draw: (sign: number) => void) {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      draw(sign)
      c.restore()
    }
  }

  function head(u: number, side: number, direction: number) {
    c.beginPath()
    c.arc(0, 0, 15, 0, Math.PI * 2)
    c.lineWidth = 3.4
    c.stroke()
    const horizontal = (side < 0 ? -1 : 1) * direction
    if (mode === 'turn') {
      const x = side * 11
      line(`M${x} -4v8`, 2.4)
      point(x, 0, 2.1)
      arrow(horizontal*27, 0, horizontal, 0, .75)
    } else if (mode === 'blink' || mode === 'rest' || mode === 'gaze') {
      const shut = mode === 'gaze' ? 0 : u
      const gaze = mode === 'gaze' ? side * 3 : 0
      for (const x of [gaze - 5, gaze + 5]) {
        c.strokeStyle = accent
        line(`M${x-2*shut} ${2*shut}q${2*shut} 3 ${4*shut} ${4*(1-shut)}`, 2.3)
      }
      if (mode === 'gaze') arrow(horizontal*26, 2, horizontal, 0, .65)
      else if (mode !== 'rest' || u < 1) both(() => arrow(23, 2, 0, direction, .6))
    }
  }

  // Keep both feet planted during the seated squeeze.
  function profile(u: number, direction: number) {
    const squeeze = mode === 3
    const toe = mode === 'toe'
    const angle = squeeze ? 0 : toe ? -.65*u : .65*u
    const pivot = toe ? 0 : 18
    const x = 18 + pivot * (1 - Math.cos(angle))
    const y = 130 - pivot * Math.sin(angle)
    const lift = squeeze ? 6*u : 0
    // Let the thigh pivot at the knee while the upper body rises as a unit.
    c.save()
    c.translate(0, -lift)
    c.save()
    c.translate(-16, 30)
    head(u, 0, direction)
    c.restore()
    const hipX = -22 + 2*u
    const torso = squeeze
      ? `M-16 45V70C-16 75 ${hipX} 75 ${hipX} 82Q${hipX} 90 -11 90L14 ${86+lift}`
      : 'M-16 45V81Q-16 86 -11 86H14'
    line(`${torso}Q18 ${86+lift} 18 ${91+lift}L${x} ${y+lift}`)
    line('M-16 55L-3 75H17')
    c.restore()
    line('M-31 92H3M-26 92V130', 2.4)
    if (squeeze) {
      line('M18 130H36')
      point(-11, 91-lift)
      arrow(-11, 115-lift, 0, -1)
      return
    }
    arrow(toe ? 48 : 7, 124 - 11*u, 0, -direction)
    c.translate(x, y)
    c.rotate(angle)
    line('M0 0H18')
    point(toe ? 18 : 0, 0)
  }

  return (u: number, side: number, up: boolean, phase: number) => {
    pulse = phase * pulses
    const direction = up ? 1 : -1
    c.clearRect(-90, 0, 180, 148)
    c.save()
    if (mode === 1 || mode === 3 || mode === 'toe') {
      profile(u, direction)
      c.restore()
      return
    }
    const close = ['turn','blink','rest','gaze'].includes(String(mode))
    if (close) {
      c.scale(1.8, 1.8)
      c.translate(0, 1)
    }
    const hip = 87
    const breath = mode === 2 ? u : 0
    const shrug = mode === 0 ? u : 0
    both(sign => {
      const lift = mode === 'knee' ? Math.max(0, sign*side)*24 : 0
      const x = 18
      line(`M0 ${hip}L${x} ${95-lift}V${130-lift}h11`)
      if (lift > 0) {
        point(x, 95-lift)
        arrow(43, 95-lift, 0, -direction)
      }
    })
    if (mode === 'knee') line('M-12 99H12', 2.4)
    c.translate(0, hip)
    if (mode === 'tilt') c.rotate(side*.46)
    const neck = -41 - breath*4
    line(`M0 0V${neck}`)
    both(() => {
      const shoulder = neck + 10
      if (mode === 'hand') {
        line(`M0 ${shoulder}L27 -15L34 -38`)
        c.translate(34,-38)
        for (let i=-2; i<=2; i++) {
          const a = i*.38
          const length = (12-Math.abs(i)*2)*(1-u)+2
          line(`M0 0l${Math.sin(a)*length} ${-Math.cos(a)*length}`, 2.2)
        }
        point(0, 0, 3.3)
        arrow(21, -4, -direction, 0, .85)
      } else {
        const y = shoulder - 10*shrug
        line(`M0 ${shoulder}Q14 ${y-2} 18 ${y+3}Q${26+10*breath} ${y+10} ${29+20*breath} ${y+31-24*breath}`)
        if (mode === 0) {
          point(18, y+3)
          if (u < 1) arrow(36, y+1, 0, -direction)
        }
        if (mode === 2) arrow(51+14*u, -15-9*u, direction, 0)
      }
    })
    if (mode === 2) point(0, neck+17)
    if (mode === 'tilt') {
      point(0, 0)
      const sign = side < 0 ? -1 : 1
      arrow(27*sign, -57, sign*direction, 0)
    }
    c.translate(0, neck-15)
    head(u, side, direction)
    c.restore()
  }
}
