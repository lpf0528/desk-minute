import { createStick } from './stick';
import { createGlyph } from './glyph';
import { createPerson } from './person';
import { createPixelScene } from './pixel';
import { cocoa, pigFace, pink } from './pig';

export const sproutActions = [
    { name: '松松肩', mode: 0, period: 6, rise: 2 },
    { name: '抬脚跟', mode: 1, period: 4, rise: 2 },
    { name: '慢呼吸', mode: 2, period: 10, rise: 4 },
    { name: '夹臀', mode: 3, period: 6, rise: 3 },
    { name: '缓慢眨眼', mode: 'blink', period: 4, rise: 2 },
    { name: '左右转头', mode: 'turn', period: 10, rise: 5 },
    { name: '坐姿勾脚', mode: 'toe', period: 4, rise: 2 },
    { name: '握拳张手', mode: 'hand', period: 4, rise: 2 },
    { name: '闭眼休息', mode: 'rest', period: 15, rise: 1 },
    { name: '左右侧倾', mode: 'tilt', period: 10, rise: 5 },
    { name: '左右看', mode: 'gaze', period: 6, rise: 3 },
    { name: '交替抬膝', mode: 'knee', period: 6, rise: 3 },
];

// Keep the pose and the direction cue on the same clock for every theme.
// The hold stages are exact rest poses so details such as closed eyes stay visible.
export function actionPose(mode: typeof sproutActions[number]['mode'], seconds: number, period: number, rise: number) {
    const t = ((seconds % period) + period) % period;
    const alternating = mode === 'turn' || mode === 'tilt' || mode === 'gaze' || mode === 'knee';
    const duration = alternating ? period / 2 : period;
    const elapsed = t % duration;
    let phase: number;
    let up: boolean;

    if (mode === 0 || mode === 'rest') {
        const lift = mode === 'rest' ? 1.5 : rise;
        const hold = mode === 'rest' ? period - 3 : 1;
        const lower = duration - lift - hold;
        up = elapsed < lift + hold;
        phase = elapsed < lift ? elapsed / lift
            : elapsed < lift + hold ? 1
            : Math.max(0, 1 - (elapsed - lift - hold) / lower);
    } else {
        const peak = alternating ? duration / 2 : rise;
        up = elapsed < peak;
        phase = up ? elapsed / peak : (duration - elapsed) / (duration - peak);
    }

    const progress = (1 - Math.cos(Math.PI * phase)) / 2;
    return { progress, side: alternating ? (t < duration ? -progress : progress) : 0, up, cycle: t / period };
}

export function createPreview(c: CanvasRenderingContext2D, { mode, period, rise }: typeof sproutActions[number], theme: 'sprout' | 'pig' | 'moon' | 'pixel' | 'glyph' | 'boy' | 'girl' | 'stick' = 'sprout') {
    const pig = theme === 'pig';
    const moon = theme === 'moon';
    const ink = moon ? '#354967' : pig ? cocoa : '#193d35';
    const orange = moon ? '#608ce0' : pig ? '#ee5977' : '#ed8056';
    const mint = moon ? '#dae7ff' : pig ? pink : '#b2e5bd';
    let arrowOpacity = 1;
    const custom = theme === 'pixel' ? createPixelScene(c, mode)
        : theme === 'boy' || theme === 'girl' ? createPerson(c, mode, theme)
        : theme === 'stick' ? createStick(c, mode, period)
        : theme === 'glyph' ? createGlyph(c, mode) : null;
    if (!custom) c.scale(3, 3);
    c.lineCap = c.lineJoin = 'round';
    function path(d: string, w = 4, color = ink, fill?: string) { let p = new Path2D(d); if (fill) {
        c.fillStyle = moon && fill === '#fffef7' ? 'white' : fill;
        c.fill(p);
    } if (w) {
        c.lineWidth = moon ? w * 0.7 : w;
        c.strokeStyle = color;
        c.stroke(p);
    } }
    function oval(x: number, y: number, a: number, b: number, f: string, w = 0) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = moon && f === '#fffef7' ? 'white' : f; c.fill(); if (w) {
        c.lineWidth = moon ? w * 0.7 : w;
        c.strokeStyle = ink;
        c.stroke();
    } }
    function arrow(x: number, y: number, s: number) { c.save(); c.globalAlpha = arrowOpacity; c.translate(x, y); c.scale(1, s); path('M0 12V-12M-6 -6L0 -12L6 -6', 3, orange); c.restore(); }
    function moonFace(y: number, scale: number, open: number, side: number) {
        c.save();
        c.translate(150, y);
        c.scale(scale, scale);
        oval(0, 0, 45, 45, 'white', 3 / scale);
        if (mode === 'turn') {
            c.translate(side * 20, 0);
            c.scale(1 - 0.3 * side * side, 1);
        }
        for (const x of [-15, 15]) {
            const gaze = mode === 'gaze' ? side * 6 : 0;
            if (mode === 'gaze') oval(x, -2, 11, 9, 'white', 2);
            const width = 5 * (1 - open);
            path(`M${x + gaze - width} ${-2 - 3 * open}q${width} ${5 * (1 - open)} ${2 * width} ${6 * open}`, 5);
        }
        path('M-5 11Q0 15 5 11', 3);
        c.restore();
    }
    function eyes(u: number, side: number) {
        const open = mode === 'gaze' ? 1 : 1 - u;
        if (moon) return moonFace(124, 2, open, side);
        if (pig) {
            const sleepy = mode === 'rest' && open === 0;
            pigFace(c, 150, 132, 1.77, { open, sleepy, wiggle: u, gaze: mode === 'gaze' ? side : 0 });
            if (sleepy) path('M222 44h12l-12 14h12M241 21h15l-15 17h15', 3, orange);
            return;
        }
        oval(150, 130, 99, 85, '#fffef7', 4);
        path('M150 45Q140 20 118 25Q121 46 150 45Q161 16 183 21Q180 45 150 45', 3, ink, mint);
        for (const x of [111, 189]) {
            oval(x, 150, 14, 6, '#ffc6aa');
            if (open > 0.03) {
                oval(x, 120, 20, 22 * open, 'white', 3);
                oval(x + (mode === 'gaze' ? side * 10 : 0), 120, 8, 13 * open, ink);
            } else {
                path(`M${x - 20} 120q20 12 40 0`, 4);
            }
            path(`M${x - 13} 88q13 -6 26 0`, 4, orange);
        }
        path('M139 162q11 10 22 0', 4);
        if (mode === 'rest' && open === 0) {
            path('M209 62h12l-12 14h12M230 36h16l-16 18h16', 3, orange);
        }
    }

    function hand(closed: number) {
        path('M124 183V222H186V183', 4, ink, mint);
        if (pig) pigFace(c, 155, 211, 0.21);
        const spread = 1 - closed;
        for (const [i, length] of [61, 78, 68, 47].entries()) {
            c.save();
            c.translate(115 + i * 26, 126);
            c.rotate((i - 1.5) * 0.18 * spread);
            const tip = -20 - length * spread;
            path(`M-12 0V${tip}a12 12 0 0 1 24 0V0`, 4, ink, '#fffef7');
            oval(0, tip + 2, 5, 5, orange);
            c.restore();
        }
        path('M103 125V153Q103 202 155 202Q205 202 205 153V125', 4, ink, '#fffef7');
        c.save();
        c.translate(119, 164);
        c.rotate(-0.85 + 1.85 * closed);
        path('M-15 0V-44a15 15 0 0 1 30 0V0', 4, ink, '#fffef7');
        oval(0, -44, 5, 5, orange);
        c.restore();
    }

    function knees(side: number, rising: boolean) {
        path('M72 106H228M81 106V202M219 106V202');
        path('M102 37V95H198V37', 4, ink, mint);
        if (pig) pigFace(c, 150, 61, 0.42);
        path('M74 210H226', 3);
        for (const sign of [-1, 1]) {
            const lift = Math.max(0, side * sign) * 38;
            c.save();
            c.translate(150 + sign * 35, -lift);
            path('M-23 104V181H23V104', 4, ink, mint);
            path('M-23 171H23L28 194Q30 208 17 208H-17Q-30 208 -28 194Z', 4, ink, '#fffef7');
            oval(0, 101, 28, 26, '#fffef7', 4);
            oval(0, 101, 10, 8, orange);
            if (lift > 0) arrow(sign * 54, 104, rising ? 1 : -1);
            c.restore();
        }
    }

    function draw(u: number, up: boolean, side: number) {
        c.clearRect(0, 0, 300, 247);
        if (!moon) oval(150, 126, 103, 103, pig ? '#ffe9e6' : '#eff5e9');
        if (pig) {
            for (const [x, y] of [[46, 71], [255, 162]]) {
                c.save();
                c.translate(x, y);
                c.scale(0.65 + u * 0.35, 0.65 + u * 0.35);
                path('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10', 0, ink, '#ffb14e');
                c.restore();
            }
        }
        if (mode === 'blink' || mode === 'rest' || mode === 'gaze') return eyes(u, side);
        if (mode === 'hand') return hand(u);
        if (mode === 'knee') return knees(side, up);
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
            if (pig) {
                c.save();
                c.translate(150, 111);
                c.rotate(0.38 * u);
                const curl = 'M0 0C-5 -17 20 -21 18 -9C16 3 -6 -9 7 -24Q13 -30 18 -29';
                path(curl, 10, ink);
                path(curl, 5, pink);
                c.restore();
            }
            return;
        }
        if (mode === 1 || mode === 'toe') {
            const toe = mode === 'toe';
            const pivot = toe ? 110 : 211;
            path('M50 199H250', 3);
            const k = 110 + (toe ? -14 : 17) * u, y = 136 - (toe ? 0 : 26) * u;
            path('M38 77H' + (k + 22) + 'Q' + (k + 35) + ' 77 ' + (k + 35) + ' 90V' + (y + 17) + 'H' + k + 'V107H38', 4, ink, mint);
            c.save();
            c.translate(pivot, 197);
            c.rotate((toe ? -0.32 : 0.30) * u);
            c.translate(-pivot, -197);
            path('M110 136H145L150 156Q161 165 197 171Q225 174 223 193Q223 197 216 197H110Q97 197 102 181Z', 4, ink, '#fffef7');
            path('M108 148H146M104 177Q127 177 127 196M190 171Q179 180 180 196', 3);
            if (pig) pigFace(c, 155, 178, 0.29);
            oval(toe ? 207 : 113, 187, 6, 6, orange);
            c.restore();
            arrow(toe ? 239 : 76, 164, up ? 1 : -1);
            return;
        }
        const h = mode === 0 ? 22 * u : mode === 2 ? 4 * u : 0;
        const b = mode === 2 ? 9 * u : 0;
        if (!moon) oval(150, 215, 66, 5, pig ? '#f4cdcd' : '#d6e4d3');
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
        c.save();
        if (mode === 'turn' || mode === 'tilt') {
            const direction = side < 0 ? -1 : 1;
            c.save();
            c.translate(150 + direction * 83, 84);
            c.rotate(direction * Math.PI / 2);
            arrow(0, 0, up ? 1 : -1);
            c.restore();
            if (mode === 'tilt') {
                c.translate(150, 126);
                c.rotate(side * 0.32);
                c.translate(-150, -126);
            }
        }
        if (moon) {
            moonFace(84 - h * 0.18, 1, mode === 2 ? 0 : 1, side);
            c.restore();
            return;
        }
        if (pig) {
            pigFace(c, 150, 84 - h * 0.18, 1.07, {
                open: mode === 2 ? 0 : 1,
                turn: mode === 'turn' ? side : 0,
                wiggle: u,
            });
            c.restore();
            return;
        }
        oval(150, 84, 46, 43, '#fffef7', 4);
        path('M150 40Q143 20 127 26Q129 40 150 40Q157 18 174 23Q170 41 150 40', 3, ink, mint);
        if (mode === 'turn') {
            c.translate(150 + side * 21, 0);
            c.scale(1 - 0.35 * Math.abs(side), 1);
            c.translate(-150, 0);
        }
        for (let x of [134, 166]) {
            if (mode === 2)
                path('M' + (x - 5) + ' 84q5 5 10 0', 3);
            else
                oval(x, 83, 3, 5, ink);
            oval(x + (x < 150 ? -9 : 9), 96, 6, 3, '#ffc6aa');
        }
        path('M144 97q6 6 12 0', 3);
        c.restore();
    }
    return (seconds: number) => {
        const { progress, side, up, cycle } = actionPose(mode, seconds, period, rise);
        if (custom) return custom(progress, side, up, cycle);
        arrowOpacity = mode === 0 ? Math.min(1, 8 * (1 - progress))
            : moon ? Math.min(1, 8 * progress, 8 * (1 - progress)) : 1;
        draw(progress, up, side);
    };
}
