import { COLORS } from '../utils/constants.js';

export class RenderSystem {
  constructor(canvas, world) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = world;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = innerWidth;
    this.canvas.height = innerHeight;
  }

  draw() {
    const { ctx, canvas, world } = this;
    const level = world.currentLevel;
    const cam = world.camera.applied();

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, level.background?.[0] || COLORS.bgA);
    grad.addColorStop(1, level.background?.[1] || COLORS.bgB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 4; i++) {
      const speed = 0.1 + i * 0.1;
      const off = (cam.x * speed) % 240;
      ctx.fillStyle = `rgba(255,255,255,${0.02 + i * 0.01})`;
      for (let x = -off; x < canvas.width + 240; x += 240) {
        ctx.fillRect(x, 80 + i * 90, 120, 16);
      }
    }

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    const sorted = [...level.objects].sort((a, b) => (a.layer - b.layer) || (a.z - b.z));
    for (const o of sorted) {
      if (!o.enabled) continue;
      this.drawObject(o);
    }

    this.drawPlayer(world.player);

    for (const p of world.particles.items) {
      ctx.globalAlpha = p.t;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (world.mode === 'editor') this.drawEditorGrid(cam);

    ctx.restore();

    this.drawHUD();
  }

  drawObject(o) {
    const { ctx } = this;
    const r = o.rect();
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.rotate((o.rotation * Math.PI) / 180);
    ctx.globalAlpha = o.data.alpha ?? 1;
    switch (o.type) {
      case 'block':
      case 'platform':
        ctx.fillStyle = o.color || COLORS.block;
        ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
        ctx.strokeStyle = '#ffffff55';
        ctx.strokeRect(-r.w / 2, -r.h / 2, r.w, r.h);
        break;
      case 'spike':
        ctx.fillStyle = o.color || COLORS.spike;
        ctx.beginPath();
        ctx.moveTo(-r.w / 2, r.h / 2);
        ctx.lineTo(0, -r.h / 2);
        ctx.lineTo(r.w / 2, r.h / 2);
        ctx.closePath();
        ctx.fill();
        break;
      case 'saw':
        ctx.fillStyle = '#d8dee9';
        ctx.beginPath();
        ctx.arc(0, 0, r.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f76f6f';
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r.w * 0.55, Math.sin(a) * r.w * 0.55);
          ctx.lineTo(Math.cos(a) * r.w * 0.35, Math.sin(a) * r.w * 0.35);
          ctx.stroke();
        }
        break;
      case 'orb':
        this.drawOrb(o, r);
        break;
      case 'pad':
        ctx.fillStyle = o.data.pad === 'red' ? '#ff5a5a' : o.data.pad === 'pink' ? '#ffa0ef' : '#ffde5f';
        ctx.fillRect(-r.w / 2, -r.h / 4, r.w, r.h / 2);
        break;
      case 'portal':
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.strokeRect(-r.w / 2, -r.h / 2, r.w, r.h);
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px sans-serif';
        ctx.fillText(o.data.kind, -r.w / 2 + 3, 4);
        break;
      case 'slope':
        ctx.fillStyle = '#7ec7ff';
        ctx.beginPath();
        if (o.data.dir === 'up') {
          ctx.moveTo(-r.w / 2, r.h / 2);
          ctx.lineTo(r.w / 2, -r.h / 2);
          ctx.lineTo(r.w / 2, r.h / 2);
        } else {
          ctx.moveTo(-r.w / 2, -r.h / 2);
          ctx.lineTo(r.w / 2, r.h / 2);
          ctx.lineTo(-r.w / 2, r.h / 2);
        }
        ctx.closePath();
        ctx.fill();
        break;
      default:
        break;
    }
    ctx.restore();
  }

  drawOrb(o, r) {
    const { ctx } = this;
    const c = {
      yellow: COLORS.orbYellow,
      blue: COLORS.orbBlue,
      pink: COLORS.orbPink,
      green: COLORS.orbGreen,
      black: COLORS.ringBlack,
      red: COLORS.ringRed,
    }[o.data.orb] || '#fff';
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(0, 0, r.w * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff99';
    ctx.stroke();
  }

  drawPlayer(p) {
    const { ctx } = this;
    for (const t of p.trail) {
      ctx.globalAlpha = t.t * 0.5;
      ctx.fillStyle = '#fff';
      ctx.fillRect(t.x - 3, t.y - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    ctx.rotate(p.rotation * 0.03 * p.gravity);
    ctx.fillStyle = ['#67e8f9', '#fca5a5', '#a7f3d0', '#f9a8d4'][this.world.settings.icon % 4];
    if (p.mode === 'wave') {
      ctx.beginPath();
      ctx.moveTo(-p.w / 2, p.h / 2);
      ctx.lineTo(0, -p.h / 2);
      ctx.lineTo(p.w / 2, p.h / 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();
  }

  drawEditorGrid(cam) {
    const { ctx, canvas } = this;
    const size = 40;
    ctx.strokeStyle = '#ffffff1c';
    for (let x = Math.floor(cam.x / size) * size; x < cam.x + canvas.width; x += size) {
      ctx.beginPath(); ctx.moveTo(x, cam.y); ctx.lineTo(x, cam.y + canvas.height); ctx.stroke();
    }
    for (let y = Math.floor(cam.y / size) * size; y < cam.y + canvas.height; y += size) {
      ctx.beginPath(); ctx.moveTo(cam.x, y); ctx.lineTo(cam.x + canvas.width, y); ctx.stroke();
    }
  }

  drawHUD() {
    const { ctx, canvas, world } = this;
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px system-ui';
    ctx.fillText(`${world.currentLevel.name}`, 14, 30);
    ctx.fillText(`${world.state.percent}%`, canvas.width - 90, 30);
    ctx.fillStyle = '#ffffff33';
    ctx.fillRect(12, 40, canvas.width - 24, 8);
    ctx.fillStyle = '#6ef799';
    ctx.fillRect(12, 40, (canvas.width - 24) * world.state.progress, 8);

    ctx.font = '12px system-ui';
    ctx.fillStyle = '#d1d5db';
    ctx.fillText(`mode:${world.player.mode} gravity:${world.player.gravity > 0 ? 'down' : 'up'} state:${world.mode}`, 12, 66);

    if (world.paused) {
      ctx.fillStyle = '#00000088';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '32px system-ui';
      ctx.fillText('Paused', canvas.width / 2 - 50, canvas.height / 2);
    }
  }
}
