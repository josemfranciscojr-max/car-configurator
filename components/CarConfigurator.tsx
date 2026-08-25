"use client";

import { useMemo, useState } from "react";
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
  sillY: number;
  wheelCy: number;
  wheelR: number;
  frontWheelCx: number;
  rearWheelCx: number;
  spoiler: { x: number; y: number };
}

const BODY_CONFIG: Record<BodyStyle, BodyConfig> = {
  coupe: {
    path:
      "M60 225 C60 205 75 190 100 185 C130 150 175 120 230 108 C290 98 340 96 380 98 " +
      "C430 100 470 112 500 130 C560 150 620 165 670 185 C705 195 730 205 745 222 " +
      "L745 232 C745 236 740 238 730 238 L65 238 C60 238 58 232 60 225 Z",
    windowPoints: "192,178 246,124 330,112 428,116 498,146 462,178",
    sillY: 230,
    wheelCy: 246,
    wheelR: 50,
    frontWheelCx: 195,
    rearWheelCx: 615,
    spoiler: { x: 640, y: 170 },
  },
  sedan: {
    path:
      "M60 225 C60 205 75 190 105 185 C140 150 185 122 240 110 C275 100 300 98 320 100 " +
      "C360 98 420 98 460 102 C480 104 495 108 505 118 C515 130 520 140 522 155 " +
      "C560 158 620 160 670 168 C705 175 730 190 742 210 L745 225 " +
      "C745 234 740 238 730 238 L65 238 C60 238 58 232 60 225 Z",
    windowPoints: "196,178 250,120 310,108 452,108 500,120 505,150 476,178",
    sillY: 230,
    wheelCy: 246,
    wheelR: 50,
    frontWheelCx: 200,
    rearWheelCx: 605,
    spoiler: { x: 560, y: 152 },
  },
  sportback: {
    path:
      "M60 225 C60 205 75 190 105 185 C140 152 185 122 240 110 C290 100 340 98 390 100 " +
      "C440 102 480 108 515 120 C560 135 610 150 655 168 C690 180 715 192 735 210 " +
      "L742 225 C742 234 738 238 728 238 L65 238 C60 238 58 232 60 225 Z",
    windowPoints: "196,178 250,120 320,108 420,108 496,128 552,166 500,178",
    sillY: 230,
    wheelCy: 246,
    wheelR: 50,
    frontWheelCx: 200,
    rearWheelCx: 610,
    spoiler: { x: 630, y: 165 },
  },
  wagon: {
    path:
      "M60 225 C60 205 75 190 105 185 C140 150 185 122 240 110 C275 100 300 98 330 98 " +
      "C420 96 520 96 610 98 C630 99 645 102 655 110 C665 128 668 158 668 188 " +
      "C668 205 662 218 648 225 C690 226 720 228 738 231 L742 225 " +
      "C742 234 738 238 728 238 L65 238 C60 238 58 232 60 225 Z",
    windowPoints: "196,178 250,120 310,108 600,102 636,114 636,178",
    sillY: 230,
    wheelCy: 246,
    wheelR: 50,
    frontWheelCx: 200,
    rearWheelCx: 620,
    spoiler: { x: 645, y: 106 },
  },
  suv: {
    path:
      "M55 222 C55 200 72 182 100 175 C135 140 180 105 240 90 C280 80 320 78 360 78 " +
      "C440 76 520 76 590 80 C620 82 645 90 665 105 C690 122 710 140 725 165 " +
      "C738 182 745 198 745 212 L745 222 C745 231 740 235 730 235 " +
      "L60 235 C55 235 52 229 55 222 Z",
    windowPoints: "188,168 250,112 320,92 560,90 636,112 668,150 630,168",
    sillY: 226,
    wheelCy: 242,
    wheelR: 54,
    frontWheelCx: 195,
    rearWheelCx: 620,
    spoiler: { x: 610, y: 82 },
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

  return (
    <svg viewBox="0 0 820 300" className="w-full h-auto" role="img" aria-label="Stylized side profile of the selected car">
      <ellipse cx="410" cy="285" rx="330" ry="14" fill="#000" opacity="0.35" />

      <Wheel cx={cfg.frontWheelCx} cy={cfg.wheelCy} r={wheelR} style={wheelStyle} caliper={caliper} />
      <Wheel cx={cfg.rearWheelCx} cy={cfg.wheelCy} r={wheelR} style={wheelStyle} caliper={caliper} />

      <g transform={`translate(0, ${bodyShift})`}>
        <path d={cfg.path} fill={paint} stroke="rgba(0,0,0,0.45)" strokeWidth={2.5} />
        <path
          d={cfg.path}
          fill="url(#sheen)"
          opacity="0.35"
          style={{ mixBlendMode: "screen" }}
        />
        <polygon
          points={cfg.windowPoints}
          fill="#8fb4c9"
          opacity="0.55"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth={1.5}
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

export default function CarConfigurator() {
  const [selectedId, setSelectedId] = useState<string>(cars[0].id);
  const [paint, setPaint] = useState<string>(cars[0].stockColor);
  const [wheelStyle, setWheelStyle] = useState<WheelStyle>("multi");
  const [caliper, setCaliper] = useState<string>(CALIPERS[0].hex);
  const [spoiler, setSpoiler] = useState(false);
  const [lowered, setLowered] = useState(false);

  const car = useMemo<Car>(() => cars.find((c) => c.id === selectedId) ?? cars[0], [selectedId]);

  function selectCar(c: Car) {
    setSelectedId(c.id);
    setPaint(c.stockColor);
    setWheelStyle("multi");
    setCaliper(CALIPERS[0].hex);
    setSpoiler(false);
    setLowered(false);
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

          <CarIllustration
            bodyStyle={car.bodyStyle}
            paint={paint}
            wheelStyle={wheelStyle}
            caliper={caliper}
            spoiler={spoiler}
            lowered={lowered}
          />
          <p className="mt-1 text-center text-[11px] text-zinc-600">
            Stylized illustration for customization — proportions are illustrative, not a scaled
            reproduction of the manufacturer&apos;s design.
          </p>
        </div>

        {/* Controls */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-6 space-y-6">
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
                  className={`h-8 w-8 rounded-full border-2 transition ${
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
                  className={`rounded-lg border px-3 py-1.5 text-sm transition ${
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
                  className={`h-7 w-7 rounded-full border-2 transition ${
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
