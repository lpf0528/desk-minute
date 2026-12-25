// Local coordinates follow the seat, with the head and shoes on separate pivots.
export function createPerson(c: CanvasRenderingContext2D, mode: string | number, theme: 'boy' | 'girl') {
  const girl = theme === 'girl'
  const ink = '#242638', paper = '#fffefa', accent = girl ? '#fc7257' : '#509cff'
  c.scale(5,5)
  c.translate(90,0)

  function line(d: string, fill = '', w = 2, color = ink) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke(p)
  }

  function dot(x: number, y: number, a: number, b = a, color = ink) {
    c.beginPath()
    c.ellipse(x,y,a,b,0,0,Math.PI*2)
    c.fillStyle = color
    c.fill()
  }

  function mirror(draw: (sign: number) => void) {
    for (const sign of [-1,1]) {
      c.save()
      c.scale(sign,1)
      draw(sign)
      c.restore()
    }
  }

  function head(open: number, turn: number, gaze: number, sway: number, smile: number) {
    if (girl) {
      c.save()
      c.translate(16,-15)
      c.rotate(sway)
      line('M0 0C21 -15 17 14 31 9Q24 26 10 13Q8 4 0 5Z',ink)
      line('M7 0C15 0 11 11 22 13','',1,paper)
      c.restore()
      line('M13 -10Q12 -24 20 -20Q26 -17 19 -9Z',accent)
    }
    line('M-21 1C-26 -31 23 -31 21 1Q29 -1 24 7L20 8C16 27 -17 27 -20 8Q-28 7 -25 1Q-24 0 -21 1Z',paper)
    c.save()
    c.translate(turn*10,0)
    c.scale(1-.32*Math.abs(turn),1)
    mirror(s => {
      dot(13,9,3.6,1.9,'#ffb19e')
      line('M5 -3q3 -2 6 0','',1.45)
      if (mode === 'gaze') line('M3 4a5 4.4 0 1 0 10 0a5 4.4 0 1 0 -10 0',paper,1.3)
      if (open > .16) {
        const x = 8+s*gaze*2.5
        dot(x,4,1.95,3.15*open)
        dot(x+.5,3,.65,.65,paper)
        if (girl) line(`M${x+1} 3l1.7 -1.4`,'',1.3)
      } else line('M4.5 4q3 3 7 -.3','',1.8)
    })
    if (mode === 2) dot(0,11,2,2.7)
    else line(`M-4 10Q0 13 4 10Q0 ${13+smile*8} -4 10Z`,accent,1.45)
    c.restore()
    if (girl) {
      line('M-21 4C-30 -28 6 -31 13 -21Q27 -17 21 4Q12 0 8 -13Q4 -4 -11 -5L-7 -10Q-18 -7 -21 4Z',ink)
      line('M-18 -9l5 -6M-15 -7l5 -6','',2,accent)
      mirror(() => dot(22,8,1.6,1.6,accent))
    } else {
      line('M-21 3Q-22 -3 -26 -8L-21 -9L-26 -15L-17 -15Q-15 -24 3 -22L-1 -27Q9 -27 12 -21L18 -25L17 -19Q27 -16 21 3L15 -9L8 -6L10 -12Q4 -6 -6 -7L-3 -12Q-11 -6 -17 -7Z',ink)
      line('M-16 -14q4 -4 10 -4','',1.5,paper)
    }
  }

  function hand(fold: number) {
    line('M-6 5Q-12 -2 -11 -6Q-9 -9 -6 -4L-6 -7H7V0Q7 4 5 6Z',paper,1.6)
    for (let i=0;i<4;i++) {
      c.save()
      c.translate(-5+i*3.5,-5)
      c.rotate((i-1.5)*.24*(1-fold))
      const h = [8,10,9,6][i]*(1-fold)+2
      line(`M-1.8 0V-${h}q1.8 -3.5 3.6 0V${fold*3}`,paper,1.4)
      c.restore()
    }
    if (fold > .3) line(`M-9 -3Q-8 -6 ${fold*2} -3q2 4 -6 4`,paper,1.5)
  }

  function shoe(lift: number, angle: number, pivot: number) {
    // Ground contact shifts from heel to toe.
    c.save()
    c.translate(15+pivot,131-lift)
    c.rotate(angle)
    c.translate(-pivot,0)
    line('M-5 0V-12H5Q7 -7 15 -7Q21 -7 20 0Z',paper)
    line('M-4 -3H19M8 -9l-2 3M12 -8l-2 2','',1.5)
    dot(0,-7,2,2,accent)
    c.restore()
  }

  return (u: number, side: number, up: boolean, phase: number) => {
    c.clearRect(-90,0,180,148)
    c.save()
    const wave = Math.sin(phase*4*Math.PI)
    const close = ['blink','rest','gaze','turn'].includes(String(mode))
    const shrug = mode === 0 ? u : 0
    const breath = mode === 2 ? u : 0
    const squeeze = mode === 3 ? u : 0
    const tilt = mode === 'tilt' ? side : 0
    const seat = 94-3*squeeze
    const open = mode === 'blink' || mode === 'rest' ? 1-u :
      mode === 'gaze' ? 1 : mode === 2 ? 0 : Math.min(1,Math.abs(phase-.76)*38)
    if (close) {
      c.translate(girl ? -15 : 0,0)
      c.scale(2,2)
      c.translate(0,-1)
    } else if (mode === 'hand' || mode === 0 || mode === 2) {
      c.scale(1.34,1.34)
      c.translate(0,-2)
    }

    dot(0,133,43,3.6,'#26315014')
    line('M-26 101l-5 28M26 101l5 28M-33 95H33q6 4 0 7H-33q-6 -4 0 -7Z',paper)
    mirror(sign => {
      const lift = mode === 'knee' ? Math.max(0,side*sign)*19 : 0
      const angle = mode === 1 ? .57*u : mode === 'toe' ? -.58*u : 0
      const pivot = angle > 0 ? 20 : -5
      const ankle = 131-lift-pivot*Math.sin(angle)-8*Math.cos(angle)
      const foot = 15+pivot*(1-Math.cos(angle))+8*Math.sin(angle)
      const x = 15-3*squeeze
      line(`M0 ${seat-10}Q${x+8} ${seat-14-lift} ${x+7} ${seat-lift}L${foot+5} ${ankle}H${foot-5}L${x-6} ${seat+3-lift}L0 ${seat+3}`,ink)
      line(`M${x-3} ${seat-4-lift}q4 -3 7 0`,'',1.4,paper)
      shoe(lift,angle,pivot)
      if (mode === 1 || mode === 'toe' || (mode === 'knee' && lift > 0)) {
        c.translate(45,mode === 'knee' ? 98-lift : 123)
        c.scale(1,up ? 1 : -1)
        line('M0 6V-6m-4 4l4 -4 4 4','',2.3,accent)
      }
      if (mode === 3) line(`M42 88h-${7+8*u}l4 -4m-4 4l4 4`,'',2.8,accent)
    })

    c.translate(0,seat)
    c.rotate(tilt*.43)
    c.scale(1+.09*breath,1+.09*breath)
    const shoulder = -32-8*shrug
    mirror(() => {
      if (mode === 'hand') {
        line('M12 -31Q19 -36 29 -15L33 -30L45 -28Q45 8 25 -2L12 -17Z',paper)
        c.translate(42,-31)
        hand(u)
      } else {
        line(`M10 -31Q22 ${shoulder-4} 24 ${shoulder+8}L29 ${-9-6*shrug}L18 ${-7-6*shrug}L10 -27Z`,paper)
        dot(24,-6-6*shrug,5.5,6)
        dot(24,-6-6*shrug,3.5,4,paper)
      }
      if (mode === 0 && u < 1) {
        c.translate(37,shoulder+4)
        c.scale(1,up ? 1 : -1)
        line('M0 6V-6m-4 4l4 -4 4 4','',2.4,accent)
      }
    })
    line('M-14 -31Q0 -39 14 -31L18 -2Q0 2 -18 -2Z',paper)
    if (girl) {
      line('M-10 -32Q0 -18 10 -32M-14 -17H14M-15 -11H15','',3,accent)
    } else {
      line('M0 -25Q-23 -29 -16 -38H16Q23 -29 0 -25Z',accent)
      line('M-4 -25v8M4 -25v6M-10 -6l4 -5H6l4 5','',1.6)
    }
    c.translate(0,-53+wave*.8+shrug*2)
    if (mode === 'rest') c.rotate(.12*u)
    head(open,mode === 'turn' ? side : 0,mode === 'gaze' ? side : 0,
      wave*.14-tilt*.38,mode === 'rest' ? 0 : .5+.5*wave)
    if (mode === 'rest' && u>.8) line('M-33 -7h6l-6 7h6M-36 -19h7l-7 8h7','',1.7,accent)
    if (mode === 2) {
      c.scale(up ? -1 : 1,1)
      line(`M29 8q${6+u*6} -3 16 -2M29 13l12 2`,'',2,accent)
    }
    c.restore()
  }
}
