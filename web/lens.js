// The lens: a magnifying glass that moves over the original pages. Its glass frames the figure being read and warms
// while it reads; the figure itself is highlighted and underlined on the page (app.js), nothing is written beside it.
// Positions are in document pixels; (x, y) is the centre of the glass.

export const COLORS = { rim: "#131b24", handle: "#131b24", glass: "#ffffff", warm: "#f6cf45" };

const SERIF = '"Source Serif 4", Georgia, "Times New Roman", serif';
const HANDLE = Math.PI / 4;              // the handle points down and to the right

// the lens with its glass centred on the origin; R is the radius of the glass, glow 0..1 warms the glass while it reads
export function drawLens(ctx, R, glow = 0, angle = HANDLE, shadow = true) {
  const rim = Math.max(1.5, 0.15 * R);
  ctx.save();
  ctx.lineCap = "round";
  if (shadow) { ctx.shadowColor = "rgba(10, 20, 30, .22)"; ctx.shadowBlur = 0.35 * R; ctx.shadowOffsetY = 0.12 * R; }
  // handle: a grip, and a collar where it meets the rim
  const ux = Math.cos(angle), uy = Math.sin(angle);
  ctx.strokeStyle = COLORS.handle; ctx.lineWidth = 0.34 * R;
  ctx.beginPath(); ctx.moveTo(ux * 1.25 * R, uy * 1.25 * R); ctx.lineTo(ux * 2.3 * R, uy * 2.3 * R); ctx.stroke();
  ctx.lineCap = "butt"; ctx.strokeStyle = COLORS.rim; ctx.lineWidth = 0.42 * R;
  ctx.beginPath(); ctx.moveTo(ux * 1.0 * R, uy * 1.0 * R); ctx.lineTo(ux * 1.32 * R, uy * 1.32 * R); ctx.stroke();
  // rim
  ctx.lineWidth = rim;
  ctx.beginPath(); ctx.arc(0, 0, R + rim / 2, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // glass: almost clear, warm while it reads, with one glint
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.globalAlpha = 0.06 + 0.16 * glow; ctx.fillStyle = glow > 0.02 ? COLORS.warm : COLORS.glass; ctx.fill();
  ctx.globalAlpha = 0.7; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, 0.07 * R); ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, 0, 0.74 * R, Math.PI * 1.08, Math.PI * 1.36); ctx.stroke();
  ctx.globalAlpha = 0.25; ctx.strokeStyle = COLORS.handle; ctx.lineWidth = Math.max(0.6, 0.03 * R);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export class Lens {
  constructor(U = 1) {
    this.R = Math.max(13, Math.min(36, 20 * U));   // a little taller than a line of the document's text
    this.x = 0; this.y = 0;
    this.bv = { x: 0, y: 0 }; this.vel = { x: 0, y: 0 };
    this.speed = 1;
    this.tilt = 0; this.glow = 0;
    this.lit = 0;                         // seconds the glass stays warm for the figure being read
  }

  place(x, y) {
    this.x = x; this.y = y;
    this.bv = { x: 0, y: 0 }; this.vel = { x: 0, y: 0 };
    this.tilt = 0; this.glow = 0; this.lit = 0;
  }

  // a figure is read: the glass warms for a moment
  focus() {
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
    // the handle trails a little behind the movement, as when a hand moves a loupe
    const want = Math.max(-0.18, Math.min(0.18, -this.vel.x / (2600 * this.R / 20)));
    this.tilt += (want - this.tilt) * Math.min(1, dt * 7);
    this.lit = Math.max(0, this.lit - dt);
    const busy = this.lit > 0;
    this.glow += ((busy ? 1 : 0) - this.glow) * Math.min(1, dt * (busy ? 18 : 5));
  }

  // ctx is in document coordinates
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    drawLens(ctx, this.R, this.glow, HANDLE + this.tilt);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ home page: the lens over a line of a statement
// A line of Netflix's 2022 income and cash flow statements (in thousands, as printed) runs under a fixed lens. The glass
// magnifies what passes under it; a figure the lens has read stays highlighted and underlined.

const LINES = [["Revenues", "31,615,550"], ["Cost of revenues", "19,168,285"], ["Operating income", "5,632,831"],
  ["Interest expense", "(706,212)"], ["Net income", "4,491,924"], ["Diluted earnings per share", "9.95"],
  ["Net cash provided by operating activities", "2,026,257"], ["Purchases of property and equipment", "(407,729)"],
  ["Cash and cash equivalents", "5,147,176"], ["Total assets", "48,594,768"]];
const COLUMN = 980;           // the width of the home page's column (app.css .home-inner)
const MAG = 1.75;             // how much the glass magnifies

export function hero(cv, reduced = false) {
  const ctx = cv.getContext("2d"), H = 100, R = 30, SIZE = 15;
  let tape = [], next = 0, off = 0, glow = 0, last = performance.now(), fresh = true;
  document.fonts?.ready.then(() => { tape = []; off = 0; fresh = true; });      // measured again with the typeface loaded

  // the tape: label, leader dots, figure; each piece keeps its width and, for figures, when the lens read it
  const extend = (W) => {
    ctx.font = `400 ${SIZE}px ${SERIF}`;
    let width = tape.reduce((w, p) => w + p.w, 0);
    while (width < W + 400) {
      const [label, fig] = LINES[next++ % LINES.length];
      const dots = " . . . . . ";
      for (const [kind, text] of [["label", label], ["dots", dots], ["fig", fig], ["gap", "      "]]) {
        const w = ctx.measureText(text).width;
        tape.push({ kind, text, w, read: -1 });
        width += w;
      }
    }
  };

  const paint = (W, cx, cy, css, t) => {
    const v = (k, d) => css.getPropertyValue(k).trim() || d;
    const ink = v("--text", "#e9edf1"), muted = v("--muted", "#8e9aa6"), pen = v("--accent", "#f4f6f8");
    // the highlighter: a tint under dark figures on a light band; on a dark band a full stroke, the figure printed dark on it
    const hl = v("--highlight", "#f6cf45"), dark = document.documentElement.style.colorScheme === "dark", tint = dark ? 0.92 : 0.55;
    ctx.font = `400 ${SIZE}px ${SERIF}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    const base = cy + SIZE * 0.34;
    let x = -off;
    for (const p of tape) {
      const x0 = x; x += p.w;
      if (x < 0) continue;
      if (x0 > W) break;
      if (p.kind === "gap") continue;
      const fade = Math.max(0, Math.min(1, x0 / 60, (W - x0) / 160));
      if (p.kind === "fig" && p.read >= 0) {
        const k = Math.min(1, (t - p.read) / 0.35);
        ctx.globalAlpha = tint * fade; ctx.fillStyle = hl;
        ctx.fillRect(x0 - 2, base - SIZE * 0.86, (p.w + 4) * k, SIZE * 1.12);
        ctx.globalAlpha = fade; ctx.fillStyle = pen;
        ctx.fillRect(x0 - 2, base + 3, (p.w + 4) * k, 1.4);
      }
      ctx.globalAlpha = fade;
      ctx.fillStyle = p.kind === "dots" ? muted : ink;
      ctx.fillText(p.text, x0, base);
      if (dark && p.kind === "fig" && p.read >= 0) {
        ctx.save(); ctx.beginPath();
        ctx.rect(x0 - 2, base - SIZE * 0.86, (p.w + 4) * Math.min(1, (t - p.read) / 0.35), SIZE * 1.12); ctx.clip();
        ctx.fillStyle = "#0a0f15"; ctx.fillText(p.text, x0, base);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  };

  const draw = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const W = cv.clientWidth, dpr = devicePixelRatio || 1;
    if (W && !cv.hidden && cv.offsetParent) {
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const css = getComputedStyle(document.documentElement), t = now / 1000;
      const cx = Math.max(R + 24, (W - COLUMN) / 2 + 20 + COLUMN * 0.3), cy = H / 2 - 8;
      extend(W);
      if (!reduced) off += 38 * dt;
      // pieces that scrolled off on the left are dropped
      while (tape.length && off > tape[0].w) { off -= tape[0].w; tape.shift(); }
      // a figure whose start reaches the middle of the glass is read (those already past it at the start, at once)
      let x = -off, under = false;
      for (const p of tape) {
        if (p.kind === "fig" && p.read < 0 && x <= cx) p.read = fresh ? t - 1 : t;
        if (p.kind === "fig" && x <= cx + R * 0.6 && x + p.w >= cx - R * 0.6) under = true;
        x += p.w;
        if (x > W) break;
      }
      fresh = false;
      glow += ((under ? 1 : 0) - glow) * Math.min(1, dt * (under ? 10 : 4));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      paint(W, cx, cy, css, t);
      // the glass: what is under it, magnified around its centre, on the paper of the panel
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = css.getPropertyValue("--panel").trim() || "#ffffff";
      ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      ctx.translate(cx, cy); ctx.scale(MAG, MAG); ctx.translate(-cx, -cy);
      paint(W, cx, cy, css, t);
      ctx.restore();
      // on the page the loupe is ink; on the band it takes the theme's colours (white on Ink, as on the icon)
      const keep = { ...COLORS };
      COLORS.handle = css.getPropertyValue("--handle").trim() || keep.handle;
      COLORS.rim = css.getPropertyValue("--rim").trim() || keep.rim;
      ctx.save(); ctx.translate(cx, cy); drawLens(ctx, R, glow); ctx.restore();
      Object.assign(COLORS, keep);
    }
    if (!reduced) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  if (reduced) document.fonts?.ready.then(() => requestAnimationFrame(draw));
}
