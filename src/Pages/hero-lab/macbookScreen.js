import { CanvasTexture, SRGBColorSpace } from "three";

const INK = "#242423";
const PAPER = "#FFFFFF";
const MUTED = "#526052";
const MINT = "#DDF5AD";
const BORDER = "#E1E8DE";

function panel(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function label(ctx, value, x, y, size, weight = 500, color = INK) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function star(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + 2, y - 2, x + size, y);
  ctx.quadraticCurveTo(x + 2, y + 2, x, y + size);
  ctx.quadraticCurveTo(x - 2, y + 2, x - size, y);
  ctx.quadraticCurveTo(x - 2, y - 2, x, y - size);
  ctx.fill();
}

function drawWordmark(ctx, logo) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1024, 640);
  if (logo) {
    const width = 410;
    const height = width * logo.naturalHeight / logo.naturalWidth;
    ctx.drawImage(logo, 307, (640 - height) / 2, width, height);
  } else {
    label(ctx, "LUMEN", 307, 365, 112, 900, PAPER);
  }
  ctx.fillStyle = "#F4F7F9";
  star(ctx, 728, 257, 30);
}

function drawDashboard(ctx) {
  ctx.fillStyle = "#F6F8F5";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 1024, 86);
  ctx.fillStyle = INK;
  star(ctx, 51, 46, 14);
  label(ctx, "Lumen", 75, 55, 27, 800);
  panel(ctx, 811, 27, 164, 39, 19, MINT);
  label(ctx, "Vista general", 836, 52, 17, 700);

  label(ctx, "Tu espacio de trabajo", 39, 150, 49, 750);
  label(ctx, "Tus proyectos y su actividad, en un solo lugar.", 41, 190, 22, 500, MUTED);

  panel(ctx, 40, 226, 562, 166, 22, INK);
  label(ctx, "Un gran día para avanzar.", 65, 303, 33, 750, PAPER);
  label(ctx, "Revisa lo que tu equipo tiene en marcha.", 67, 348, 20, 500, MINT);

  panel(ctx, 624, 226, 360, 166, 22, PAPER, BORDER);
  label(ctx, "Progreso", 650, 274, 21, 600, MUTED);
  label(ctx, "82%", 648, 336, 58, 800);
  panel(ctx, 650, 355, 307, 11, 5, "#EAF0E6");
  panel(ctx, 650, 355, 252, 11, 5, "#A6DC61");

  [["Proyectos", "12"], ["En marcha", "8"]].forEach(([title, value], index) => {
    const x = 40 + index * 255;
    panel(ctx, x, 419, 230, 171, 22, PAPER, BORDER);
    label(ctx, title, x + 24, 465, 21, 600, MUTED);
    label(ctx, value, x + 24, 544, 62, 800);
  });

  panel(ctx, 550, 419, 434, 171, 22, PAPER, BORDER);
  label(ctx, "Actividad", 574, 465, 21, 600, MUTED);
  [29, 44, 36, 62, 53, 70, 85].forEach((height, index) => {
    panel(ctx, 578 + index * 54, 565 - height, 34, height, 7, index === 6 ? "#9FD255" : "#D4ECAA");
  });
}

export function createMacbookScreen(mobile) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? 1 : 2;
  canvas.width = 1024 * scale;
  canvas.height = 640 * scale;
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.scale(scale, scale);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // The GLB display's V coordinates increase from the bottom to the top.
  texture.flipY = true;

  let lastView;
  let wordmark = null;

  return {
    texture,
    draw(view, logo) {
      if (lastView === view && wordmark === logo) return;
      lastView = view;
      wordmark = logo;
      if (view === "dashboard") drawDashboard(ctx);
      else drawWordmark(ctx, logo);
      texture.needsUpdate = true;
    },
  };
}
