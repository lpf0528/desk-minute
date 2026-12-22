export const cocoa = '#693e46'
export const pink = '#ffb7bc'

export function pigFace(c: CanvasRenderingContext2D, x: number, y: number, scale: number,
    { open = 1, gaze = 0, turn = 0, wiggle = 0, sleepy = false } = {}) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    c.strokeStyle = cocoa
    function oval(x: number, y: number, rx: number, ry: number, color: string, line = 0) {
        c.beginPath()
        c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
        c.fillStyle = color
        c.fill()
        if (line) {
            c.lineWidth = line
            c.stroke()
        }
    }
    function shape(d: string, color?: string, width = 3) {
        const p = new Path2D(d)
        if (color) {
            c.fillStyle = color
            c.fill(p)
        }
        c.lineWidth = width
        c.stroke(p)
    }
    for (const sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        c.translate(34, -27)
        c.rotate(0.17 * wiggle)
        shape('M-17 -3 Q-6 -28 16 -22 Q25 -18 15 10 Q2 21 -17 -3Z', pink)
        oval(7, -8, 6, 9, '#f58092')
        c.restore()
    }
    shape('M0 -42 C36 -42 54 -21 56 6 C59 35 33 44 0 44 C-33 44 -59 35 -56 6 C-54 -21 -36 -42 0 -42Z', '#ffd3cb', 3.5)
    c.translate(turn * 21, 0)
    c.scale(1 - Math.abs(turn) * 0.31, 1)
    shape('M-9 -34 Q3 -42 6 -33 Q7 -27 1 -29', undefined, 2)
    for (const sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        oval(36, 10, 10, 5, '#ff94a0')
        oval(33, 9, 1.5, 1.5, 'white')
        if (open < 0.08) shape('M15 -4 Q23 4 31 -4')
        else {
            oval(23, -5, 10, 11 * open, '#fffaf5')
            const pupil = 23 + sign * gaze * 4
            oval(pupil, -5, 6, 8 * open, cocoa)
            oval(pupil - sign * 2, -5 - 3 * open, 2, 2 * open, 'white')
        }
        c.restore()
    }
    oval(0, 10, 17, 12, '#ff95a4', 2.5)
    for (const side of [-6, 6]) oval(side, 10, 2.6, 4, cocoa)
    if (sleepy) oval(0, 29, 4, 4, cocoa)
    else shape('M-6 27 Q0 34 6 27', undefined, 2.5)
    c.restore()
}
