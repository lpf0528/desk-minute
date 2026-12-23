// Modern reading cues for the drawings, not transcriptions of ancient characters.
export const glyphLabels: Record<string, string> = {
  0: '肩', 1: '止', 2: '气', 3: '坐', blink: '目', turn: '首',
  toe: '足', hand: '手', rest: '眠', tilt: '大', gaze: '见', knee: '人',
}

// A 180 × 148 writing field. All points are relative to the vertical centre line.
export function createGlyph(c: CanvasRenderingContext2D, mode: number | string) {
  c.scale(5, 5)
  c.translate(90, 0)
  c.strokeStyle = '#111'
  c.lineWidth = 3.6
  const stroke = (d: string) => c.stroke(new Path2D(d))
  function ring(x: number, y: number, radius: number) {
    c.beginPath()
    c.arc(x, y, radius, 0, 2 * Math.PI)
    c.stroke()
  }
  function both(draw: (sign: number) => void) {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      draw(sign)
      c.restore()
    }
  }
  function eye(open: number, gaze: number) {
    const y = 70 + 9*(1-open)
    const lid = new Path2D(`M-48 ${y} Q0 ${113-86*open} 48 ${y} Q0 113 -48 ${y}Z`)
    c.stroke(lid)
    c.save()
    c.clip(lid)
    ring(gaze*21,72,15)
    ring(gaze*21,72,4)
    c.restore()
    if (mode === 'rest') {
      stroke('M-41 59Q-17 46 0 52Q17 46 41 59')
      both(() => stroke('M23 92l5 9 M39 85l8 7'))
      stroke('M0 96v10')
    } else if (mode === 'blink') {
      const top = (y+113-86*open)/2
      both(() => stroke(`M19 ${top+.16*(y-top)}l4 -9`))
      stroke(`M0 ${top}v-12`)
    } else {
      stroke('M-32 42Q0 25 32 42 M-32 102Q0 119 32 102')
    }
  }

  function foot(u: number) {
    const toe = mode === 'toe'
    const angle = u * .52
    // Keep either the ball of the foot or the heel planted.
    const x = toe ? -36 : 40-76*Math.cos(angle)
    const y = toe ? 106 : 106-76*Math.sin(angle)
    stroke('M-51 116H51')
    const rotation = toe ? -angle : angle
    const cos = Math.cos(rotation), sin = Math.sin(rotation)
    // Attach the two shin strokes to the rotated ankle.
    stroke(`M-31 28Q-27 49 ${x+15*sin} ${y-15*cos}`)
    stroke(`M-7 31Q-8 48 ${x+25*cos+24*sin} ${y+25*sin-24*cos}`)
    c.translate(x,y)
    c.rotate(rotation)
    stroke('M0 -15Q-5 1 8 0Q32 -6 52 -1Q65 2 76 0Q86 -10 69 -14Q47 -16 25 -24')
    stroke('M54 -16l-2 7 M65 -14v6')
  }

  function palm(u: number) {
    // Four fingers fold toward the palm while the thumb crosses them.
    stroke('M-13 121Q-11 106 -24 96Q-33 87 -31 69 M13 121Q11 107 24 96Q33 87 31 69')
    for (let i=0; i<4; i++) {
      const x = (i-1.5)*16
      const height = [40,50,44,31][i]*(1-.76*u)
      c.save()
      c.translate(x,69)
      c.rotate((i-1.5)*.18*(1-u))
      stroke(`M-7 0V${-height}q7 -12 14 0V${-5*u}`)
      c.restore()
    }
    stroke(`M-25 94Q-34 92 ${-51+33*u} ${67+8*u}q-3 -13 10 -6L${-15+25*u} ${83-13*u}`)
    stroke(`M-8 94Q-3 85 16 ${80+8*u}`)
  }

  function face(side: number) {
    stroke('M-46 119Q-43 103 -15 98V88 M46 119Q43 103 15 98V88')
    stroke('M0 27C-44 27 -34 93 0 93C34 93 44 27 0 27Z')
    stroke('M-15 21Q0 13 15 21')
    c.translate(side*18,0)
    c.scale(1-.44*Math.abs(side),1)
    both(() => stroke('M6 54q6 -5 13 0'))
    stroke(`M0 57l${side*8} 10h${-side*8} M-6 76H6`)
  }

  function seated(u: number, side: number) {
    c.save()
    c.translate(0,89)
    c.rotate(mode === 'tilt' ? side*.52 : 0)
    const shrug = mode === 0 ? u*18 : 0
    ring(0,-56+shrug*.13,11)
    stroke('M0 -38V0')
    both(() => {
      const y = -30-shrug
      stroke(`M0 -30C38 ${y-shrug} 26 ${y+16} 44 ${y+(mode === 'knee' ? 12 : 30)}`)
    })
    c.restore()
    both(sign => {
      const lift = mode === 'knee' ? 26*Math.max(0,sign*side) : 0
      stroke(`M0 89Q30 ${85-lift} 26 ${98-lift}T36 ${121-lift}`)
    })
  }

  function gluteSqueeze(u: number) {
    stroke('M-38 112H38 M0 36V56')
    both(() => {
      const gap = 12-9*u
      stroke(`M29 40C29 57 38 61 38 79C38 103 ${gap} 108 ${gap} 78`)
      stroke(`M${57-8*u} 68v18`)
    })
  }

  function breath(u: number) {
    // Three strokes of air above a widening chest.
    for (let i=0;i<3;i++) {
      const w = (i===1 ? 17 : 26)+9*u
      stroke(`M${-w} ${35+i*12-10*u}q${w*.7} -8 ${w} 0t${w} 0`)
    }
    stroke('M0 71V115')
    both(() => {
      const w = 24+20*u
      stroke(`M8 81C${w} ${42-12*u} ${w+13} 119 9 109`)
    })
  }

  return (u: number, side: number) => {
    c.clearRect(-90,0,180,148)
    c.save()
    switch (mode) {
      case 'blink': case 'rest': eye(1-u,0); break
      case 'gaze': eye(1,side); break
      case 1: case 'toe': foot(u); break
      case 'hand': palm(u); break
      case 'turn': face(side); break
      case 2: breath(u); break
      case 3: gluteSqueeze(u); break
      default: seated(u,side)
    }
    c.restore()
  }
}
