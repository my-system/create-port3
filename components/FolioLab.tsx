'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  buildPavilionEdges,
  computeDistributionStats,
  generateGaussianPoints,
  projectIsometricPoint,
} from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

export function FolioLab() {
  // Instrument A: Isometric Wireframe Pavilion state
  const [rotationDeg, setRotationDeg] = useState<number>(36);
  const [elevationDeg, setElevationDeg] = useState<number>(24);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; rot: number; elev: number } | null>(null);

  // Instrument B: Gaussian Statistical Distribution Plotter state
  const [mean, setMean] = useState<number>(0.4);
  const [stdDev, setStdDev] = useState<number>(1.0);

  const pavilionEdges = useMemo(() => buildPavilionEdges(), []);
  const distStats = useMemo(() => computeDistributionStats(mean, stdDev), [mean, stdDev]);
  const curvePoints = useMemo(() => generateGaussianPoints(mean, stdDev, -5, 5, 140), [mean, stdDev]);

  // Draw Isometric Wireframe Pavilion cleanly on-demand whenever yaw/pitch changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 520;
    const height = 270;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Subtle archival drafting grid background
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.06)';
    ctx.lineWidth = 1;
    for (let gx = 20; gx < width; gx += 26) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 20; gy < height; gy += 26) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    const centerX = width / 2;
    const centerY = height / 2 + 12;
    const scale = 86;

    // Sort edges back-to-front by average depth for authentic orthographic layering
    const projected = pavilionEdges
      .map((edge) => {
        const a = projectIsometricPoint(edge.from, rotationDeg, elevationDeg, scale, centerX, centerY);
        const b = projectIsometricPoint(edge.to, rotationDeg, elevationDeg, scale, centerX, centerY);
        return {
          a,
          b,
          depth: (a.depth + b.depth) / 2,
          accent: Boolean(edge.accent),
          dashed: Boolean(edge.dashed),
        };
      })
      .sort((e1, e2) => e1.depth - e2.depth);

    for (const seg of projected) {
      ctx.beginPath();
      if (seg.dashed) {
        ctx.setLineDash([4, 4]);
      } else {
        ctx.setLineDash([]);
      }

      if (seg.accent) {
        ctx.strokeStyle = seg.dashed ? 'rgba(217, 93, 36, 0.75)' : '#D95D24';
        ctx.lineWidth = seg.dashed ? 1.1 : 1.55;
      } else if (seg.dashed) {
        ctx.strokeStyle = 'rgba(90, 86, 78, 0.34)';
        ctx.lineWidth = 0.85;
      } else {
        ctx.strokeStyle = '#1A1917';
        ctx.lineWidth = 1.15;
      }

      ctx.moveTo(seg.a.x, seg.a.y);
      ctx.lineTo(seg.b.x, seg.b.y);
      ctx.stroke();
    }

    // Precision architectural compass mark in lower-left of canvas
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(26, 25, 23, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(34, height - 28, 12, 0, Math.PI * 2);
    ctx.stroke();
    const rad = (rotationDeg * Math.PI) / 180;
    ctx.strokeStyle = '#D95D24';
    ctx.beginPath();
    ctx.moveTo(34, height - 28);
    ctx.lineTo(34 + Math.sin(rad) * 10, height - 28 - Math.cos(rad) * 10);
    ctx.stroke();

    ctx.restore();
  }, [pavilionEdges, rotationDeg, elevationDeg]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      rot: rotationDeg,
      elev: elevationDeg,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    const nextRot = ((dragOriginRef.current.rot + dx * 0.55) % 360 + 360) % 360;
    const nextElev = Math.max(5, Math.min(65, dragOriginRef.current.elev + dy * 0.35));
    setRotationDeg(Math.round(nextRot));
    setElevationDeg(Math.round(nextElev));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  // Build SVG path strings for the Gaussian curve and 95% Confidence Interval area
  const svgW = 500;
  const svgH = 240;
  const padL = 36;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const xMin = -5;
  const xMax = 5;
  const yMax = 1.05;

  const mapX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const mapY = (y: number) => padT + plotH - (Math.min(y, yMax) / yMax) * plotH;

  const curvePath = curvePoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(2)} ${mapY(pt.y).toFixed(2)}`)
    .join(' ');

  const ciPoints = curvePoints.filter(
    (pt) => pt.x >= Math.max(xMin, distStats.ci95Low) && pt.x <= Math.min(xMax, distStats.ci95High)
  );
  const ciAreaPath =
    ciPoints.length > 1
      ? [
          `M ${mapX(ciPoints[0].x).toFixed(2)} ${mapY(0).toFixed(2)}`,
          ...ciPoints.map((pt) => `L ${mapX(pt.x).toFixed(2)} ${mapY(pt.y).toFixed(2)}`),
          `L ${mapX(ciPoints[ciPoints.length - 1].x).toFixed(2)} ${mapY(0).toFixed(2)}`,
          'Z',
        ].join(' ')
      : '';

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-[#1A1917]/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5A564E]">
            INTERACTIVE DRAFTING INSTRUMENTS · CREATIVE CODE &amp; B.STAT
          </p>
          <h1 className="mt-1 font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#1A1917]">
            Monograph Laboratory
          </h1>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-[#5A564E]">
          Two live archival ink instruments pairing orthographic spatial
          geometry with real-time Gaussian statistical inference.
        </p>
      </div>

      {/* 2 Side-by-Side Interactive Instruments */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* INSTRUMENT A: Interactive Isometric Wireframe Pavilion */}
        <section
          aria-labelledby="instrument-a-heading"
          className="flex flex-col justify-between bg-[#FAF8F2] border border-[#1A1917]/20 p-5 monograph-paper-shadow"
        >
          <div>
            <div className="flex items-start justify-between gap-3 border-b border-[#1A1917]/15 pb-3">
              <div>
                <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#D95D24]">
                  INSTRUMENT A · ORTHOGRAPHIC PROJECTION
                </div>
                <h2
                  id="instrument-a-heading"
                  className="mt-1 font-sans text-lg font-semibold tracking-[-0.02em] text-[#1A1917]"
                >
                  Isometric Wireframe Pavilion
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setRotationDeg(36);
                  setElevationDeg(24);
                }}
                aria-label="Reset pavilion projection"
                className="inline-flex items-center gap-1.5 border border-[#1A1917]/25 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#5A564E] transition-colors hover:border-[#D95D24] hover:text-[#1A1917] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            {/* Interactive Drafting Canvas */}
            <div className="relative mt-4 border border-[#1A1917]/15 bg-[#F2EEE3]">
              <canvas
                ref={canvasRef}
                data-testid="pavilion-canvas"
                data-rotation={rotationDeg}
                data-elevation={elevationDeg}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`block h-[230px] sm:h-[250px] w-full touch-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              />
              <span className="pointer-events-none absolute top-2.5 right-3 font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#5A564E]">
                DRAG CANVAS OR SLIDE CONTROLS
              </span>
            </div>
          </div>

          {/* Sliders & Precision Telemetry */}
          <div className="mt-4 space-y-3.5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
                  <span>Rotation (Yaw)</span>
                  <span className="tabular-nums text-[#1A1917] font-semibold">
                    {rotationDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={rotationDeg}
                  onChange={(e) => setRotationDeg(Number(e.target.value))}
                  aria-label="Pavilion rotation angle"
                  className="monograph-slider mt-2 w-full"
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
                  <span>Elevation (Pitch)</span>
                  <span className="tabular-nums text-[#1A1917] font-semibold">
                    {elevationDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={65}
                  step={1}
                  value={elevationDeg}
                  onChange={(e) => setElevationDeg(Number(e.target.value))}
                  aria-label="Pavilion elevation angle"
                  className="monograph-slider mt-2 w-full"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#1A1917]/15 pt-3 font-mono text-[10px] tabular-nums">
              <div>
                <div className="text-[#5A564E] uppercase">Vectors</div>
                <div className="mt-0.5 font-semibold text-[#1A1917]">
                  {pavilionEdges.length} Edges
                </div>
              </div>
              <div>
                <div className="text-[#5A564E] uppercase">Projection</div>
                <div className="mt-0.5 font-semibold text-[#1A1917]">Orthographic</div>
              </div>
              <div>
                <div className="text-[#5A564E] uppercase">Render Rate</div>
                <div className="mt-0.5 font-semibold text-[#D95D24]">60 FPS Ready</div>
              </div>
            </div>
          </div>
        </section>

        {/* INSTRUMENT B: Live Statistical Distribution Plotter */}
        <section
          aria-labelledby="instrument-b-heading"
          className="flex flex-col justify-between bg-[#FAF8F2] border border-[#1A1917]/20 p-5 monograph-paper-shadow"
        >
          <div>
            <div className="flex items-start justify-between gap-3 border-b border-[#1A1917]/15 pb-3">
              <div>
                <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#D95D24]">
                  INSTRUMENT B · APPLIED STATISTICS (B.STAT)
                </div>
                <h2
                  id="instrument-b-heading"
                  className="mt-1 font-sans text-lg font-semibold tracking-[-0.02em] text-[#1A1917]"
                >
                  Gaussian Distribution Plotter
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setMean(0);
                  setStdDev(1.0);
                }}
                aria-label="Reset to standard normal distribution"
                className="inline-flex items-center gap-1.5 border border-[#1A1917]/25 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#5A564E] transition-colors hover:border-[#D95D24] hover:text-[#1A1917] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>N(0, 1)</span>
              </button>
            </div>

            {/* Interactive SVG Gaussian Curve */}
            <div className="mt-4 border border-[#1A1917]/15 bg-[#F2EEE3] p-2">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="h-[214px] sm:h-[234px] w-full"
                role="img"
                aria-label={`Normal distribution curve with mean ${mean.toFixed(1)} and standard deviation ${stdDev.toFixed(2)}`}
              >
                {/* Horizontal guide hairlines */}
                {[0.25, 0.5, 0.75, 1.0].map((val) => (
                  <g key={val}>
                    <line
                      x1={padL}
                      y1={mapY(val)}
                      x2={svgW - padR}
                      y2={mapY(val)}
                      stroke="#1A1917"
                      strokeOpacity="0.1"
                      strokeWidth="0.75"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padL - 6}
                      y={mapY(val) + 3}
                      textAnchor="end"
                      className="fill-[#5A564E] font-mono text-[8.5px]"
                    >
                      {val.toFixed(2)}
                    </text>
                  </g>
                ))}

                {/* Zero reference axis */}
                <line
                  x1={mapX(0)}
                  y1={padT}
                  x2={mapX(0)}
                  y2={mapY(0)}
                  stroke="#1A1917"
                  strokeOpacity="0.22"
                  strokeWidth="0.9"
                />

                {/* 95% Confidence Region Fill */}
                {ciAreaPath && <path d={ciAreaPath} fill="#D95D24" fillOpacity="0.16" />}

                {/* Mean vertical dashed line */}
                <line
                  x1={mapX(mean)}
                  y1={padT}
                  x2={mapX(mean)}
                  y2={mapY(0)}
                  stroke="#D95D24"
                  strokeWidth="1.15"
                  strokeDasharray="4 3"
                />

                {/* Gaussian PDF curve */}
                <path
                  d={curvePath}
                  fill="none"
                  stroke="#1A1917"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />

                {/* Peak point indicator */}
                <circle
                  cx={mapX(mean)}
                  cy={mapY(distStats.peakDensity)}
                  r="3.6"
                  fill="#D95D24"
                  stroke="#1A1917"
                  strokeWidth="1"
                />

                {/* X-axis baseline & integer ticks */}
                <line
                  x1={padL}
                  y1={mapY(0)}
                  x2={svgW - padR}
                  y2={mapY(0)}
                  stroke="#1A1917"
                  strokeWidth="1.1"
                />
                {[-4, -2, 0, 2, 4].map((tick) => (
                  <g key={tick}>
                    <line
                      x1={mapX(tick)}
                      y1={mapY(0)}
                      x2={mapX(tick)}
                      y2={mapY(0) + 5}
                      stroke="#1A1917"
                      strokeWidth="0.9"
                    />
                    <text
                      x={mapX(tick)}
                      y={mapY(0) + 17}
                      textAnchor="middle"
                      className="fill-[#5A564E] font-mono text-[9px]"
                    >
                      {tick}
                    </text>
                  </g>
                ))}

                {/* Legend tag */}
                <text
                  x={svgW - padR}
                  y={padT + 10}
                  textAnchor="end"
                  className="fill-[#D95D24] font-mono text-[8.5px]"
                >
                  SHADED: 95% CI (μ ± 1.96σ)
                </text>
              </svg>
            </div>
          </div>

          {/* Interactive μ & σ Sliders + Real-time Telemetry */}
          <div className="mt-4 space-y-3.5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
                  <span>Mean (μ)</span>
                  <span className="tabular-nums text-[#1A1917] font-semibold">
                    {mean >= 0 ? `+${mean.toFixed(2)}` : mean.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.1}
                  value={mean}
                  onChange={(e) => setMean(Number(e.target.value))}
                  aria-label="Gaussian mean mu"
                  className="monograph-slider mt-2 w-full"
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
                  <span>Std Dev (σ)</span>
                  <span className="tabular-nums text-[#1A1917] font-semibold">
                    {stdDev.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.05}
                  value={stdDev}
                  onChange={(e) => setStdDev(Number(e.target.value))}
                  aria-label="Gaussian standard deviation sigma"
                  className="monograph-slider mt-2 w-full"
                />
              </label>
            </div>

            <div
              data-testid="gaussian-telemetry"
              className="grid grid-cols-3 gap-2 border-t border-[#1A1917]/15 pt-3 font-mono text-[10px] tabular-nums"
            >
              <div>
                <div className="text-[#5A564E] uppercase">95% Conf. Int.</div>
                <div className="mt-0.5 font-semibold text-[#1A1917]">
                  [{distStats.ci95Low.toFixed(2)}, {distStats.ci95High.toFixed(2)}]
                </div>
              </div>
              <div>
                <div className="text-[#5A564E] uppercase">Variance (σ²)</div>
                <div className="mt-0.5 font-semibold text-[#1A1917]">
                  {distStats.variance.toFixed(3)}
                </div>
              </div>
              <div>
                <div className="text-[#5A564E] uppercase">Two-Tailed p</div>
                <div className="mt-0.5 font-semibold text-[#D95D24]">
                  {distStats.pTailBeyondZero < 0.001
                    ? '< 0.001'
                    : distStats.pTailBeyondZero.toFixed(4)}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
