// The sniffer: a small rolled banknote lying on its side, drawn with a few thin lines.
// Its nose (the open end, on the right) stops at the left edge of each figure and lights up while it reads;
// the figure itself is highlighted on the page (app.js), nothing is written next to the roll.
// Positions are in document pixels; (x, y) is the tip of the nose.

export const COLORS = { back: "#000000", frame: "#ff9f1a", mark: "#f4f1e8", ping: "#e07b00", sight: "#1f6fe0" };

const SERIF = '"Source Serif 4", Georgia, "Times New Roman", serif';
const SANS = '"Public Sans", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
const LEN = 42, HGT = 12, END = 2.8;     // length, height and depth of the end ellipses, in units of S

// the roll with its nose at the origin, pointing right; glow 0..1 lights the nose while it reads
export function drawRoll(ctx, S, glow = 0) {
  const L = LEN * S, h = HGT * S / 2, e = END * S, lw = Math.max(1, 1.15 * S);
  ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.lineWidth = lw;
  ctx.fillStyle = COLORS.back; ctx.strokeStyle = COLORS.frame;
  ctx.beginPath();
  ctx.moveTo(-e, -h); ctx.lineTo(-L, -h);
  ctx.ellipse(-L, 0, e, h, 0, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(-e, h);
  ctx.ellipse(-e, 0, e, h, 0, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // the open end, with the turn of the paper inside
  ctx.beginPath(); ctx.ellipse(-e, 0, e, h, 0, 0, Math.PI * 2); ctx.fill();
  if (glow > 0) { ctx.globalAlpha = 0.55 * glow; ctx.fillStyle = COLORS.frame; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.stroke();
  ctx.lineWidth = lw * 0.75;
  ctx.beginPath(); ctx.ellipse(-e, 0, e * 0.42, h * 0.45, 0, 0.7, 5.7); ctx.stroke();
  // the edge of the note along the roll
  ctx.lineWidth = lw * 0.6; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.moveTo(-L + 1.5 * S, -h + 2.6 * S); ctx.lineTo(-e * 2.2, -h + 2.6 * S); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.mark; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `700 ${7 * S}px ${SERIF}`;
  ctx.fillText("$", -L * 0.55, 1.4 * S);
}

export class Sniffer {
  constructor(U = 1) {
    this.S = Math.max(1, Math.min(1.8, U * 1.3));   // small next to the text, but never too small to see
    this.x = 0; this.y = 0;
    this.vel = { x: 0, y: 0 }; this.bv = { x: 0, y: 0 };
    this.speed = 1;
    this.tilt = 0; this.glow = 0;
    this.lit = 0;                         // seconds the nose stays lit for the figure being read
  }

  place(x, y) {
    this.x = x; this.y = y;
    this.vel = { x: 0, y: 0 }; this.bv = { x: 0, y: 0 };
    this.tilt = 0; this.glow = 0; this.lit = 0;
  }

  // a figure is read: the nose lights up for a moment
  sniff() {
    this.lit = 0.35 / Math.sqrt(this.speed);
  }

  // follow a moving goal with a critically damped spring: it glides, and never bounces
  update(goal, dt) {
    dt = Math.max(1e-4, Math.min(dt, 0.05));
    const k = 360, c = 2 * Math.sqrt(k);
    this.bv.x += (k * (goal.x - this.x) - c * this.bv.x) * dt;
    this.bv.y += (k * (goal.y - this.y) - c * this.bv.y) * dt;
    const px = this.x, py = this.y;
    this.x += this.bv.x * dt; this.y += this.bv.y * dt;
    this.vel = { x: this.vel.x * 0.85 + (this.x - px) / dt * 0.15, y: this.vel.y * 0.85 + (this.y - py) / dt * 0.15 };
    // the nose dips a little towards where it is going
    const want = Math.max(-0.3, Math.min(0.3, this.vel.y / (1500 * this.S)));
    this.tilt += (want - this.tilt) * Math.min(1, dt * 9);
    this.lit = Math.max(0, this.lit - dt);
    const busy = this.lit > 0;
    this.glow += ((busy ? 1 : 0) - this.glow) * Math.min(1, dt * (busy ? 18 : 5));
  }

  // ctx is in document coordinates
  draw(ctx) {
    const S = this.S;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.save();
    ctx.rotate(this.tilt);
    drawRoll(ctx, S, this.glow);
    ctx.restore();
    ctx.restore();
  }
}

// ------------------------------------------------------------------ home page: the roll inhaling a tape of figures
// over a band of guilloché, the engraved interlaced curves of a banknote

const TAPE = ["Revenue 31,615.6", "Net income 4,491.9", "EPS 9.95", "Free cash flow 1,618.5", "Margin 17.8%", "Total assets 48,594.8",
  "Cash 5,147.2", "Debt 14,353.1", "Capex 407.7", "Equity 20,777.4", "Year on year +6.5%", "Shares 451.3"];
const COLUMN = 980;           // the width of the home page's column (app.css .home-inner): the roll sits at its left edge

function guilloche(ctx, W, H, color, t) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = 0.7;
  for (let i = 0; i < 10; i++) {
    const ph = i * 0.63 + t * 0.12, amp = H * (0.14 + 0.028 * i);
    ctx.globalAlpha = 0.2 + 0.05 * (i % 3);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = H / 2 + amp * Math.sin(x / 46 + ph) * Math.cos(x / 173 - ph * 0.6);
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function hero(cv, reduced = false) {
  const ctx = cv.getContext("2d"), S = 1.9, H = 72;
  let tape = [], next = 0, off = 0, glow = 0, last = performance.now(), t = 0;
  document.fonts?.ready.then(() => { tape = []; off = 0; });      // measured again with the typeface loaded
  const draw = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const W = cv.clientWidth, dpr = devicePixelRatio || 1;
    if (W && !cv.hidden && cv.offsetParent) {
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const css = getComputedStyle(document.documentElement), v = (k, d) => css.getPropertyValue(k).trim() || d;
      const digits = v("--text", "#14221a"), letters = v("--muted", "#5f6f65");
      const nose = Math.max(16, (W - COLUMN) / 2 + 20) + LEN * S + 4;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      guilloche(ctx, W, H, v("--engrave", "#2c5b45"), reduced ? 0 : t);
      ctx.font = `600 15px ${SANS}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      // the tape is a row of characters, each with its own width (the figures are tabular, the letters are not)
      let width = tape.reduce((w, c) => w + c.w, 0);
      while (width < W + 200) {
        for (const ch of "    " + TAPE[next++ % TAPE.length]) { const w = ctx.measureText(ch).width; tape.push({ ch, w }); width += w; }
      }
      off += 44 * dt;
      let eaten = false;
      while (tape.length && off >= tape[0].w) { off -= tape[0].w; eaten = eaten || tape[0].ch !== " "; tape.shift(); }
      glow += ((eaten ? 1 : 0) - glow) * Math.min(1, dt * (eaten ? 30 : 4));
      let x = nose + 6 - off;
      for (const { ch, w } of tape) {
        if (x > W) break;
        if (ch !== " ") {
          ctx.globalAlpha = Math.max(0, Math.min(1, (x - nose) / 42, (W - x) / 160));
          ctx.fillStyle = /[\d.,%+]/.test(ch) ? digits : letters;
          ctx.fillText(ch, x, H / 2 + 1);
        }
        x += w;
      }
      ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(nose, H / 2); drawRoll(ctx, S, glow); ctx.restore();
    }
    if (!reduced) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
