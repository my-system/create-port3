'use client';

import React from 'react';

interface PlateVisualProps {
  plateId: string;
}

/**
 * 100% razor-sharp HTML/CSS + SVG UI & architectural schematic previews for
 * the 4 Selected Exhibition Plates (zero blurry/warped raster artifacts).
 */
export function PlateVisual({ plateId }: PlateVisualProps) {
  return (
    <div className="relative w-full aspect-[16/10] overflow-hidden border border-[#1C1B19]/[0.15] bg-[#FFFFFF]">
      {plateId === 'monolith-65' && <Monolith65Preview />}
      {plateId === 'monolith-bi' && <MonolithBiPreview />}
      {plateId === 'kalawa-metallurgy' && <KalawaMetallurgyPreview />}
      {plateId === 'waroeng-kopi-anime' && <WaroengStoryPreview />}
    </div>
  );
}

function Monolith65Preview() {
  const layers = [
    { y: 18, label: '01 PBT KEYCAPS', fill: '#FAF8F3', stroke: '#1C1B19' },
    { y: 36, label: '02 CNC TOP CASE', fill: '#F2EFE7', stroke: '#1C1B19' },
    { y: 54, label: '03 BRASS PLATE', fill: '#EFE6D2', stroke: '#9A7B4F' },
    { y: 72, label: '04 SWITCH MATRIX', fill: '#FFFFFF', stroke: '#1C1B19' },
    { y: 90, label: '05 HOT-SWAP PCB', fill: '#F7F4EC', stroke: '#1C1B19' },
    { y: 108, label: '06 PORON FOAM', fill: '#EAE6DC', stroke: '#5C5852' },
    { y: 126, label: '07 BRASS WEIGHT', fill: '#E8DBC2', stroke: '#9A7B4F' },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#FFFFFF] p-4 sm:p-5 text-[#1C1B19]">
      {/* Mini Light-Mode Configurator Chrome */}
      <div className="flex items-center justify-between border-b border-[#1C1B19]/12 pb-2 font-mono text-[9px] tracking-[0.12em] uppercase">
        <span className="font-semibold">MONOLITH // 65 CONFIGURATOR</span>
        <span className="text-[#9A7B4F] tabular-nums">7 LAYERS · 65% ISO/ANSI</span>
      </div>

      {/* Crisp 7-Layer Exploded Mechanical Keyboard SVG Schematic */}
      <div className="flex flex-1 items-center justify-between gap-3 py-2 min-h-0">
        <svg
          viewBox="0 0 340 162"
          className="h-full w-full"
          role="img"
          aria-label="Monolith 65 7-layer exploded mechanical keyboard schematic"
        >
          {/* Central alignment axis */}
          <line
            x1="126"
            y1="8"
            x2="126"
            y2="154"
            stroke="#9A7B4F"
            strokeOpacity="0.45"
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />

          {layers.map((layer) => (
            <g key={layer.label}>
              <polygon
                points={`126,${layer.y} 214,${layer.y + 12} 126,${layer.y + 24} 38,${layer.y + 12}`}
                fill={layer.fill}
                stroke={layer.stroke}
                strokeWidth="0.9"
              />
              {/* Callout hairline & crisp label */}
              <line
                x1="214"
                y1={layer.y + 12}
                x2="236"
                y2={layer.y + 12}
                stroke={layer.stroke}
                strokeOpacity="0.5"
                strokeWidth="0.65"
              />
              <text
                x="241"
                y={layer.y + 14.5}
                className="font-mono text-[7px] tracking-[0.06em]"
                fill={layer.stroke === '#9A7B4F' ? '#9A7B4F' : '#1C1B19'}
              >
                {layer.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom Live BOM & Acoustic Strip */}
      <div className="flex items-center justify-between border-t border-[#1C1B19]/12 pt-2 font-mono text-[9px] tabular-nums">
        <span className="text-[#5C5852]">ACOUSTIC: THOCKY LINEAR · 45g</span>
        <span className="font-semibold text-[#1C1B19]">BOM $348.00</span>
      </div>
    </div>
  );
}

function MonolithBiPreview() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#FDFCF9] p-4 sm:p-5 text-[#1C1B19]">
      {/* Swiss Light-Mode BI Top Bar */}
      <div className="flex items-center justify-between border-b border-[#1C1B19]/12 pb-2 font-mono text-[9px] tracking-[0.1em] uppercase">
        <span className="font-semibold">MONOLITH // BI · ATTRIBUTION</span>
        <span className="text-[#9A7B4F] tabular-nums">Q1–Q4 · 6 ENDPOINTS</span>
      </div>

      {/* Tabular KPI Strip */}
      <div className="grid grid-cols-3 gap-2 border-b border-[#1C1B19]/10 py-2 font-mono tabular-nums">
        <div>
          <div className="text-[7.5px] text-[#5C5852] uppercase">Net Revenue</div>
          <div className="text-[12px] font-semibold text-[#1C1B19]">$1.42M</div>
        </div>
        <div>
          <div className="text-[7.5px] text-[#5C5852] uppercase">CM3 Margin</div>
          <div className="text-[12px] font-semibold text-[#9A7B4F]">38.4%</div>
        </div>
        <div>
          <div className="text-[7.5px] text-[#5C5852] uppercase">Blended ROAS</div>
          <div className="text-[12px] font-semibold text-[#1C1B19]">3.92×</div>
        </div>
      </div>

      {/* Crisp Dual SVG: Attribution Curve + CM1–CM3 Waterfall */}
      <div className="grid flex-1 grid-cols-12 gap-3 pt-2 min-h-0 items-center">
        <div className="col-span-7 h-full">
          <svg
            viewBox="0 0 210 102"
            className="h-full w-full"
            role="img"
            aria-label="Revenue trend and attribution curve"
          >
            {[24, 50, 76].map((y) => (
              <line
                key={y}
                x1="8"
                y1={y}
                x2="202"
                y2={y}
                stroke="#1C1B19"
                strokeOpacity="0.1"
                strokeWidth="0.6"
                strokeDasharray="2 2"
              />
            ))}
            <path
              d="M8,84 L38,74 L68,66 L98,54 L128,46 L158,32 L198,18 L198,90 L8,90 Z"
              fill="#9A7B4F"
              fillOpacity="0.14"
            />
            <polyline
              points="8,84 38,74 68,66 98,54 128,46 158,32 198,18"
              fill="none"
              stroke="#1C1B19"
              strokeWidth="1.5"
            />
            <polyline
              points="8,86 38,80 68,76 98,68 128,62 158,52 198,42"
              fill="none"
              stroke="#9A7B4F"
              strokeWidth="1.15"
              strokeDasharray="3 2"
            />
            <text x="8" y="99" className="font-mono text-[6.5px]" fill="#5C5852">
              FORECAST HORIZON · WHAT-IF +15%
            </text>
          </svg>
        </div>

        {/* CM1–CM3 Contribution Margin Waterfall */}
        <div className="col-span-5 h-full border-l border-[#1C1B19]/10 pl-2">
          <svg
            viewBox="0 0 130 102"
            className="h-full w-full"
            role="img"
            aria-label="CM1 to CM3 contribution margin waterfall chart"
          >
            <line x1="6" y1="84" x2="124" y2="84" stroke="#1C1B19" strokeWidth="0.7" />
            <rect x="12" y="16" width="18" height="68" fill="#1C1B19" />
            <rect x="38" y="16" width="16" height="22" fill="#D4CFC4" />
            <rect x="62" y="38" width="18" height="46" fill="#5C5852" />
            <rect x="88" y="38" width="14" height="14" fill="#D4CFC4" />
            <rect x="108" y="52" width="16" height="32" fill="#9A7B4F" />
            <text x="12" y="96" className="font-mono text-[6.5px]" fill="#5C5852">
              REV
            </text>
            <text x="61" y="96" className="font-mono text-[6.5px]" fill="#5C5852">
              CM2
            </text>
            <text x="106" y="96" className="font-mono text-[6.5px]" fill="#9A7B4F">
              CM3
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

function KalawaMetallurgyPreview() {
  const stages = [
    { x: 14, code: '01', name: 'LATERITE ORE', sub: '1.8% Ni' },
    { x: 96, code: '02', name: 'HPAL / RKEF', sub: '250°C Leach' },
    { x: 178, code: '03', name: 'MHP / MATTE', sub: '39.2% Ni' },
    { x: 260, code: '04', name: 'EV CATHODE', sub: 'NMC 811' },
  ];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#1C1B19] p-4 sm:p-5 text-[#F5F2EA]">
      {/* High-Contrast Industrial Header */}
      <div className="flex items-center justify-between border-b border-[#F5F2EA]/15 pb-2 font-mono text-[9px] tracking-[0.12em] uppercase">
        <span className="font-semibold text-[#F5F2EA]">KALAWA METALLURGY · SULAWESI</span>
        <span className="text-[#C7A773] tabular-nums">ESG 11.4 tCO2e/t Ni</span>
      </div>

      {/* Crisp HPAL / RKEF Process Value-Chain Schematic */}
      <div className="flex flex-1 items-center py-2 min-h-0">
        <svg
          viewBox="0 0 340 120"
          className="h-full w-full"
          role="img"
          aria-label="HPAL and RKEF nickel downstreaming value chain schematic"
        >
          {/* Connection flow rails */}
          <line
            x1="48"
            y1="56"
            x2="300"
            y2="56"
            stroke="#9A7B4F"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />

          {stages.map((st, idx) => (
            <g key={st.code}>
              <rect
                x={st.x}
                y="24"
                width="68"
                height="64"
                fill={idx === 1 ? '#2A2723' : '#23211E'}
                stroke={idx === 1 || idx === 3 ? '#C7A773' : '#F5F2EA'}
                strokeOpacity={idx === 1 || idx === 3 ? '0.9' : '0.32'}
                strokeWidth="0.95"
              />
              <text
                x={st.x + 8}
                y="40"
                className="font-mono text-[7px]"
                fill="#C7A773"
              >
                {st.code}
              </text>
              <text
                x={st.x + 8}
                y="58"
                className="font-mono text-[7px] font-semibold"
                fill="#F5F2EA"
              >
                {st.name}
              </text>
              <text
                x={st.x + 8}
                y="74"
                className="font-mono text-[6.5px]"
                fill="#C8C3B8"
              >
                {st.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Industrial Telemetry & Offtake RFQ Bar */}
      <div className="flex items-center justify-between border-t border-[#F5F2EA]/15 pt-2 font-mono text-[9px] tracking-[0.08em] uppercase tabular-nums">
        <span className="text-[#C8C3B8]">CAPACITY: 60,000 TPA NI EQ.</span>
        <span className="text-[#C7A773]">OFFTAKE RFQ ACTIVE →</span>
      </div>
    </div>
  );
}

function WaroengStoryPreview() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#F7F3EA] p-4 sm:p-5 text-[#1C1B19]">
      {/* Editorial Top Bar */}
      <div className="flex items-center justify-between border-b border-[#1C1B19]/15 pb-2 font-mono text-[9px] tracking-[0.12em] uppercase">
        <span className="font-semibold">STORYCRAFT · ROASTERY &amp; NARRATIVE</span>
        <span className="text-[#9A7B4F] tabular-nums">EN / ID · 99 LIGHTHOUSE</span>
      </div>

      {/* Split Editorial & Motion Storyboard Composition */}
      <div className="grid flex-1 grid-cols-12 gap-3 py-2.5 min-h-0">
        {/* Left: Artisanal Coffee Editorial Column */}
        <div className="col-span-6 flex flex-col justify-between border border-[#1C1B19]/15 bg-[#FFFFFF] p-3">
          <div className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-[#9A7B4F]">
            CH. 01 · ORIGIN ROAST
          </div>
          <div className="font-serif italic text-[17px] leading-tight text-[#1C1B19]">
            Waroeng Kopi Sedap
          </div>
          <svg
            viewBox="0 0 140 52"
            className="h-12 w-full"
            role="img"
            aria-label="Thermal coffee aroma fluid curves"
          >
            <path
              d="M28,46 C22,32 42,24 34,8"
              fill="none"
              stroke="#1C1B19"
              strokeWidth="1"
            />
            <path
              d="M52,46 C46,30 68,22 60,6"
              fill="none"
              stroke="#9A7B4F"
              strokeWidth="1.2"
            />
            <path
              d="M76,46 C72,32 92,24 84,10"
              fill="none"
              stroke="#5C5852"
              strokeWidth="0.9"
            />
            <line x1="12" y1="47" x2="128" y2="47" stroke="#1C1B19" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Right: Anime Studio Interactive Frame & Scroll Timeline */}
        <div className="col-span-6 flex flex-col justify-between border border-[#1C1B19]/15 bg-[#1C1B19] p-3 text-[#F5F2EA]">
          <div className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-[#C7A773]">
            SCENE 04 · 2.39:1
          </div>
          <div className="font-serif italic text-[15px] leading-snug text-[#F5F2EA]">
            “Afternoon light across the studio window.”
          </div>
          <div className="space-y-1.5">
            <div className="h-[2px] w-full bg-[#F5F2EA]/20">
              <div className="h-full w-2/3 bg-[#C7A773]" />
            </div>
            <div className="flex justify-between font-mono text-[7px] text-[#C8C3B8] tabular-nums">
              <span>SCROLL 68%</span>
              <span>60 FPS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Performance Strip */}
      <div className="flex items-center justify-between border-t border-[#1C1B19]/15 pt-2 font-mono text-[9px] tabular-nums">
        <span className="text-[#5C5852]">GSAP TIMELINE · COMPOSITOR-ONLY</span>
        <span className="font-semibold text-[#1C1B19]">LCP 1.1s · CLS 0.00</span>
      </div>
    </div>
  );
}
