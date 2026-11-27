import React, { useEffect, useState, useRef } from 'react';
import { retroAudio } from '../utils/retroAudio';

/* ── Phase 1 boot lines ──────────────────────────────────────── */
const HEADER_LINES = [
  'Rojan,          Released: 01/01/2024',
  'Roy Inc.        RRBIOS (C)2024 Rojan Roy Inc.,',
  '',
  'RSP S13 2024-2026 Special UC131S',
  '',
  'RSP Portfolio(tm) XX 113',
  'Checking RAM : 16384 OK',
  '',
  'LOADING RESOURCES (12/12).',
  '',
];

const RESOURCE_LINES = [
  { name: 'portfolioData',       pct: 10 },
  { name: 'biosScreen',          pct: 20 },
  { name: 'retroAudio',          pct: 32 },
  { name: 'deskScene3D',         pct: 44 },
  { name: 'keyboardKeydown1',    pct: 55 },
  { name: 'mouseParallax',       pct: 62 },
  { name: 'monitorZoom',         pct: 70 },
  { name: 'rojanOSDesktop',      pct: 78 },
  { name: 'projectsData',        pct: 84 },
  { name: 'contactLinks',        pct: 90 },
  { name: 'snakeGame',           pct: 95 },
  { name: 'startup',             pct: 100 },
];

const FOOTER = [
  '',
  'Press DEL to enter SETUP , ESC to skip memory test',
];

export default function BiosScreen({ onStart }) {
  // phase: 'boot' → 'start'
  const [phase, setPhase]   = useState('boot');
  const [lines, setLines]   = useState([]);      // visible header + resource lines
  const [cursor, setCursor] = useState(true);     // blinking cursor
  const [date, setDate]     = useState('');
  const stepRef = useRef(0);

  /* clock */
  useEffect(() => {
    const fmt = (d) => {
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const yy = d.getFullYear();
      return `${mm}/${dd}/${yy}`;
    };
    setDate(fmt(new Date()));
  }, []);

  /* cursor blink */
  useEffect(() => {
    const id = setInterval(() => setCursor(c => !c), 530);
    return () => clearInterval(id);
  }, []);

  /* line-by-line typewriter for boot phase */
  useEffect(() => {
    if (phase !== 'boot') return;

    const ALL_LINES = [
      ...HEADER_LINES,
      ...RESOURCE_LINES.map(r => ({
        type: 'resource',
        name: r.name,
        pct:  r.pct,
      })),
      ...FOOTER,
    ];

    const timer = setInterval(() => {
      const i = stepRef.current;
      if (i >= ALL_LINES.length) {
        clearInterval(timer);
        // Brief pause then switch to start screen
        setTimeout(() => setPhase('start'), 700);
        return;
      }
      setLines(prev => [...prev, ALL_LINES[i]]);
      stepRef.current = i + 1;
    }, 65);

    return () => clearInterval(timer);
  }, [phase]);

  const handleStart = () => {
    retroAudio.bootChime();
    onStart();
  };

  /* ── START SCREEN ── */
  if (phase === 'start') {
    return (
      <div className="bios-root">
        <div className="bios-start-wrapper">
          <div className="bios-start-box">
            <p className="bios-start-text">
              Rojan Roy Portfolio Showcase 2026
            </p>
            <p className="bios-start-text">
              Click start to begin {cursor ? '_' : '\u00A0'}
            </p>
            <button type="button" className="bios-start-btn" onClick={handleStart}>
              START
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── BOOT SCREEN ── */
  return (
    <div className="bios-root">
      <div className="bios-boot-body">
        {lines.map((line, i) => {
          if (line && typeof line === 'object' && line.type === 'resource') {
            return (
              <div key={i} className="bios-line">
                {'    Loaded '}
                <span style={{ display:'inline-block', minWidth:'22ch' }}>{line.name}</span>
                {`... ${line.pct}%`}
              </div>
            );
          }
          return (
            <div key={i} className="bios-line">
              {line === '' ? '\u00A0' : line}
            </div>
          );
        })}

        {/* blinking cursor + footer */}
        {lines.length >= HEADER_LINES.length + RESOURCE_LINES.length && (
          <>
            <div className="bios-line">&nbsp;</div>
            <div className="bios-line">{cursor ? '_' : '\u00A0'}</div>
          </>
        )}
        {lines.length === HEADER_LINES.length + RESOURCE_LINES.length + FOOTER.length && (
          <>
            {FOOTER.map((l, i) => (
              <div key={`f${i}`} className="bios-line">{l || '\u00A0'}</div>
            ))}
            <div className="bios-line">{date}</div>
          </>
        )}
      </div>
    </div>
  );
}
