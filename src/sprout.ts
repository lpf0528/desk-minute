export const sproutActions = [
    { name: '松松肩', mode: 0, period: 6, rise: 2 },
    { name: '抬脚跟', mode: 1, period: 4, rise: 2 },
    { name: '慢呼吸', mode: 2, period: 10, rise: 4 },
    { name: '夹臀', mode: 3, period: 6, rise: 3 },
];
export function createPreview(c: CanvasRenderingContext2D, { mode, period, rise }: typeof sproutActions[number]) {
    const ink = '#193d35', orange = '#ed8056', mint = '#b2e5bd';
    c.scale(3, 3);
    c.lineCap = c.lineJoin = 'round';
    function path(d: string, w = 4, color = ink, fill?: string) { let p = new Path2D(d); if (fill) {
        c.fillStyle = fill;
        c.fill(p);
    } if (w) {
        c.lineWidth = w;
        c.strokeStyle = color;
        c.stroke(p);
    } }
    function oval(x: number, y: number, a: number, b: number, f: string, w = 0) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); if (w) {
        c.lineWidth = w;
        c.strokeStyle = ink;
        c.stroke();
    } }
    function arrow(x: number, y: number, s: number) { c.save(); c.translate(x, y); c.scale(1, s); path('M0 12V-12M-6 -6L0 -12L6 -6', 3, orange); c.restore(); }
    function draw(u: number, up: boolean) {
        c.clearRect(0, 0, 300, 247);
        oval(150, 126, 103, 103, '#eff5e9');
        if (mode === 3) {
            path('M91 185V216M209 185V216');
            path('M65 174H235a7 7 0 0 1 0 14H65a7 7 0 0 1 0-14Z', 4, ink, '#fffef7');
            path('M107 51L101 110H199L193 51', 4, ink, mint);
            let w = 63 - 13 * u;
            for (let s of [-1, 1]) {
                c.save();
                c.translate(150, 0);
                c.scale(s, 1);
                let hip = 'M0 104H49Q' + w + ' 119 ' + w + ' 144Q' + w + ' 174 30 174Q8 174 0 165';
                path(hip, 4, ink, '#fffef7');
                oval(32 - 14 * u, 143, 17 - 5 * u, 14 + 6 * u, orange);
                c.translate(w + 23, 143);
                c.rotate(-Math.PI / 2);
                arrow(0, 0, up ? 1 : -1);
                c.restore();
            }
            path('M101 94H199M150 151V165', 3);
            return;
        }
        if (mode === 1) {
            path('M50 199H250', 3);
            let k = 110 + 17 * u, y = 136 - 26 * u;
            path('M38 77H' + (k + 22) + 'Q' + (k + 35) + ' 77 ' + (k + 35) + ' 90V' + (y + 17) + 'H' + k + 'V107H38', 4, ink, mint);
            c.save();
            c.translate(211, 197);
            c.rotate(.30 * u);
            c.translate(-211, -197);
            path('M110 136H145L150 156Q161 165 197 171Q225 174 223 193Q223 197 216 197H110Q97 197 102 181Z', 4, ink, '#fffef7');
            path('M108 148H146M104 177Q127 177 127 196M190 171Q179 180 180 196', 3);
            oval(113, 187, 6, 6, orange);
            c.restore();
            arrow(76, 164, up ? 1 : -1);
            return;
        }
        let h = mode === 0 ? 22 * u : 4 * u, b = mode === 2 ? 9 * u : 0;
        oval(150, 215, 66, 5, '#d6e4d3');
        for (let s of [-1, 1]) {
            c.save();
            c.translate(150, 0);
            c.scale(s, 1);
            path('M0 117L22 117Q24 ' + (138 - h) + ' ' + (50 + b) + ' ' + (145 - h) + 'Q' + (66 + b) + ' ' + (149 - h) + ' ' + (66 + b) + ' 206L0 206', 0, ink, mint);
            path('M22 116Q24 ' + (138 - h) + ' ' + (50 + b) + ' ' + (145 - h) + 'Q' + (66 + b) + ' ' + (149 - h) + ' ' + (66 + b) + ' 206M' + (42 + b) + ' 177L' + (44 + b) + ' 206');
            if (mode === 0) {
                oval(49, 146 - h, 6, 6, orange);
                arrow(83, 137, up ? 1 : -1);
            }
            c.restore();
        }
        path('M' + (84 - b) + ' 206H' + (216 + b));
        if (mode === 2) {
            const size = (14 + 16 * u) / 30;
            c.save();
            c.translate(150, 166);
            c.scale(size, size);
            path('M0 27 C-5 22 -30 6 -30 -9 C-30 -26 -10 -31 0 -16 C10 -31 30 -26 30 -9 C30 6 5 22 0 27 Z', 0, ink, orange);
            c.restore();
        }
        oval(150, 84, 46, 43, '#fffef7', 4);
        path('M150 40Q143 20 127 26Q129 40 150 40Q157 18 174 23Q170 41 150 40', 3, ink, mint);
        for (let x of [134, 166]) {
            if (mode === 2)
                path('M' + (x - 5) + ' 84q5 5 10 0', 3);
            else
                oval(x, 83, 3, 5, ink);
            oval(x + (x < 150 ? -9 : 9), 96, 6, 3, '#ffc6aa');
        }
        path('M144 97q6 6 12 0', 3);
    }
    return (seconds: number) => {
        const t = seconds % period;
        const up = t < rise;
        const phase = up ? t / rise : (period - t) / (period - rise);
        draw((1 - Math.cos(Math.PI * phase)) / 2, up);
    };
}
