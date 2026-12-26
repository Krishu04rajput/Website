/* OUTFRAME's split emblem, machined as two stacks of anodized plates. */
(() => {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = v => v * v * (3 - 2 * v);
  const outline = [
    [-1.01, -.49], [.55, -1.16], [.55, -.69],
    [-.57, -.24], [-.57, .51], [-1.01, .68]
  ];

  function unit(a, b) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  }

  function inset(points, margin) {
    return points.map((p, i) => {
      const before = unit(points[(i + points.length - 1) % points.length], p);
      const after = unit(p, points[(i + 1) % points.length]);
      const scale = margin / (1 + before[0] * after[0] + before[1] * after[1]);
      return [p[0] - (before[1] + after[1]) * scale, p[1] + (before[0] + after[0]) * scale];
    });
  }

  function chamfer(points) {
    return points.flatMap((p, i) => {
      const before = unit(p, points[(i + points.length - 1) % points.length]);
      const after = unit(p, points[(i + 1) % points.length]);
      return [[p[0] + before[0] * .027, p[1] + before[1] * .027],
              [p[0] + after[0] * .027, p[1] + after[1] * .027]];
    });
  }

  function buildPlate(half, rear, front, widthInset, bevel, material, index) {
    const ring = chamfer(inset(outline, widthInset));
    const rim = chamfer(inset(outline, widthInset + bevel));
    const at = (points, depth) => points.map(p => [half * p[0], half * p[1], depth]);
    const rings = [at(rim, rear), at(ring, rear + bevel), at(ring, front - bevel), at(rim, front)];
    const faces = [];
    for (let section = 0; section < 3; section++) {
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        faces.push({
          points: [rings[section][i], rings[section][j], rings[section + 1][j], rings[section + 1][i]],
          kind: section === 1 ? 'wall' : 'bevel', material, half, index
        });
      }
    }
    faces.push({ points: rings[0].slice().reverse(), kind: 'back', material, half, index });
    faces.push({ points: rings[3], kind: 'face', material, half, index });
    return faces;
  }

  const sculpture = [1, -1].flatMap(half => [
    ...buildPlate(half, -.32, -.21, .014, .016, 'titanium', 0),
    ...buildPlate(half, -.21, -.16, .032, .008, 'graphite', 1),
    ...buildPlate(half, -.16, -.06, .008, .016, 'titanium', 2),
    ...buildPlate(half, -.06, .025, .028, .008, 'graphite', 3),
    ...buildPlate(half, .025, .053, .023, .006, 'copper', 4),
    ...buildPlate(half, .053, .105, .028, .008, 'graphite', 5),
    ...buildPlate(half, .105, .31, 0, .027, 'silver', 6)
  ]);

  function mount(canvas) {
    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, density = 0;
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      density = Math.min(devicePixelRatio || 1, 2);
      if (!w || !h) return;
      const pixelsWide = Math.round(w * density), pixelsHigh = Math.round(h * density);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    function render(progress = 0, pointerX = 0, pointerY = 0, timeSeconds = 0) {
      if (!ctx || !w || !h) return;
      const less = motion.matches;
      const t = less ? 0 : timeSeconds;
      const px = less ? 0 : clamp(pointerX, -1, 1);
      const py = less ? 0 : clamp(pointerY, -1, 1);
      const open = smooth(clamp(progress, 0, 1));
      const yaw = -.38 - open * .48 + px * .17 + Math.sin(t * .28) * .043;
      const pitch = -.14 - open * .15 + py * .13 + Math.cos(t * .22) * .024;
      const roll = .045 + .075 * open + .016 * Math.sin(t * .23);
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cx = Math.cos(pitch), sx = Math.sin(pitch);
      const cz = Math.cos(roll), sz = Math.sin(roll);
      const size = Math.min(w * .365, h * .345) / (1 + open * .26);
      const ox = w / 2, oy = h * .49 + size * Math.sin(t * .60) * .015;

      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // A soft contact reflection leaves the surrounding page background visible.
      ctx.save();
      ctx.translate(ox + size * .06, h * .89);
      ctx.scale(size * 1.1, Math.max(size * .095, 1));
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      shadow.addColorStop(0, 'rgba(5,3,2,.37)');
      shadow.addColorStop(1, 'rgba(5,3,2,0)');
      ctx.fillStyle = shadow;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();

      const surfaces = [];
      for (const face of sculpture) {
        const half = face.half;
        const spread = open * (face.index - 3) * .215;
        const points = face.points.map(p => {
          const x = p[0] - half * open * .83;
          const y = p[1] - half * open * .53;
          const z = p[2] + spread + half * open * .08;
          const rotX = x * cy + z * sy, rotZ = z * cy - x * sy;
          const rotY = y * cx - rotZ * sx, depth = y * sx + rotZ * cx;
          const factor = size / (1 - depth * .11);
          return [ox + (rotX * cz - rotY * sz) * factor, oy + (rotX * sz + rotY * cz) * factor, depth];
        });
        // Cull back faces using the polygon's projected signed area.
        let area = 0, depth = 0;
        for (let i = 0; i < points.length; i++) {
          const a = points[i], b = points[(i + 1) % points.length];
          area += a[0] * b[1] - b[0] * a[1];
          depth += a[2];
        }
        if (area > .005) surfaces.push({face, points, depth: depth / points.length});
      }
      surfaces.sort((a, b) => a.depth - b.depth);

      const sheen = Math.sin(t * .35 + px * .65) * .14;
      const metal = ctx.createLinearGradient(ox - size * (1.22 + sheen), oy - size * .83, ox + size * (.96 - sheen), oy + size * .94);
      const stops = [[0,'#786855'],[.10,'#dfcdb3'],[.22,'#58463d'],[.34,'#968370'],
        [.46,'#bfac93'],[.53,'#66594c'],[.69,'#302724'],[.80,'#817368'],[.91,'#b7a99a'],[1,'#493833']];
      stops.forEach(([position, color]) => metal.addColorStop(position, color));
      for (const s of surfaces) {
        const {face, points} = s;
        const a = points[0], b = points[1];
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const reflection = .5 + .5 * Math.cos(angle + 1.45 + yaw * .6);
        const value = clamp(34 + reflection * 118 + (face.kind === 'bevel' ? 53 : 0), 0, 245);
        let color;
        if (face.material === 'silver' && face.kind === 'face') color = metal;
        else if (face.material === 'copper') color = 'hsl(346 44% ' + (31 + reflection * 32) + '%)';
        else if (face.material === 'graphite') color = 'hsl(218 8% ' + (11 + reflection * 14) + '%)';
        else if (face.material === 'titanium' && face.kind === 'face') color = '#8b9296';
        else color = 'rgb(' + Math.round(value) + ',' + Math.round(value + 3) + ',' + Math.round(value + 6) + ')';
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        for(let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = .42;
        ctx.lineJoin = 'round';
        ctx.stroke();
        if (face.kind === 'face' && face.material === 'silver') {
          ctx.strokeStyle = 'rgba(255,255,247,.47)';
          ctx.lineWidth = clamp(size * .0035, .45, 1.2);
          ctx.stroke();
        }
      }
    }
    return { render, destroy: () => observer.disconnect() };
  }
  window.OutframeBrand = { mount };
})();

