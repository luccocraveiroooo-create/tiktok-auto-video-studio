/**
 * TikTok Auto-Video Studio — 8 Vídeos de Fundo Animados Pré-Definidos (1080x1920)
 * Cenas cinematográficas determinísticas em 60fps, zero CORS, prontas para usar imediatamente.
 */
(function () {
  // Gerador determinístico (seed fixa) para partículas consistentes entre frames
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Pré-calcula partículas de cada cena uma única vez (performance máxima 30/60fps)
  const rainDrops = (() => {
    const rnd = makeRng(101);
    return Array.from({ length: 95 }, () => ({
      x: rnd(),
      y: rnd(),
      len: 45 + rnd() * 110,
      speed: 0.45 + rnd() * 0.75,
      width: 1.5 + rnd() * 2.5,
      alpha: 0.14 + rnd() * 0.3
    }));
  })();

  const rainBokeh = (() => {
    const rnd = makeRng(102);
    const colors = ['#25f4ee', '#fe2c55', '#f59e0b', '#60a5fa', '#c084fc', '#fb7185'];
    return Array.from({ length: 22 }, () => ({
      x: rnd(),
      y: rnd(),
      r: 35 + rnd() * 115,
      vx: (rnd() - 0.5) * 0.018,
      vy: (rnd() - 0.5) * 0.014,
      color: colors[Math.floor(rnd() * colors.length)],
      alpha: 0.14 + rnd() * 0.24,
      pulse: rnd() * Math.PI * 2
    }));
  })();

  const starField = (() => {
    const rnd = makeRng(202);
    return Array.from({ length: 170 }, () => ({
      x: (rnd() - 0.5) * 2.2,
      y: (rnd() - 0.5) * 2.2,
      z: rnd(),
      speed: 0.08 + rnd() * 0.16,
      size: 1.2 + rnd() * 2.8,
      hue: rnd() > 0.65 ? '#93c5fd' : rnd() > 0.3 ? '#e9d5ff' : '#ffffff'
    }));
  })();

  const fireEmbers = (() => {
    const rnd = makeRng(303);
    return Array.from({ length: 110 }, () => ({
      x: rnd(),
      y: rnd(),
      r: 2.5 + rnd() * 9.5,
      speedY: 0.08 + rnd() * 0.2,
      swayAmp: 18 + rnd() * 55,
      swayFreq: 0.6 + rnd() * 1.4,
      phase: rnd() * Math.PI * 2,
      hot: rnd() > 0.45
    }));
  })();

  const goldDust = (() => {
    const rnd = makeRng(404);
    return Array.from({ length: 85 }, () => ({
      x: rnd(),
      y: rnd(),
      r: 3 + rnd() * 18,
      vy: 0.03 + rnd() * 0.08,
      vx: (rnd() - 0.5) * 0.02,
      phase: rnd() * Math.PI * 2,
      alpha: 0.16 + rnd() * 0.42
    }));
  })();

  const fogBlobs = (() => {
    const rnd = makeRng(505);
    return Array.from({ length: 14 }, () => ({
      x: rnd(),
      y: 0.1 + rnd() * 0.85,
      rx: 260 + rnd() * 340,
      ry: 140 + rnd() * 220,
      speed: 0.015 + rnd() * 0.03,
      dir: rnd() > 0.5 ? 1 : -1,
      alpha: 0.1 + rnd() * 0.14
    }));
  })();

  const PRESETS = [
    {
      id: 'rain-bokeh',
      name: 'Chuva & Cidade à Noite',
      tag: 'Viral Estético',
      defaultOn: true,
      draw(ctx, w, h, t) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#070b18');
        g.addColorStop(0.5, '#10182f');
        g.addColorStop(1, '#090714');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Luzes bokeh desfocadas da cidade
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const b of rainBokeh) {
          const bx = ((b.x + b.vx * t) % 1 + 1) % 1 * w;
          const by = ((b.y + b.vy * t) % 1 + 1) % 1 * h;
          const pulse = 0.78 + 0.22 * Math.sin(t * 1.4 + b.pulse);
          const rg = ctx.createRadialGradient(bx, by, 4, bx, by, b.r * pulse);
          rg.addColorStop(0, b.color + 'cc');
          rg.addColorStop(0.5, b.color + '44');
          rg.addColorStop(1, b.color + '00');
          ctx.globalAlpha = b.alpha;
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(bx, by, b.r * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Chuva diagonal luminosa
        ctx.save();
        ctx.lineCap = 'round';
        for (const d of rainDrops) {
          const y = ((d.y + t * d.speed) % 1.15) * h - 80;
          const x = ((d.x - t * d.speed * 0.12) % 1 + 1) % 1 * w;
          ctx.strokeStyle = `rgba(186, 230, 253, ${d.alpha})`;
          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - d.len * 0.15, y + d.len);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    {
      id: 'nebula-stars',
      name: 'Galáxia & Estrelas 3D',
      tag: 'Curiosidades',
      defaultOn: true,
      draw(ctx, w, h, t) {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#04050e');
        g.addColorStop(0.5, '#120a2c');
        g.addColorStop(1, '#041224');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Nebulosas em movimento lento
        const neb = [
          [w * (0.3 + 0.12 * Math.sin(t * 0.25)), h * (0.32 + 0.08 * Math.cos(t * 0.2)), 520, 'rgba(139, 92, 246, 0.34)'],
          [w * (0.72 + 0.12 * Math.cos(t * 0.22)), h * (0.68 + 0.08 * Math.sin(t * 0.18)), 540, 'rgba(6, 182, 212, 0.28)'],
          [w * (0.5 + 0.1 * Math.sin(t * 0.19)), h * (0.5 + 0.1 * Math.cos(t * 0.27)), 420, 'rgba(236, 72, 153, 0.22)']
        ];
        for (const [nx, ny, nr, col] of neb) {
          const rg = ctx.createRadialGradient(nx, ny, 20, nx, ny, nr);
          rg.addColorStop(0, col);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, w, h);
        }

        // Voo 3D por campo de estrelas
        const cx = w / 2;
        const cy = h / 2;
        for (const s of starField) {
          const z = ((s.z - t * s.speed) % 1 + 1) % 1;
          const depth = 0.08 + z * 0.92;
          const sx = cx + (s.x / depth) * (w * 0.45);
          const sy = cy + (s.y / depth) * (h * 0.38);
          if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
          const r = (1 - depth) * s.size * 2.2 + 0.6;
          ctx.globalAlpha = Math.min(1, (1 - depth) * 1.15);
          ctx.fillStyle = s.hue;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    },
    {
      id: 'golden-embers',
      name: 'Brasas & Fogo Épico',
      tag: 'Motivacional',
      defaultOn: true,
      draw(ctx, w, h, t) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#0a0505');
        g.addColorStop(0.55, '#1f0b06');
        g.addColorStop(1, '#431407');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Brilho quente vindo de baixo
        const glow = ctx.createRadialGradient(w / 2, h * 1.05, 60, w / 2, h * 0.95, h * 0.72);
        glow.addColorStop(0, 'rgba(249, 115, 22, 0.55)');
        glow.addColorStop(0.45, 'rgba(220, 38, 38, 0.24)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Faíscas subindo
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const e of fireEmbers) {
          const yProg = ((e.y - t * e.speedY) % 1 + 1) % 1;
          const ey = yProg * h;
          const ex = e.x * w + Math.sin(t * e.swayFreq + e.phase) * e.swayAmp;
          const fade = Math.sin(yProg * Math.PI);
          const col = e.hot ? '#fde047' : '#fb923c';
          const rg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, e.r * 2.2);
          rg.addColorStop(0, '#ffffff');
          rg.addColorStop(0.35, col);
          rg.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.globalAlpha = Math.max(0, fade * 0.9);
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(ex, ey, e.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    {
      id: 'aurora-silk',
      name: 'Aurora Boreal Fluida',
      tag: 'Calmo / Dicas',
      defaultOn: true,
      draw(ctx, w, h, t) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#030816');
        g.addColorStop(0.5, '#071a2b');
        g.addColorStop(1, '#060c1a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        const ribbons = [
          { yBase: h * 0.34, amp: 130, speed: 0.65, c1: 'rgba(37, 244, 238, 0.32)', c2: 'rgba(16, 185, 129, 0.02)' },
          { yBase: h * 0.52, amp: 160, speed: -0.5, c1: 'rgba(139, 92, 246, 0.32)', c2: 'rgba(59, 130, 246, 0.02)' },
          { yBase: h * 0.70, amp: 120, speed: 0.45, c1: 'rgba(254, 44, 85, 0.24)', c2: 'rgba(168, 85, 247, 0.02)' }
        ];

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const rb of ribbons) {
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 45) {
            const wave =
              Math.sin((x / w) * Math.PI * 2.2 + t * rb.speed) * rb.amp +
              Math.cos((x / w) * Math.PI * 3.8 - t * rb.speed * 0.7) * (rb.amp * 0.4);
            ctx.lineTo(x, rb.yBase + wave);
          }
          ctx.lineTo(w, h);
          ctx.closePath();

          const lg = ctx.createLinearGradient(0, rb.yBase - rb.amp, 0, rb.yBase + 460);
          lg.addColorStop(0, rb.c1);
          lg.addColorStop(1, rb.c2);
          ctx.fillStyle = lg;
          ctx.fill();
        }
        ctx.restore();
      }
    },
    {
      id: 'luxury-gold',
      name: 'Ouro & Luzes de Luxo',
      tag: 'Finanças / Sucesso',
      defaultOn: true,
      draw(ctx, w, h, t) {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#090705');
        g.addColorStop(0.5, '#1e1608');
        g.addColorStop(1, '#080604');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Feixes de luz dourada girando suavemente
        ctx.save();
        ctx.translate(w / 2, h * 0.22);
        ctx.rotate(Math.sin(t * 0.22) * 0.25);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          const rg = ctx.createLinearGradient(0, 0, 0, h * 1.1);
          rg.addColorStop(0, 'rgba(250, 204, 21, 0.16)');
          rg.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(-45, 0);
          ctx.lineTo(45, 0);
          ctx.lineTo(240, h * 1.1);
          ctx.lineTo(-240, h * 1.1);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Partículas douradas flutuando
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const p of goldDust) {
          const py = ((p.y - t * p.vy) % 1 + 1) % 1 * h;
          const px = ((p.x + t * p.vx) % 1 + 1) % 1 * w + Math.sin(t + p.phase) * 16;
          const twinkle = 0.55 + 0.45 * Math.sin(t * 2.2 + p.phase);
          const rg = ctx.createRadialGradient(px, py, 1, px, py, p.r);
          rg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          rg.addColorStop(0.5, 'rgba(245, 158, 11, 0.45)');
          rg.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    {
      id: 'cyber-highway',
      name: 'Estrada Neon 3D',
      tag: 'Alta Retenção',
      defaultOn: true,
      draw(ctx, w, h, t) {
        const horizonY = h * 0.48;
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, '#070414');
        sky.addColorStop(0.65, '#250c44');
        sky.addColorStop(1, '#7c1854');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizonY);

        // Sol Retrowave no horizonte
        const sunR = 210;
        const sunGrad = ctx.createLinearGradient(0, horizonY - sunR, 0, horizonY);
        sunGrad.addColorStop(0, '#fde047');
        sunGrad.addColorStop(0.5, '#f97316');
        sunGrad.addColorStop(1, '#fe2c55');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(w / 2, horizonY - 20, sunR, Math.PI, 0);
        ctx.fill();

        // Chão escuro + Grade 3D em perspectiva avançando continuamente
        const floor = ctx.createLinearGradient(0, horizonY, 0, h);
        floor.addColorStop(0, '#19082c');
        floor.addColorStop(1, '#06050f');
        ctx.fillStyle = floor;
        ctx.fillRect(0, horizonY, w, h - horizonY);

        ctx.save();
        ctx.strokeStyle = 'rgba(37, 244, 238, 0.55)';
        ctx.lineWidth = 2.5;
        // Linhas radiais de perspectiva
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(w / 2 + i * 34, horizonY);
          ctx.lineTo(w / 2 + i * 280, h);
          ctx.stroke();
        }
        // Linhas horizontais vindo em direção à câmera
        const rows = 14;
        for (let r = 0; r < rows; r++) {
          const p = ((r / rows) + (t * 0.42)) % 1;
          const y = horizonY + Math.pow(p, 2.3) * (h - horizonY);
          ctx.strokeStyle = `rgba(254, 44, 85, ${(0.18 + p * 0.72).toFixed(2)})`;
          ctx.lineWidth = 1.5 + p * 3;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    {
      id: 'hypnotic-tunnel',
      name: 'Túnel Hipnótico Neon',
      tag: 'Retenção Pura',
      defaultOn: false,
      draw(ctx, w, h, t) {
        ctx.fillStyle = '#06070f';
        ctx.fillRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        const count = 16;

        ctx.save();
        for (let i = 0; i < count; i++) {
          const p = ((i / count) + t * 0.28) % 1;
          const radius = Math.pow(p, 2.0) * 1150 + 18;
          const alpha = Math.sin(p * Math.PI) * 0.75;
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(37, 244, 238, ${alpha.toFixed(3)})`
            : `rgba(254, 44, 85, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 2 + p * 8;
          ctx.beginPath();
          ctx.arc(cx + Math.sin(t * 0.8 + i * 0.4) * 28, cy + Math.cos(t * 0.7 + i * 0.4) * 34, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    {
      id: 'dark-storm',
      name: 'Névoa Sombria & Trovão',
      tag: 'Canal Dark',
      defaultOn: false,
      draw(ctx, w, h, t) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#04060c');
        g.addColorStop(0.5, '#0c1322');
        g.addColorStop(1, '#05070e');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Relâmpago sutil periódico a cada ~5.5s
        const flashCycle = t % 5.5;
        const flashAlpha =
          flashCycle > 4.6 && flashCycle < 4.78
            ? 0.22
            : flashCycle > 4.86 && flashCycle < 4.98
            ? 0.14
            : 0;
        if (flashAlpha > 0) {
          const lg = ctx.createRadialGradient(w * 0.55, h * 0.22, 30, w * 0.55, h * 0.25, w * 0.9);
          lg.addColorStop(0, `rgba(191, 219, 254, ${flashAlpha})`);
          lg.addColorStop(1, 'rgba(191, 219, 254, 0)');
          ctx.fillStyle = lg;
          ctx.fillRect(0, 0, w, h);
        }

        // Nuvens / névoa deslizando
        for (const f of fogBlobs) {
          const fx = (((f.x + t * f.speed * f.dir) % 1.4 + 1.4) % 1.4 - 0.2) * w;
          const fy = f.y * h;
          const rg = ctx.createRadialGradient(fx, fy, 10, fx, fy, f.rx);
          rg.addColorStop(0, `rgba(100, 116, 139, ${f.alpha + flashAlpha * 0.4})`);
          rg.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.ellipse(fx, fy, f.rx, f.ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  ];

  const thumbCache = new Map();
  function getThumbnail(preset) {
    if (thumbCache.has(preset.id)) return thumbCache.get(preset.id);
    const c = document.createElement('canvas');
    c.width = 180;
    c.height = 280;
    const ctx = c.getContext('2d');
    preset.draw(ctx, c.width, c.height, 2.4);
    const url = c.toDataURL('image/jpeg', 0.82);
    thumbCache.set(preset.id, url);
    return url;
  }

  function getAll() {
    return PRESETS;
  }

  function getDefaultIds() {
    return PRESETS.filter((p) => p.defaultOn).map((p) => p.id);
  }

  function getEnabled(enabledIds) {
    const set = new Set(Array.isArray(enabledIds) ? enabledIds : getDefaultIds());
    return PRESETS.filter((p) => set.has(p.id));
  }

  window.StudioPresetBGs = {
    getAll,
    getDefaultIds,
    getEnabled,
    getThumbnail
  };
})();
