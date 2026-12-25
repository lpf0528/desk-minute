// One logical pixel is a 10 × 10 block on the preview canvas.
export function createPixelScene(c: CanvasRenderingContext2D, mode: string | number) {
  const ink = '#201938', fur = '#ffaf46', cream = '#fff1c5', stripe = '#e76936'
  const teal = '#53edcb', shade = '#2189a2', pink = '#ff8193'
  const round = Math.round
  c.scale(10, 10)
  function box(x: number, y: number, w: number, h: number, color = ink) {
    c.fillStyle = color
    c.fillRect(round(x), round(y), w, h)
  }
  function block(x: number, y: number, w: number, h: number, color: string) {
    box(x + 2, y, w - 4, h)
    box(x, y + 2, w, h - 4)
    box(x + 2, y + 2, w - 4, h - 4, color)
  }
  function mirror(draw: (sign: number) => void) {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      draw(sign)
      c.restore()
    }
  }
  function arrow(x: number, y: number, dx: number, dy: number) {
    for (let i = 0; i < 4; i++) {
      box(x - i * dx - Math.abs(dy) * i, y - i * dy - Math.abs(dx) * i,
        2 + 2 * i * Math.abs(dy), 2 + 2 * i * Math.abs(dx), teal)
    }
    box(x - dx * 5, y - dy * 5, 2, 2, teal)
  }
  function head(open: number, turn = 0, gaze = 0) {
    mirror(() => {
      for (let i = 0; i < 5; i++) {
        box(12 - i * 2, -16 + i * 2, 6 + i * 2, 3)
        box(13 - i * 2, -14 + i * 2, 3 + i * 2, 2, fur)
      }
      box(12, -10, 3, 4, pink)
    })
    block(-18, -8, 36, 22, fur)
    box(-12, -10, 24, 3)
    box(-12, -8, 24, 3, fur)
    box(-12, 10, 24, 3, cream)
    box(-12, 13, 24, 2)
    mirror(() => {
      box(13, -3, 3, 2, stripe)
      box(13, 1, 3, 2, stripe)
      box(17, 4, 4, 1)
      box(18, 7, 4, 1)
    })
    c.save()
    c.translate(round(turn * 6), 0)
    for (const x of [-5, -1, 3]) box(x, -8, 2, x === -1 ? 5 : 3, stripe)
    box(-7, 6, 14, 5, cream)
    box(-4, 4, 8, 3, cream)
    mirror(sign => {
      const x = 7 - round(Math.abs(turn) * 2)
      const h = round(open * 6)
      if (h <= 1) box(x - 3, 2, 6, 1)
      else {
        if (mode === 'gaze') box(x - 4, -2, 8, 6, 'white')
        const pupil = x - 2 + sign * round(gaze * 2)
        box(pupil, 4 - h, 4, h)
        box(pupil, 4 - h, 1, 1, 'white')
      }
      box(x + 1, 5, 4, 2, pink)
      box(1, 8, 3, 1)
      box(4, 7, 1, 1)
    })
    box(-2, 5, 4, 2)
    box(-1, 7, 2, 1)
    c.restore()
  }

  let lastFrame = -1
  return (progress: number, side: number, up: boolean, cycle: number) => {
    // Keep the stepped animation cadence independent of display refresh rate.
    const frame = Math.floor(cycle * 96)
    if (frame === lastFrame) return
    lastFrame = frame
    const u = round(progress * 12) / 12
    const lean = Math.sign(side) * u
    box(0, 0, 90, 74, '#423678')
    box(0, 35, 90, 30, '#59489b')
    box(0, 47, 90, 18, '#8160b3')
    for (const [x,y] of [[8,12],[25,6],[79,20],[65,9],[14,40],[74,44]]) {
      const r = (Math.floor(cycle * 8) + x) % 3 === 0 ? 2 : 0
      box(x-r,y,2*r+1,1,cream)
      box(x,y-r,1,2*r+1,cream)
    }
    for (let x = 0; x < 90; x += 6) {
      const y = 48 + (x * 7 + 3) % 13
      box(x,y,6,17,'#392e69')
      box(x+2,y+2,2,2,x%4 ? '#a28ae8' : '#ffd988')
    }
    box(0,64,90,10,ink)
    box(0,65,90,2,'#aa87ee')
    for (let x=0; x<90; x+=10) box(x,67,9,3,'#5a4892')
    box(4,72,round(82*cycle),1,teal)
    c.save()
    c.translate(45,0)
    if (mode === 'blink' || mode === 'rest' || mode === 'gaze') {
      c.translate(0,35)
      c.scale(2,2)
      head(mode === 'gaze' ? 1 : 1-u, 0, lean)
      if (mode === 'rest' && u === 1) {
        box(10,-16,5,1,cream)
        for (let i=1;i<4;i++) box(14-i,-16+i,1,1,cream)
        box(10,-12,5,1,cream)
      }
    } else if (mode === 1 || mode === 'toe') {
      const toe = mode === 'toe'
      const lift = round(15*u)
      const ankle = toe ? 0 : lift
      block(-19,6-ankle,21,46,fur)
      block(-22,24-ankle,27,10,teal)
      // Pivot the sole around the end that stays on the ground.
      for (let i=0;i<22;i++) {
        const x = -20+i*2
        const y = 64-round(lift*(toe ? i : 21-i)/21)
        const h = i<10 ? 25 : 16-Math.max(0,i-18)*2
        box(x,y-h,2,h)
        if (i && i<21) {
          box(x,y-h+2,2,h-5,cream)
          box(x,y-6,2,3,fur)
          if (i===16 || i===18) box(x,y-h+2,2,5,stripe)
        }
      }
      arrow(toe ? 30 : -29,43-(up ? 5 : -5),0,up ? -1 : 1)
    } else if (mode === 'hand') {
      block(-12,47,24,21,fur)
      block(-15,53,30,9,teal)
      for (let i=-2;i<=2;i++) {
        const x = i*(10-round(3*u))
        const y = 7+Math.abs(i)*4+round(19*u)
        block(x-6,y,12,40-y,fur)
        box(x-3,y+3,6,5,pink)
      }
      block(-19,30,38,23,fur)
      block(-11,34,22,15,pink)
      if (u > .5) for (const x of [-14,-7,0,7]) block(x,29,9,10,cream)
    } else if (mode === 3) {
      block(-32,50,64,12,shade)
      block(-18,6,36,32,teal)
      mirror(() => {
        const x = 3-round(3*u)
        block(x-2,28,22,23,fur)
        box(x+3,43,12,4,stripe)
        arrow(up ? 26 : 35,37,up ? -1 : 1,0)
      })
      block(-19,23,38,8,shade)
    } else {
      const shrug = mode === 0 ? round(10*u) : 0
      const breath = mode === 2 ? round(4*u) : 0
      const tilt = mode === 'tilt' ? lean : 0
      block(-26,51,52,10,shade)
      c.save()
      c.translate(0,54)
      c.rotate(tilt*.35)
      block(-15-breath,-22-breath,30+2*breath,25+breath,teal)
      box(-12,-2,24,3,shade)
      mirror(() => {
        block(12+breath,-17-shrug,12,19,fur)
        block(11+breath,-19-shrug,14,12,teal)
        if (mode === 0 && u < 1) arrow(29,-23-shrug+(up ? 0 : 7),0,up ? -1 : 1)
        if (mode === 2) arrow(up ? 36 : 29,-12,up ? 1 : -1,0)
      })
      c.translate(0,-31-round(shrug*.3)-breath)
      head(mode === 2 ? 0 : 1,mode === 'turn' ? lean : 0)
      c.restore()
      mirror(sign => {
        const lift = mode === 'knee' ? round(Math.max(0,sign*lean)*13) : 0
        block(2,48-lift,16,17,fur)
        box(5,58-lift,10,5,cream)
        box(8,60-lift,1,3,stripe)
        box(12,60-lift,1,3,stripe)
        if (lift) arrow(27,48-lift+(up ? 0 : 8),0,up ? -1 : 1)
      })
    }
    c.restore()
  }
}
