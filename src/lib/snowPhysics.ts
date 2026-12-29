import type { PlatformSpec, SeesawSpec, SnowballRole, SnowballSpec } from "@/lib/levels";

export interface Vec2 {
  x: number;
  y: number;
}

export interface SnowballBody {
  index: number;
  role: SnowballRole;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  radius: number;
  mass: number;
  invMass: number;
  invInertia: number;
}

export interface PlatformBody {
  spec: PlatformSpec;
  x: number;
  y: number;
  hw: number;
  hh: number;
  angle: number;
  cos: number;
  sin: number;
  friction: number;
  restitution: number;
  isBouncy: boolean;
  bouncePulse: number;
}

export interface SeesawBody {
  x: number;
  y: number;
  hw: number;
  hh: number;
  angle: number;
  omega: number;
  invInertia: number;
  maxAngle: number;
}

export interface DrawnBody {
  id: string;
  kind: "stroke" | "boulder";
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  mass: number;
  invMass: number;
  invInertia: number;
  localPoints: Vec2[];
  halfThick: number;
  radius: number;
  boundingRadius: number;
}

export interface SnowBond {
  a: number;
  b: number;
  restLength: number;
}

export interface PhysicsWorld {
  gravity: number;
  snowballs: SnowballBody[];
  platforms: PlatformBody[];
  seesaws: SeesawBody[];
  drawn: DrawnBody[];
  bonds: SnowBond[];
  onBouncyHit?: (snowball: SnowballBody, platform: PlatformBody) => void;
}

export const STROKE_THICKNESS = 15;
const STROKE_HALF_THICK = STROKE_THICKNESS / 2;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function cross(ax: number, ay: number, bx: number, by: number): number {
  return ax * by - ay * bx;
}

function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): Vec2 {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) return { x: ax, y: ay };
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  return { x: ax + abx * t, y: ay + aby * t };
}

function getBoxCorners(
  cx: number,
  cy: number,
  hw: number,
  hh: number,
  cos: number,
  sin: number
): [Vec2, Vec2, Vec2, Vec2] {
  const rx = hw * cos;
  const ry = hw * sin;
  const ux = -hh * sin;
  const uy = hh * cos;
  return [
    { x: cx - rx - ux, y: cy - ry - uy },
    { x: cx + rx - ux, y: cy + ry - uy },
    { x: cx + rx + ux, y: cy + ry + uy },
    { x: cx - rx + ux, y: cy - ry + uy },
  ];
}

function getDrawnWorldPoints(body: DrawnBody): Vec2[] {
  const cos = Math.cos(body.angle);
  const sin = Math.sin(body.angle);
  return body.localPoints.map((p) => ({
    x: body.x + p.x * cos - p.y * sin,
    y: body.y + p.x * sin + p.y * cos,
  }));
}

export function createPhysicsWorld(
  snowballSpecs: SnowballSpec[],
  platformSpecs: PlatformSpec[],
  seesawSpecs: SeesawSpec[] = []
): PhysicsWorld {
  const snowballs: SnowballBody[] = snowballSpecs.map((s, index) => {
    const mass = Math.PI * s.radius * s.radius * 0.0024;
    const inertia = 0.5 * mass * s.radius * s.radius;
    return {
      index,
      role: s.role,
      x: s.x,
      y: s.y,
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
      radius: s.radius,
      mass,
      invMass: 1 / mass,
      invInertia: 1 / inertia,
    };
  });

  const platforms: PlatformBody[] = platformSpecs.map((spec) => {
    const angle = spec.angle ?? 0;
    const isBouncy = spec.kind === "bouncy";
    const isIce = spec.kind === "ice";
    return {
      spec,
      x: spec.x,
      y: spec.y,
      hw: spec.w / 2,
      hh: spec.h / 2,
      angle,
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      friction: isIce ? 0.015 : 0.85,
      restitution: isBouncy ? 0.95 : 0.16,
      isBouncy,
      bouncePulse: 0,
    };
  });

  const seesaws: SeesawBody[] = seesawSpecs.map((ss) => {
    const h = ss.h ?? 22;
    const mass = ss.w * h * 0.0038;
    const inertia = (mass * (ss.w * ss.w + h * h)) / 12;
    return {
      x: ss.x,
      y: ss.y,
      hw: ss.w / 2,
      hh: h / 2,
      angle: 0,
      omega: 0,
      invInertia: 1 / inertia,
      maxAngle: 0.62,
    };
  });

  return {
    gravity: 920,
    snowballs,
    platforms,
    seesaws,
    drawn: [],
    bonds: [],
  };
}

function pathLength(points: Vec2[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return len;
}

function resamplePolyline(points: Vec2[], spacing: number): Vec2[] {
  if (points.length <= 1) return points;
  const result: Vec2[] = [points[0]];
  let last = points[0];

  for (let i = 1; i < points.length; i++) {
    const pt = points[i];
    const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
    if (dist >= spacing) {
      const steps = Math.floor(dist / spacing);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        result.push({
          x: last.x + (pt.x - last.x) * t,
          y: last.y + (pt.y - last.y) * t,
        });
      }
      last = result[result.length - 1];
    }
  }

  const end = points[points.length - 1];
  if (Math.hypot(end.x - last.x, end.y - last.y) > 4) {
    result.push(end);
  }
  return result;
}

function pushOutsideSnowballs(points: Vec2[], snowballs: SnowballBody[]): Vec2[] {
  return points.map((pt) => {
    let x = pt.x;
    let y = pt.y;
    for (const sb of snowballs) {
      const dx = x - sb.x;
      const dy = y - sb.y;
      const minDist = sb.radius + STROKE_HALF_THICK + 5;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        const nx = dist > 0.01 ? dx / dist : 0;
        const ny = dist > 0.01 ? dy / dist : -1;
        x = sb.x + nx * minDist;
        y = sb.y + ny * minDist;
      }
    }
    return { x, y };
  });
}

export function createDrawnBody(
  rawPoints: Vec2[],
  snowballs: SnowballBody[]
): DrawnBody | null {
  if (rawPoints.length === 0) return null;
  const safePoints = pushOutsideSnowballs(rawPoints, snowballs);
  const totalLen = pathLength(safePoints);

  // Toque corto -> bolita de hielo compacta y pesada (ideal para balancines y empujones)
  if (totalLen < 20) {
    const p = safePoints[0];
    const radius = 21;
    const mass = Math.PI * radius * radius * 0.0052;
    const inertia = 0.5 * mass * radius * radius;
    return {
      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: "boulder",
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
      mass,
      invMass: 1 / mass,
      invInertia: 1 / inertia,
      localPoints: [{ x: 0, y: 0 }],
      halfThick: radius,
      radius,
      boundingRadius: radius,
    };
  }

  const sampled = resamplePolyline(safePoints, 16);
  if (sampled.length < 2) return null;

  // Calcular centro de masas ponderado por longitud de cada segmento
  let cx = 0;
  let cy = 0;
  let segLenSum = 0;
  for (let i = 1; i < sampled.length; i++) {
    const a = sampled[i - 1];
    const b = sampled[i];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    cx += ((a.x + b.x) / 2) * segLen;
    cy += ((a.y + b.y) / 2) * segLen;
    segLenSum += segLen;
  }
  if (segLenSum < 4) return null;
  cx /= segLenSum;
  cy /= segLenSum;

  const localPoints = sampled.map((p) => ({ x: p.x - cx, y: p.y - cy }));

  // Masa e inercia realista proporcional al trazo dibujado
  const linearDensity = STROKE_THICKNESS * 0.0042;
  const mass = Math.max(3.2, segLenSum * linearDensity);
  let inertia = 0;
  let maxDist = STROKE_HALF_THICK;

  for (let i = 1; i < localPoints.length; i++) {
    const a = localPoints[i - 1];
    const b = localPoints[i];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    const segMass = Math.max(0.05, segLen * linearDensity);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    inertia += segMass * (mx * mx + my * my + (segLen * segLen) / 12);
    maxDist = Math.max(
      maxDist,
      Math.hypot(a.x, a.y) + STROKE_HALF_THICK,
      Math.hypot(b.x, b.y) + STROKE_HALF_THICK
    );
  }
  inertia = Math.max(inertia, mass * 320);

  return {
    id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: "stroke",
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
    angle: 0,
    omega: 0,
    mass,
    invMass: 1 / mass,
    invInertia: 1 / inertia,
    localPoints,
    halfThick: STROKE_HALF_THICK,
    radius: STROKE_HALF_THICK,
    boundingRadius: maxDist,
  };
}

interface RigidRef {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  invMass: number;
  invInertia: number;
}

/**
 * Resuelve un contacto entre dos cuerpos rígidos A y B.
 * La normal (nx, ny) apunta siempre desde A hacia B.
 */
function resolveContact(
  a: RigidRef,
  b: RigidRef,
  cx: number,
  cy: number,
  nx: number,
  ny: number,
  pen: number,
  restitution: number,
  friction: number
): boolean {
  const totalInvMass = a.invMass + b.invMass;

  // 1. Corrección posicional suave (sin explotar)
  const slop = 0.25;
  if (pen > slop) {
    if (totalInvMass > 0) {
      const corr = ((pen - slop) * 0.62) / totalInvMass;
      a.x -= nx * corr * a.invMass;
      a.y -= ny * corr * a.invMass;
      b.x += nx * corr * b.invMass;
      b.y += ny * corr * b.invMass;
    }
  }

  // 2. Velocidad relativa en el punto de contacto
  const rAx = cx - a.x;
  const rAy = cy - a.y;
  const rBx = cx - b.x;
  const rBy = cy - b.y;

  const vAx = a.vx - a.omega * rAy;
  const vAy = a.vy + a.omega * rAx;
  const vBx = b.vx - b.omega * rBy;
  const vBy = b.vy + b.omega * rBx;

  const rvx = vBx - vAx;
  const rvy = vBy - vAy;
  const velAlongNormal = rvx * nx + rvy * ny;

  if (velAlongNormal > 0) return false;

  const rAxN = cross(rAx, rAy, nx, ny);
  const rBxN = cross(rBx, rBy, nx, ny);
  const invMassSum =
    totalInvMass + rAxN * rAxN * a.invInertia + rBxN * rBxN * b.invInertia;
  if (invMassSum < 1e-8) return false;

  // Sin rebote microscópico cuando descansa suavemente
  const effRest = Math.abs(velAlongNormal) < 42 ? 0 : restitution;
  const j = (-(1 + effRest) * velAlongNormal) / invMassSum;

  const jx = nx * j;
  const jy = ny * j;

  a.vx -= jx * a.invMass;
  a.vy -= jy * a.invMass;
  a.omega -= cross(rAx, rAy, jx, jy) * a.invInertia;

  b.vx += jx * b.invMass;
  b.vy += jy * b.invMass;
  b.omega += cross(rBx, rBy, jx, jy) * b.invInertia;

  // 3. Fricción tangencial (Coulomb)
  const tx = -ny;
  const ty = nx;
  const vAx2 = a.vx - a.omega * rAy;
  const vAy2 = a.vy + a.omega * rAx;
  const vBx2 = b.vx - b.omega * rBy;
  const vBy2 = b.vy + b.omega * rBx;
  const vt = (vBx2 - vAx2) * tx + (vBy2 - vAy2) * ty;

  const rAxT = cross(rAx, rAy, tx, ty);
  const rBxT = cross(rBx, rBy, tx, ty);
  const invMassT =
    totalInvMass + rAxT * rAxT * a.invInertia + rBxT * rBxT * b.invInertia;

  if (invMassT > 1e-8) {
    let jt = -vt / invMassT;
    const maxFriction = j * friction;
    jt = clamp(jt, -maxFriction, maxFriction);

    const ftx = tx * jt;
    const fty = ty * jt;

    a.vx -= ftx * a.invMass;
    a.vy -= fty * a.invMass;
    a.omega -= cross(rAx, rAy, ftx, fty) * a.invInertia;

    b.vx += ftx * b.invMass;
    b.vy += fty * b.invMass;
    b.omega += cross(rBx, rBy, ftx, fty) * b.invInertia;
  }

  return true;
}

const STATIC_REF: RigidRef = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  omega: 0,
  invMass: 0,
  invInertia: 0,
};

function circleVsOrientedBox(
  cx: number,
  cy: number,
  r: number,
  bx: number,
  by: number,
  hw: number,
  hh: number,
  cos: number,
  sin: number
): { contactX: number; contactY: number; nx: number; ny: number; pen: number } | null {
  const dx = cx - bx;
  const dy = cy - by;
  const lx = dx * cos + dy * sin;
  const ly = -dx * sin + dy * cos;

  const qx = clamp(lx, -hw, hw);
  const qy = clamp(ly, -hh, hh);

  const ox = lx - qx;
  const oy = ly - qy;
  const distSq = ox * ox + oy * oy;

  let lnx = 0;
  let lny = -1;
  let pen = 0;

  if (distSq > 1e-6) {
    if (distSq >= r * r) return null;
    const dist = Math.sqrt(distSq);
    lnx = ox / dist;
    lny = oy / dist;
    pen = r - dist;
  } else {
    // Centro dentro de la caja -> empujar hacia el borde más cercano
    const penX = hw - Math.abs(lx);
    const penY = hh - Math.abs(ly);
    if (penX < penY) {
      lnx = lx >= 0 ? 1 : -1;
      lny = 0;
      pen = penX + r;
    } else {
      lnx = 0;
      lny = ly >= 0 ? 1 : -1;
      pen = penY + r;
    }
  }

  const nx = lnx * cos - lny * sin;
  const ny = lnx * sin + lny * cos;
  const contactX = bx + qx * cos - qy * sin;
  const contactY = by + qx * sin + qy * cos;
  return { contactX, contactY, nx, ny, pen };
}

function makeSeesawRigidRef(ss: SeesawBody): RigidRef {
  return {
    x: ss.x,
    y: ss.y,
    vx: 0,
    vy: 0,
    angle: ss.angle,
    omega: ss.omega,
    invMass: 0,
    invInertia: ss.invInertia,
  };
}

function resolveCircleVsBoxBody(
  circle: RigidRef,
  radius: number,
  boxRef: RigidRef,
  hw: number,
  hh: number,
  cos: number,
  sin: number,
  restitution: number,
  friction: number
): boolean {
  const hit = circleVsOrientedBox(
    circle.x,
    circle.y,
    radius,
    boxRef.x,
    boxRef.y,
    hw,
    hh,
    cos,
    sin
  );
  if (!hit) return false;
  // hit.nx, hit.ny apuntan de box -> circle
  return resolveContact(
    boxRef,
    circle,
    hit.contactX,
    hit.contactY,
    hit.nx,
    hit.ny,
    hit.pen,
    restitution,
    friction
  );
}

function resolveDrawnVsBox(
  drawn: DrawnBody,
  worldPts: Vec2[],
  boxRef: RigidRef,
  hw: number,
  hh: number,
  cos: number,
  sin: number,
  restitution: number,
  friction: number
): boolean {
  let touched = false;

  if (drawn.kind === "boulder") {
    return resolveCircleVsBoxBody(
      drawn,
      drawn.radius,
      boxRef,
      hw,
      hh,
      cos,
      sin,
      restitution,
      friction
    );
  }

  // 1) Cada vértice del trazo contra la caja
  for (let i = 0; i < worldPts.length; i++) {
    const pt = worldPts[i];
    const hit = circleVsOrientedBox(
      pt.x,
      pt.y,
      drawn.halfThick,
      boxRef.x,
      boxRef.y,
      hw,
      hh,
      cos,
      sin
    );
    if (hit) {
      touched = true;
      resolveContact(
        boxRef,
        drawn,
        hit.contactX,
        hit.contactY,
        hit.nx,
        hit.ny,
        hit.pen,
        restitution,
        friction
      );
    }
  }

  // 2) Cada esquina de la caja contra los segmentos del trazo (clave para puentes apoyados en bordes)
  const corners = getBoxCorners(boxRef.x, boxRef.y, hw, hh, cos, sin);
  for (let c = 0; c < corners.length; c++) {
    const corner = corners[c];
    for (let i = 1; i < worldPts.length; i++) {
      const a = worldPts[i - 1];
      const b = worldPts[i];
      const q = closestPointOnSegment(corner.x, corner.y, a.x, a.y, b.x, b.y);
      const dx = q.x - corner.x;
      const dy = q.y - corner.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < drawn.halfThick * drawn.halfThick && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const nx = dx / dist; // esquina(box) -> segmento(drawn)
        const ny = dy / dist;
        const pen = drawn.halfThick - dist;
        touched = true;
        resolveContact(
          boxRef,
          drawn,
          corner.x,
          corner.y,
          nx,
          ny,
          pen,
          restitution,
          friction
        );
      }
    }
  }

  return touched;
}

function resolveCircleVsDrawn(
  circle: RigidRef,
  radius: number,
  drawn: DrawnBody,
  worldPts: Vec2[],
  restitution: number,
  friction: number
): void {
  const dxCenter = circle.x - drawn.x;
  const dyCenter = circle.y - drawn.y;
  const maxR = radius + drawn.boundingRadius + 6;
  if (dxCenter * dxCenter + dyCenter * dyCenter > maxR * maxR) return;

  if (drawn.kind === "boulder") {
    const distSq = dxCenter * dxCenter + dyCenter * dyCenter;
    const minDist = radius + drawn.radius;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const nx = dxCenter / dist; // drawn -> circle
      const ny = dyCenter / dist;
      const cx = drawn.x + nx * drawn.radius;
      const cy = drawn.y + ny * drawn.radius;
      resolveContact(
        drawn,
        circle,
        cx,
        cy,
        nx,
        ny,
        minDist - dist,
        restitution,
        friction
      );
    }
    return;
  }

  for (let i = 1; i < worldPts.length; i++) {
    const a = worldPts[i - 1];
    const b = worldPts[i];
    const q = closestPointOnSegment(circle.x, circle.y, a.x, a.y, b.x, b.y);
    const dx = circle.x - q.x;
    const dy = circle.y - q.y;
    const minDist = radius + drawn.halfThick;
    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist; // drawn -> circle
      const ny = dy / dist;
      resolveContact(
        drawn,
        circle,
        q.x,
        q.y,
        nx,
        ny,
        minDist - dist,
        restitution,
        friction
      );
    }
  }
}

function resolveDrawnVsDrawn(
  a: DrawnBody,
  ptsA: Vec2[],
  b: DrawnBody,
  ptsB: Vec2[]
): void {
  const dxC = b.x - a.x;
  const dyC = b.y - a.y;
  const maxR = a.boundingRadius + b.boundingRadius + 4;
  if (dxC * dxC + dyC * dyC > maxR * maxR) return;

  if (a.kind === "boulder" && b.kind === "boulder") {
    const distSq = dxC * dxC + dyC * dyC;
    const minDist = a.radius + b.radius;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const nx = dxC / dist;
      const ny = dyC / dist;
      resolveContact(
        a,
        b,
        a.x + nx * a.radius,
        a.y + ny * a.radius,
        nx,
        ny,
        minDist - dist,
        0.15,
        0.75
      );
    }
    return;
  }

  if (a.kind === "boulder") {
    resolveCircleVsDrawn(a, a.radius, b, ptsB, 0.12, 0.75);
    return;
  }
  if (b.kind === "boulder") {
    resolveCircleVsDrawn(b, b.radius, a, ptsA, 0.12, 0.75);
    return;
  }

  const minDist = a.halfThick + b.halfThick;
  const minDistSq = minDist * minDist;

  // Vértices de A contra segmentos de B
  for (let i = 0; i < ptsA.length; i++) {
    const p = ptsA[i];
    for (let j = 1; j < ptsB.length; j++) {
      const q = closestPointOnSegment(p.x, p.y, ptsB[j - 1].x, ptsB[j - 1].y, ptsB[j].x, ptsB[j].y);
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDistSq && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        resolveContact(
          a,
          b,
          (p.x + q.x) / 2,
          (p.y + q.y) / 2,
          dx / dist,
          dy / dist,
          minDist - dist,
          0.08,
          0.8
        );
      }
    }
  }

  // Vértices de B contra segmentos de A
  for (let i = 0; i < ptsB.length; i++) {
    const p = ptsB[i];
    for (let j = 1; j < ptsA.length; j++) {
      const q = closestPointOnSegment(p.x, p.y, ptsA[j - 1].x, ptsA[j - 1].y, ptsA[j].x, ptsA[j].y);
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDistSq && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        resolveContact(
          a,
          b,
          (p.x + q.x) / 2,
          (p.y + q.y) / 2,
          dx / dist,
          dy / dist,
          minDist - dist,
          0.08,
          0.8
        );
      }
    }
  }
}

export function stepPhysicsWorld(world: PhysicsWorld, dtTotal: number): void {
  const SUBSTEPS = 6;
  const dt = Math.min(0.032, dtTotal) / SUBSTEPS;

  for (let step = 0; step < SUBSTEPS; step++) {
    // 1. Integrar fuerzas (gravedad y amortiguación suave)
    for (const sb of world.snowballs) {
      sb.vy += world.gravity * dt;
      sb.vx *= 0.9985;
      sb.vy *= 0.9985;
      sb.omega *= 0.992;
      sb.vx = clamp(sb.vx, -950, 950);
      sb.vy = clamp(sb.vy, -950, 950);
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.angle += sb.omega * dt;
    }

    for (const d of world.drawn) {
      d.vy += world.gravity * dt;
      d.vx *= 0.997;
      d.vy *= 0.997;
      d.omega *= 0.985;
      d.vx = clamp(d.vx, -900, 900);
      d.vy = clamp(d.vy, -900, 900);
      d.omega = clamp(d.omega, -9, 9);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.angle += d.omega * dt;
    }

    for (const ss of world.seesaws) {
      // Ligero muelle de centrado suave para que el balancín se sienta natural
      ss.omega *= 0.988;
      ss.omega = clamp(ss.omega, -6.5, 6.5);
      ss.angle += ss.omega * dt;
      if (ss.angle > ss.maxAngle) {
        ss.angle = ss.maxAngle;
        if (ss.omega > 0) ss.omega *= -0.25;
      } else if (ss.angle < -ss.maxAngle) {
        ss.angle = -ss.maxAngle;
        if (ss.omega < 0) ss.omega *= -0.25;
      }
    }

    // Cache de vértices en mundo para trazos dibujados
    const drawnPts = world.drawn.map((d) => getDrawnWorldPoints(d));

    // 2. Colisiones de bolas de nieve con plataformas estáticas
    for (const sb of world.snowballs) {
      for (const plat of world.platforms) {
        const hit = circleVsOrientedBox(
          sb.x,
          sb.y,
          sb.radius,
          plat.x,
          plat.y,
          plat.hw,
          plat.hh,
          plat.cos,
          plat.sin
        );
        if (hit) {
          STATIC_REF.x = plat.x;
          STATIC_REF.y = plat.y;
          const resolved = resolveContact(
            STATIC_REF,
            sb,
            hit.contactX,
            hit.contactY,
            hit.nx,
            hit.ny,
            hit.pen,
            plat.restitution,
            plat.isBouncy ? 0.08 : 0.025
          );
          if (plat.isBouncy && resolved && plat.bouncePulse < 0.65) {
            const nx = Math.sin(plat.angle);
            const ny = -Math.cos(plat.angle);
            sb.vx = clamp(sb.vx * 0.72 + nx * 460, -640, 640);
            sb.vy = clamp(Math.min(sb.vy, 0) * 0.25 + ny * 620, -720, -420);
            plat.bouncePulse = 1;
            world.onBouncyHit?.(sb, plat);
          }
        }
      }
    }

    // 3. Colisiones de bolas de nieve con balancines
    for (const ss of world.seesaws) {
      const cos = Math.cos(ss.angle);
      const sin = Math.sin(ss.angle);
      const ssRef = makeSeesawRigidRef(ss);
      for (const sb of world.snowballs) {
        resolveCircleVsBoxBody(sb, sb.radius, ssRef, ss.hw, ss.hh, cos, sin, 0.16, 0.04);
      }
      ss.omega = ssRef.omega;
    }

    // 4. Colisiones de trazos dibujados con plataformas estáticas y balancines
    for (let i = 0; i < world.drawn.length; i++) {
      const d = world.drawn[i];
      const pts = drawnPts[i];
      let grounded = false;

      for (const plat of world.platforms) {
        STATIC_REF.x = plat.x;
        STATIC_REF.y = plat.y;
        const hit = resolveDrawnVsBox(
          d,
          pts,
          STATIC_REF,
          plat.hw,
          plat.hh,
          plat.cos,
          plat.sin,
          plat.isBouncy ? 0.65 : 0.08,
          plat.friction
        );
        if (hit) grounded = true;
      }

      for (const ss of world.seesaws) {
        const cos = Math.cos(ss.angle);
        const sin = Math.sin(ss.angle);
        const ssRef = makeSeesawRigidRef(ss);
        const hit = resolveDrawnVsBox(
          d,
          pts,
          ssRef,
          ss.hw,
          ss.hh,
          cos,
          sin,
          0.08,
          0.8
        );
        ss.omega = ssRef.omega;
        if (hit) grounded = true;
      }

      // Micro-estabilización cuando un puente o rampa descansa sobre plataformas
      if (grounded && Math.hypot(d.vx, d.vy) < 28 && Math.abs(d.omega) < 0.35) {
        d.vx *= 0.86;
        d.vy *= 0.86;
        d.omega *= 0.82;
      }
    }

    // 5. Colisiones de bolas de nieve con trazos dibujados (baja fricción para rodar suave)
    for (const sb of world.snowballs) {
      for (let i = 0; i < world.drawn.length; i++) {
        resolveCircleVsDrawn(sb, sb.radius, world.drawn[i], drawnPts[i], 0.18, 0.03);
      }
    }

    // 6. Colisiones entre trazos dibujados
    for (let i = 0; i < world.drawn.length; i++) {
      for (let j = i + 1; j < world.drawn.length; j++) {
        resolveDrawnVsDrawn(world.drawn[i], drawnPts[i], world.drawn[j], drawnPts[j]);
      }
    }

    // 7. Colisiones entre bolas de nieve
    for (let i = 0; i < world.snowballs.length; i++) {
      for (let j = i + 1; j < world.snowballs.length; j++) {
        const a = world.snowballs[i];
        const b = world.snowballs[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          resolveContact(
            a,
            b,
            a.x + nx * a.radius,
            a.y + ny * a.radius,
            nx,
            ny,
            minDist - dist,
            0.2,
            0.25
          );
        }
      }
    }

    // 8. Enlaces magnéticos de nieve entre bolas ya unidas
    for (const bond of world.bonds) {
      const a = world.snowballs[bond.a];
      const b = world.snowballs[bond.b];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1e-4) {
        const diff = (dist - bond.restLength) / dist;
        const totalInv = a.invMass + b.invMass;
        const stiffness = 0.45;
        const corrX = dx * diff * stiffness;
        const corrY = dy * diff * stiffness;
        a.x += corrX * (a.invMass / totalInv);
        a.y += corrY * (a.invMass / totalInv);
        b.x -= corrX * (b.invMass / totalInv);
        b.y -= corrY * (b.invMass / totalInv);

        // Igualar velocidades suavemente para que rueden juntas
        const rvx = (b.vx - a.vx) * 0.14;
        const rvy = (b.vy - a.vy) * 0.14;
        a.vx += rvx * (a.invMass / totalInv);
        a.vy += rvy * (a.invMass / totalInv);
        b.vx -= rvx * (b.invMass / totalInv);
        b.vy -= rvy * (b.invMass / totalInv);
      }
    }
  }
}
