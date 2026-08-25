"use client";

import { useEffect, useMemo, useState } from "react";
import { cars, categories, type BodyStyle, type Car } from "@/lib/carData";

type WheelStyle = "multi" | "y" | "turbine";

const PAINTS: { name: string; hex: string }[] = [
  { name: "Alpine White", hex: "#f2f1ec" },
  { name: "Jet Black", hex: "#0c0c0e" },
  { name: "Nardo Grey", hex: "#6e7075" },
  { name: "Racing Red", hex: "#c8102e" },
  { name: "British Racing Green", hex: "#0b3d2e" },
  { name: "Miami Blue", hex: "#00a5e3" },
  { name: "Sunset Orange", hex: "#e8590c" },
  { name: "Deep Purple", hex: "#4b2e83" },
];

const CALIPERS: { name: string; hex: string }[] = [
  { name: "Red", hex: "#d21e1e" },
  { name: "Yellow", hex: "#f2c200" },
  { name: "Blue", hex: "#1656a8" },
  { name: "Black", hex: "#111214" },
];

const WHEEL_STYLES: { id: WheelStyle; name: string }[] = [
  { id: "multi", name: "Multi-Spoke" },
  { id: "y", name: "Y-Spoke" },
  { id: "turbine", name: "Turbine" },
];

interface BodyConfig {
  path: string;
  windowPoints: string;
  /** short vertical seam splitting the greenhouse into front/rear side windows (B-pillar) */
  doorSeam?: [number, number, number, number];
  sillY: number;
  wheelCy: number;
  wheelR: number;
  frontWheelCx: number;
  rearWheelCx: number;
  spoiler: { x: number; y: number };
  mirror: { x: number; y: number };
  headlight: { x: number; y: number; w: number; h: number; angle: number };
  taillight: { x: number; y: number; w: number; h: number; angle: number };
  roofRail?: string;
}

/**
 * A real car's profile is mostly a smooth curve (hood -> windshield -> roof ->
 * rear glass/tail) but meets a genuinely flat, near-vertical bumper face at each
 * end — not another smooth curve. So this takes `points` as
 * [frontBottom, frontBumperTop, ...smooth hood/roof/tail points..., rearBumperTop,
 * rearBottom]: the two end segments are drawn as straight lines, and only the
 * profile in between is a Catmull-Rom spline (converted to cubic beziers) that
 * passes exactly through each coordinate — unlike a midpoint-control-point
 * scheme, so real proportions (hood length, roof peak, trunk break) come through
 * instead of rounding into a generic blob. Closed with a straight sill line back
 * to the start, since both endpoints already sit at ground height.
 */
function smoothBodyPath(points: ReadonlyArray<readonly [number, number]>): string {
  const curve = points.slice(1, points.length - 1);
  const n = curve.length;
  let d = `M${points[0][0]} ${points[0][1]} L${curve[0][0]} ${curve[0][1]} `;
  for (let i = 0; i < n - 1; i++) {
    const p0 = curve[Math.max(i - 1, 0)];
    const p1 = curve[i];
    const p2 = curve[i + 1];
    const p3 = curve[Math.min(i + 2, n - 1)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]} `;
  }
  const last = points[points.length - 1];
  return d + `L${last[0]} ${last[1]} Z`;
}

// Proportions below are traced from real side-profile reference photos (a BMW M3
// Competition xDrive, a Porsche 911, and an Audi RS 6 Avant) so the coupe, sedan
// and wagon silhouettes track actual hood length, roofline rake, and tail
// treatment. Each body style gets its own front-end curve rather than a shared
// generic one — a 911's nose is a continuous curve with no flat hood plateau,
// while the M3/RS6 genuinely do have a flat hood run — matching that difference
// matters more than reusing points.
const BODY_CONFIG: Record<BodyStyle, BodyConfig> = {
  // Continuous low curve from nose straight to the A-pillar (no flat hood plateau
  // — a real 911's hood/fender line just keeps rising), flat roof, then a
  // continuously *accelerating* taper with no trunk break — Porsche 911-style.
  coupe: {
    path: smoothBodyPath([
      [55, 236], [57, 208], [80, 198], [130, 182], [175, 158], [205, 128], [228, 108],
      [270, 100], [330, 98], [390, 103], [450, 117], [510, 137], [570, 159],
      [625, 181], [670, 199], [705, 212], [728, 223],
      [735, 229], [740, 236],
    ]),
    windowPoints: "196,172 228,116 330,102 430,120 495,147 452,157",
    doorSeam: [325, 101, 329, 157],
    sillY: 236,
    wheelCy: 246,
    wheelR: 54,
    frontWheelCx: 198,
    rearWheelCx: 602,
    spoiler: { x: 635, y: 168 },
    mirror: { x: 218, y: 162 },
    headlight: { x: 74, y: 202, w: 22, h: 8, angle: -10 },
    taillight: { x: 715, y: 216, w: 16, h: 9, angle: 14 },
  },
  // Short-ish but genuinely flat hood, then a *short, steep* rear-glass drop into
  // a flat trunk lid (the "three-box" break), before the rear bumper — BMW
  // M3-style; low aggressive front splitter.
  sedan: {
    path: smoothBodyPath([
      [56, 236], [58, 210], [90, 200], [140, 192], [190, 190], [215, 154], [230, 111],
      [270, 98], [350, 96], [385, 104], [405, 117], [418, 134],
      [460, 141], [520, 143], [580, 147],
      [630, 159], [670, 177], [700, 195], [720, 209],
      [730, 221], [735, 227], [740, 236],
    ]),
    windowPoints: "198,170 228,116 350,99 408,117 420,137 390,141",
    doorSeam: [345, 97, 349, 144],
    sillY: 236,
    wheelCy: 246,
    wheelR: 54,
    frontWheelCx: 202,
    rearWheelCx: 578,
    spoiler: { x: 555, y: 151 },
    mirror: { x: 220, y: 158 },
    headlight: { x: 76, y: 204, w: 22, h: 8, angle: -8 },
    taillight: { x: 718, y: 213, w: 16, h: 10, angle: 8 },
  },
  // Like the coupe, but the flat roof plateau runs longer before a continuous
  // taper (no trunk break) — Audi Sportback-style liftback, e.g. the RS5.
  sportback: {
    path: smoothBodyPath([
      [56, 236], [58, 209], [85, 199], [135, 183], [178, 160], [207, 130], [228, 111],
      [270, 97], [360, 95], [410, 101], [460, 113], [510, 131], [560, 151],
      [610, 171], [655, 189], [695, 205], [720, 217],
      [730, 225], [735, 230], [740, 236],
    ]),
    windowPoints: "198,171 228,115 360,97 415,111 470,137 528,163 486,171",
    doorSeam: [355, 96, 359, 149],
    sillY: 236,
    wheelCy: 246,
    wheelR: 54,
    frontWheelCx: 202,
    rearWheelCx: 592,
    spoiler: { x: 625, y: 183 },
    mirror: { x: 222, y: 156 },
    headlight: { x: 76, y: 203, w: 22, h: 8, angle: -8 },
    taillight: { x: 712, y: 220, w: 16, h: 10, angle: 12 },
  },
  // Long, genuinely flat hood into a *very long* flat roof plateau (the
  // characteristic Avant roofline), then a steep near-vertical tailgate drop with
  // an integrated roof-edge lip and a visible roof rail — Audi RS 6 Avant-style.
  wagon: {
    path: smoothBodyPath([
      [56, 236], [58, 210], [88, 200], [150, 192], [205, 189], [223, 152], [233, 104],
      [270, 96], [430, 89], [560, 88], [610, 90],
      [630, 99], [642, 124], [650, 154], [656, 184], [660, 209],
      [672, 225], [738, 235],
    ]),
    windowPoints: "198,171 228,115 360,95 520,87 592,91 620,109 620,147",
    doorSeam: [420, 88, 424, 147],
    roofRail: "M300 89 L590 91",
    sillY: 236,
    wheelCy: 246,
    wheelR: 54,
    frontWheelCx: 202,
    rearWheelCx: 612,
    spoiler: { x: 632, y: 96 },
    mirror: { x: 220, y: 156 },
    headlight: { x: 76, y: 203, w: 22, h: 8, angle: -8 },
    taillight: { x: 692, y: 223, w: 14, h: 12, angle: 3 },
  },
  // Taller nose and greenhouse, a long flat high roof, then a sloped "coupe-SUV"
  // tail with more ground clearance — Audi RS Q8-style.
  suv: {
    path: smoothBodyPath([
      [52, 220], [55, 192], [85, 178], [140, 168], [195, 164], [220, 130], [240, 95],
      [300, 80], [420, 78], [500, 80], [550, 92], [590, 110], [625, 132], [655, 156], [680, 178],
      [705, 202], [738, 218],
    ]),
    windowPoints: "190,158 222,110 300,82 460,79 540,90 588,122 552,132",
    doorSeam: [330, 80, 334, 120],
    sillY: 220,
    wheelCy: 240,
    wheelR: 54,
    frontWheelCx: 195,
    rearWheelCx: 635,
    spoiler: { x: 606, y: 96 },
    mirror: { x: 232, y: 148 },
    headlight: { x: 75, y: 186, w: 24, h: 9, angle: -12 },
    taillight: { x: 698, y: 200, w: 16, h: 11, angle: 10 },
  },
};

function wheelSpokes(style: WheelStyle, cx: number, cy: number, r: number, caliper: string) {
  const hub = r * 0.24;
  const inner = r * 0.58;
  if (style === "turbine") {
    const vents = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const vx = cx + Math.cos(a) * inner * 0.7;
      const vy = cy + Math.sin(a) * inner * 0.7;
      return <circle key={i} cx={vx} cy={vy} r={r * 0.09} fill="#0a0a0a" opacity={0.55} />;
    });
    return (
      <>
        <circle cx={cx} cy={cy} r={inner} fill="#c9ccd1" stroke="#8a8d92" strokeWidth={1.5} />
        {vents}
        <circle cx={cx} cy={cy} r={hub} fill={caliper} opacity={0.9} />
      </>
    );
  }
  const spokeCount = style === "y" ? 5 : 12;
  const width = style === "y" ? r * 0.16 : r * 0.055;
  const spokes = Array.from({ length: spokeCount }, (_, i) => {
    const a = (i / spokeCount) * Math.PI * 2;
    const x2 = cx + Math.cos(a) * inner;
    const y2 = cy + Math.sin(a) * inner;
    return (
      <line
        key={i}
        x1={cx}
        y1={cy}
        x2={x2}
        y2={y2}
        stroke="#d7d9dc"
        strokeWidth={width}
        strokeLinecap="round"
      />
    );
  });
  return (
    <>
      <circle cx={cx} cy={cy} r={inner} fill="#26282c" />
      {spokes}
      <circle cx={cx} cy={cy} r={hub} fill={caliper} opacity={0.9} />
    </>
  );
}

/** Lighten (positive percent) or darken (negative) a hex color, for the body's character line. */
function shade(hex: string, percent: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((n >> 16) & 255) + Math.round(255 * (percent / 100)));
  const g = clamp(((n >> 8) & 255) + Math.round(255 * (percent / 100)));
  const b = clamp((n & 255) + Math.round(255 * (percent / 100)));
  return `rgb(${r}, ${g}, ${b})`;
}

function Wheel({
  cx,
  cy,
  r,
  style,
  caliper,
}: {
  cx: number;
  cy: number;
  r: number;
  style: WheelStyle;
  caliper: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#1a1b1e" stroke="#6b6e75" strokeWidth={3} />
      <circle cx={cx} cy={cy} r={r * 0.82} fill="#26282c" stroke="#45484e" strokeWidth={1.5} />
      {wheelSpokes(style, cx, cy, r * 0.72, caliper)}
      <circle cx={cx} cy={cy} r={r * 0.08} fill="#c7cad0" />
    </g>
  );
}

function CarIllustration({
  bodyStyle,
  paint,
  wheelStyle,
  caliper,
  spoiler,
  lowered,
}: {
  bodyStyle: BodyStyle;
  paint: string;
  wheelStyle: WheelStyle;
  caliper: string;
  spoiler: boolean;
  lowered: boolean;
}) {
  const cfg = BODY_CONFIG[bodyStyle];
  const bodyShift = lowered ? 9 : 0;
  const wheelR = cfg.wheelR * (lowered ? 0.94 : 1);
  const dark = shade(paint, -38);
  const darker = shade(paint, -55);
  const light = shade(paint, 22);

  // A fender-arch "flare" drawn as a downward bulge from the sill directly over
  // each wheel — this is what actually reads as a wheel arch in profile, rather
  // than the tire just poking out from under a flat rocker line.
  function flare(cx: number) {
    const halfW = wheelR * 0.98;
    const dip = cfg.sillY + 7;
    return `M${cx - halfW} ${cfg.sillY} C${cx - halfW * 0.62} ${dip} ${cx + halfW * 0.62} ${dip} ${cx + halfW} ${cfg.sillY} L${cx + halfW} ${cfg.sillY - 5} L${cx - halfW} ${cfg.sillY - 5} Z`;
  }

  return (
    <svg viewBox="0 0 820 300" className="w-full h-auto" role="img" aria-label="Stylized side profile of the selected car">
      <ellipse cx="410" cy="285" rx="330" ry="14" fill="#000" opacity="0.35" />

      <Wheel cx={cfg.frontWheelCx} cy={cfg.wheelCy} r={wheelR} style={wheelStyle} caliper={caliper} />
      <Wheel cx={cfg.rearWheelCx} cy={cfg.wheelCy} r={wheelR} style={wheelStyle} caliper={caliper} />

      <g transform={`translate(0, ${bodyShift})`}>
        <path d={cfg.path} fill={paint} stroke={darker} strokeWidth={2.5} strokeLinejoin="round" />

        {/* fender flares over each wheel */}
        <path d={flare(cfg.frontWheelCx)} fill={paint} stroke={darker} strokeWidth={1.5} />
        <path d={flare(cfg.rearWheelCx)} fill={paint} stroke={darker} strokeWidth={1.5} />

        {/* rocker panel / side skirt between the wheels */}
        <rect
          x={cfg.frontWheelCx + wheelR * 0.55}
          y={cfg.sillY - 6}
          width={Math.max(0, cfg.rearWheelCx - wheelR * 0.55 - (cfg.frontWheelCx + wheelR * 0.55))}
          height={7}
          fill={darker}
          opacity={0.85}
        />

        {/* character line along the beltline for a hint of panel dimension */}
        <path d={cfg.path} fill="none" stroke={light} strokeWidth={1} opacity={0.3} />

        {cfg.roofRail && <path d={cfg.roofRail} stroke={darker} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />}

        <path
          d={cfg.path}
          fill="url(#sheen)"
          opacity="0.3"
          style={{ mixBlendMode: "screen" }}
        />

        <polygon
          points={cfg.windowPoints}
          fill="#8fb4c9"
          opacity="0.55"
          stroke="rgba(0,0,0,0.45)"
          strokeWidth={1.5}
        />
        {cfg.doorSeam && (
          <line
            x1={cfg.doorSeam[0]}
            y1={cfg.doorSeam[1]}
            x2={cfg.doorSeam[2]}
            y2={cfg.doorSeam[3]}
            stroke="rgba(0,0,0,0.35)"
            strokeWidth={1.5}
          />
        )}

        {/* mirror */}
        <path
          d={`M${cfg.mirror.x} ${cfg.mirror.y} q10 -3 14 4 q2 6 -6 8 q-9 1 -10 -6 Z`}
          fill={dark}
          stroke={darker}
          strokeWidth={0.75}
        />

        {/* headlight / taillight accents */}
        <rect
          x={cfg.headlight.x}
          y={cfg.headlight.y}
          width={cfg.headlight.w}
          height={cfg.headlight.h}
          rx={cfg.headlight.h / 2}
          fill="#f5f2df"
          opacity={0.9}
          transform={`rotate(${cfg.headlight.angle} ${cfg.headlight.x} ${cfg.headlight.y})`}
        />
        <rect
          x={cfg.taillight.x}
          y={cfg.taillight.y}
          width={cfg.taillight.w}
          height={cfg.taillight.h}
          rx={cfg.taillight.h / 2}
          fill="#c8102e"
          opacity={0.92}
          transform={`rotate(${cfg.taillight.angle} ${cfg.taillight.x} ${cfg.taillight.y})`}
        />

        {/* front splitter + rear diffuser */}
        <rect x={40} y={cfg.sillY - 3} width={70} height={5} rx={1.5} fill={darker} opacity={0.9} />
        <rect
          x={cfg.rearWheelCx + wheelR * 0.5}
          y={cfg.sillY - 3}
          width={90}
          height={5}
          rx={1.5}
          fill={darker}
          opacity={0.9}
        />

        {spoiler && (
          <g>
            <rect x={cfg.spoiler.x - 4} y={cfg.spoiler.y - 16} width={6} height={30} fill="#111214" />
            <rect x={cfg.spoiler.x + 40} y={cfg.spoiler.y - 16} width={6} height={30} fill="#111214" />
            <rect
              x={cfg.spoiler.x - 16}
              y={cfg.spoiler.y - 26}
              width={80}
              height={12}
              rx={2.5}
              fill="#111214"
              stroke="#000"
              strokeWidth={1}
            />
          </g>
        )}
      </g>

      <defs>
        <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function formatUSD(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

const PHOTO_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

/**
 * Preloads /public/cars/<id>.<ext> off-DOM (see /public/cars/README.md for how
 * to add one) so we know whether a real photo exists for this car without ever
 * flashing a broken-image icon. Does not decide what to show — the parent picks
 * between the photo and the fully-live illustration via `mode`, so customizing
 * never gets disabled just because a photo happens to exist.
 */
function CarPreview({
  car,
  mode,
  paint,
  wheelStyle,
  caliper,
  spoiler,
  lowered,
  onPhotoAvailable,
}: {
  car: Car;
  mode: "photo" | "illustration";
  paint: string;
  wheelStyle: WheelStyle;
  caliper: string;
  spoiler: boolean;
  lowered: boolean;
  onPhotoAvailable: (hasPhoto: boolean) => void;
}) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    setPhotoUrl(null);
    onPhotoAvailable(false);
    let cancelled = false;
    (async () => {
      for (const ext of PHOTO_EXTENSIONS) {
        const url = `/cars/${car.id}.${ext}`;
        const ok = await new Promise<boolean>((resolve) => {
          const img = new window.Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = url;
        });
        if (cancelled) return;
        if (ok) {
          setPhotoUrl(url);
          onPhotoAvailable(true);
          return;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onPhotoAvailable is a stable setState wrapper from the parent
  }, [car.id]);

  return (
    <div className="relative">
      {mode === "photo" && photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- optional user-supplied file, existence checked before render
        <img
          src={photoUrl}
          alt={`${car.year} ${car.make} ${car.model}`}
          className="w-full rounded-xl object-contain"
        />
      ) : (
        <CarIllustration
          bodyStyle={car.bodyStyle}
          paint={paint}
          wheelStyle={wheelStyle}
          caliper={caliper}
          spoiler={spoiler}
          lowered={lowered}
        />
      )}
    </div>
  );
}

export default function CarConfigurator() {
  const [selectedId, setSelectedId] = useState<string>(cars[0].id);
  const [paint, setPaint] = useState<string>(cars[0].stockColor);
  const [wheelStyle, setWheelStyle] = useState<WheelStyle>("multi");
  const [caliper, setCaliper] = useState<string>(CALIPERS[0].hex);
  const [spoiler, setSpoiler] = useState(false);
  const [lowered, setLowered] = useState(false);

  const [hasPhoto, setHasPhoto] = useState(false);
  // null = "no explicit choice yet for this car" -> default to photo once one is
  // found, otherwise the illustration. Once the viewer picks a tab, that choice
  // sticks until they pick a different car.
  const [manualMode, setManualMode] = useState<"photo" | "illustration" | null>(null);
  const mode: "photo" | "illustration" = manualMode ?? (hasPhoto ? "photo" : "illustration");

  const car = useMemo<Car>(() => cars.find((c) => c.id === selectedId) ?? cars[0], [selectedId]);

  function selectCar(c: Car) {
    setSelectedId(c.id);
    setPaint(c.stockColor);
    setWheelStyle("multi");
    setCaliper(CALIPERS[0].hex);
    setSpoiler(false);
    setLowered(false);
    setManualMode(null);
  }

  function resetMods() {
    setPaint(car.stockColor);
    setWheelStyle("multi");
    setCaliper(CALIPERS[0].hex);
    setSpoiler(false);
    setLowered(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr_320px]">
      {/* Car picker */}
      <aside className="space-y-5">
        {categories.map((cat) => (
          <div key={cat}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {cat}
            </h2>
            <div className="space-y-1.5">
              {cars
                .filter((c) => c.category === cat)
                .map((c) => (
                  <button
                    key={c.id}
                    onClick={() => selectCar(c)}
                    className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                      c.id === selectedId
                        ? "border-amber-400/60 bg-amber-400/10 text-amber-100"
                        : "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-3 w-3 shrink-0 rounded-full border border-black/30"
                        style={{ backgroundColor: c.stockColor }}
                      />
                      <div>
                        <div className="text-sm font-medium leading-tight">
                          {c.make} {c.model}
                        </div>
                        <div className="text-xs text-zinc-500">{c.year}</div>
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </aside>

      {/* Preview + customization */}
      <section className="space-y-5">
        <div className="rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 p-4 sm:p-6">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-zinc-50 sm:text-2xl">
                {car.year} {car.make} {car.model}
              </h1>
              <p className="text-sm text-zinc-400">{car.tagline}</p>
            </div>
            <button
              onClick={resetMods}
              className="shrink-0 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-zinc-500 hover:text-white"
            >
              Reset to stock
            </button>
          </div>

          {hasPhoto && (
            <div className="mb-3 inline-flex rounded-lg border border-zinc-700 bg-zinc-950/60 p-0.5 text-sm">
              <button
                onClick={() => setManualMode("photo")}
                className={`rounded-md px-3 py-1.5 transition ${
                  mode === "photo" ? "bg-amber-400/15 text-amber-100" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                📷 Photo
              </button>
              <button
                onClick={() => setManualMode("illustration")}
                className={`rounded-md px-3 py-1.5 transition ${
                  mode === "illustration" ? "bg-amber-400/15 text-amber-100" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                🎨 Customize
              </button>
            </div>
          )}

          <CarPreview
            car={car}
            mode={mode}
            paint={paint}
            wheelStyle={wheelStyle}
            caliper={caliper}
            spoiler={spoiler}
            lowered={lowered}
            onPhotoAvailable={setHasPhoto}
          />
          <p className="mt-1 text-center text-[11px] text-zinc-600">
            {mode === "photo"
              ? "Real photo — switch to Customize to change paint, wheels, calipers, wing or stance."
              : "Stylized illustration for customization — proportions are illustrative, not a scaled reproduction of the manufacturer’s design."}
          </p>
        </div>

        {/* Controls */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-6 space-y-6">
          {mode === "photo" && (
            <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200/90">
              You&apos;re viewing the real photo, so these controls are disabled here — a static
              photo can&apos;t be repainted or reshaped. Switch to the <strong>🎨 Customize</strong> tab
              above to actually change paint, wheels, calipers, wing, or stance.
            </p>
          )}
          <fieldset
            disabled={mode === "photo"}
            className={mode === "photo" ? "space-y-6 opacity-40" : "space-y-6"}
          >
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Paint
              </h3>
              <div className="flex flex-wrap gap-2">
                {PAINTS.map((p) => (
                  <button
                    key={p.hex}
                    title={p.name}
                    onClick={() => setPaint(p.hex)}
                    className={`h-8 w-8 rounded-full border-2 transition disabled:cursor-not-allowed ${
                      paint.toLowerCase() === p.hex.toLowerCase()
                        ? "border-amber-400 scale-110"
                        : "border-zinc-700 hover:border-zinc-500"
                    }`}
                    style={{ backgroundColor: p.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Wheels
              </h3>
              <div className="flex flex-wrap gap-2">
                {WHEEL_STYLES.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => setWheelStyle(w.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition disabled:cursor-not-allowed ${
                      wheelStyle === w.id
                        ? "border-amber-400/60 bg-amber-400/10 text-amber-100"
                        : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                    }`}
                  >
                    {w.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Brake Calipers
              </h3>
              <div className="flex flex-wrap gap-2">
                {CALIPERS.map((c) => (
                  <button
                    key={c.hex}
                    title={c.name}
                    onClick={() => setCaliper(c.hex)}
                    className={`h-7 w-7 rounded-full border-2 transition disabled:cursor-not-allowed ${
                      caliper === c.hex ? "border-amber-400 scale-110" : "border-zinc-700 hover:border-zinc-500"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={spoiler}
                  onChange={(e) => setSpoiler(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                Rear wing
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={lowered}
                  onChange={(e) => setLowered(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                Lowered stance
              </label>
            </div>
          </fieldset>
        </div>
      </section>

      {/* Spec sheet */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Spec Sheet
          </h3>
          <dl className="space-y-2.5 text-sm">
            <SpecRow label="Engine" value={car.engine} />
            <SpecRow label="Drivetrain" value={car.drivetrain} />
            <SpecRow label="Transmission" value={car.transmission} />
            <SpecRow label="Horsepower" value={`${car.horsepower} hp`} />
            <SpecRow label="Torque" value={`${car.torqueLbFt} lb-ft`} />
            <SpecRow label="0–60 mph" value={`${car.zeroToSixty}s`} />
            <SpecRow label="Top speed" value={`${car.topSpeedMph} mph`} />
            <SpecRow label="Base MSRP" value={formatUSD(car.msrp)} />
          </dl>
          {car.notes && (
            <p className="mt-3 border-t border-zinc-800 pt-3 text-xs leading-relaxed text-zinc-500">
              {car.notes}
            </p>
          )}
          <a
            href={car.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-xs text-amber-400/80 hover:text-amber-300 hover:underline"
          >
            Source ↗
          </a>
        </div>

        <p className="text-xs leading-relaxed text-zinc-600">
          Specs are US-market, base-trim figures gathered from manufacturer and press sources as
          of August 2026. Options, model-year changes, and regional differences can move these
          numbers — confirm on the manufacturer&apos;s site before relying on them.
        </p>
      </aside>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="text-right font-medium text-zinc-100">{value}</dd>
    </div>
  );
}
