/* =========================================================
   浮世繪 3A 級魔王 SVG 繪製庫 (對應 9 大關卡與 3 階段變色)
   ========================================================= */
window.BOSS_ART = (function() {
  function getPalette(stageId, phase) {
    if (phase === 3) {
      return { primary: "#991b1b", secondary: "#f59e0b", glow: "#ef4444", eye: "#fef08a", accent: "#fde047" };
    }
    const map = {
      "5-1":   { primary: "#854d0e", secondary: "#d97706", glow: "#fbbf24", eye: "#fef08a", accent: "#a16207" },
      "5-2":   { primary: "#1e3a5f", secondary: "#0284c7", glow: "#38bdf8", eye: "#fde047", accent: "#0ea5e9" },
      "5-3":   { primary: "#334155", secondary: "#64748b", glow: "#94a3b8", eye: "#f87171", accent: "#c6922c" },
      "5-all": { primary: "#1d3557", secondary: "#c6922c", glow: "#38bdf8", eye: "#fbbf24", accent: "#b5332a" },
      "6-1":   { primary: "#7f1d1d", secondary: "#b5332a", glow: "#f97316", eye: "#fde047", accent: "#f1cf7a" },
      "6-2":   { primary: "#1e293b", secondary: "#15803d", glow: "#4ade80", eye: "#a3e635", accent: "#86efac" },
      "6-3":   { primary: "#3f3f46", secondary: "#71717a", glow: "#f59e0b", eye: "#ef4444", accent: "#d97706" },
      "6-all": { primary: "#4c1d95", secondary: "#b5332a", glow: "#c084fc", eye: "#fde047", accent: "#f1cf7a" },
      "final": { primary: "#1e1b4b", secondary: "#b5332a", glow: "#fbbf24", eye: "#fef08a", accent: "#38bdf8" }
    };
    return map[stageId] || map["5-all"];
  }

  function renderBossSVG(stageId, phase) {
    const p = getPalette(stageId, phase || 1);
    const shieldRing = phase === 2
      ? `<circle cx="110" cy="75" r="66" fill="none" stroke="#f1cf7a" stroke-width="3" stroke-dasharray="10 6" opacity="0.9"/>`
      : "";

    // Distinct silhouettes per boss archetype
    if (stageId === "5-3") {
      // 迷霧洋艦靈 (Spectral Western Steamship)
      return `<svg viewBox="0 0 220 150" width="195" height="140">
        <defs><filter id="bglow"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${p.glow}"/></filter></defs>
        ${shieldRing}
        <g filter="url(#bglow)">
          <path d="M25,112 Q110,128 195,112 L180,82 L40,82 Z" fill="${p.primary}" stroke="#1e1c18" stroke-width="3"/>
          <rect x="65" y="45" width="22" height="38" fill="${p.secondary}" stroke="#1e1c18" stroke-width="2.5"/>
          <rect x="125" y="40" width="24" height="43" fill="${p.secondary}" stroke="#1e1c18" stroke-width="2.5"/>
          <path d="M72,44 Q60,20 85,15 Q110,10 105,30" fill="#cbd5e1" opacity="0.65"/>
          <path d="M135,38 Q125,14 155,10 Q180,12 170,32" fill="#cbd5e1" opacity="0.55"/>
          <circle cx="88" cy="96" r="7" fill="${p.eye}" stroke="#1e1c18" stroke-width="2"/>
          <circle cx="132" cy="96" r="7" fill="${p.eye}" stroke="#1e1c18" stroke-width="2"/>
          <path d="M100,108 L110,102 L120,108" fill="none" stroke="${p.accent}" stroke-width="3"/>
          <path d="M15,124 Q55,110 95,124 T175,124 T210,120" fill="none" stroke="#e2e8f0" stroke-width="3"/>
        </g>
      </svg>`;
    }

    if (stageId === "6-1" || stageId === "6-all") {
      // 修羅械鬥鬼武者 / 赤嵌百鬼大將 (Oni Samurai / General)
      return `<svg viewBox="0 0 220 150" width="195" height="140">
        <defs><filter id="bglow"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${p.glow}"/></filter></defs>
        ${shieldRing}
        <g filter="url(#bglow)">
          <path d="M40,132 L62,72 L158,72 L180,132 Z" fill="${p.primary}" stroke="#1e1c18" stroke-width="3"/>
          <path d="M55,78 L110,95 L165,78" fill="none" stroke="${p.accent}" stroke-width="4"/>
          <circle cx="110" cy="58" r="28" fill="${p.secondary}" stroke="#1e1c18" stroke-width="3"/>
          <path d="M84,42 L68,14 L96,34 Z" fill="${p.accent}" stroke="#1e1c18" stroke-width="2.5"/>
          <path d="M136,42 L152,14 L124,34 Z" fill="${p.accent}" stroke="#1e1c18" stroke-width="2.5"/>
          <polygon points="94,54 106,58 94,63" fill="${p.eye}"/>
          <polygon points="126,54 114,58 126,63" fill="${p.eye}"/>
          <path d="M94,72 Q110,66 126,72 L120,79 L100,79 Z" fill="#1e1c18"/>
          <path d="M30,110 L58,52" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
          <path d="M190,110 L162,52" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
        </g>
      </svg>`;
    }

    if (stageId === "6-2") {
      // 排外瘴癘妖霧 (Miasma Phantom)
      return `<svg viewBox="0 0 220 150" width="195" height="140">
        <defs><filter id="bglow"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="${p.glow}"/></filter></defs>
        ${shieldRing}
        <g filter="url(#bglow)">
          <path d="M45,120 Q25,80 58,52 Q72,18 110,24 Q148,18 162,52 Q195,80 175,120 Q140,136 110,124 Q80,136 45,120 Z" fill="${p.primary}" stroke="#1e1c18" stroke-width="3"/>
          <path d="M62,92 Q110,115 158,92" fill="none" stroke="${p.secondary}" stroke-width="5" opacity="0.8"/>
          <ellipse cx="90" cy="64" rx="10" ry="6" fill="${p.eye}"/>
          <ellipse cx="130" cy="64" rx="10" ry="6" fill="${p.eye}"/>
          <circle cx="90" cy="64" r="3" fill="#1e1c18"/>
          <circle cx="130" cy="64" r="3" fill="#1e1c18"/>
          <path d="M92,86 Q110,98 128,86" fill="none" stroke="${p.accent}" stroke-width="3"/>
        </g>
      </svg>`;
    }

    if (stageId === "6-3") {
      // 番界鐵蹄巨象 (Iron-Tusked Behemoth)
      return `<svg viewBox="0 0 220 150" width="195" height="140">
        <defs><filter id="bglow"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${p.glow}"/></filter></defs>
        ${shieldRing}
        <g filter="url(#bglow)">
          <ellipse cx="110" cy="82" rx="64" ry="44" fill="${p.primary}" stroke="#1e1c18" stroke-width="3"/>
          <path d="M46,60 Q22,55 26,88 Q34,104 54,96" fill="${p.secondary}" stroke="#1e1c18" stroke-width="3"/>
          <path d="M174,60 Q198,55 194,88 Q186,104 166,96" fill="${p.secondary}" stroke="#1e1c18" stroke-width="3"/>
          <path d="M72,98 Q50,124 84,126" fill="#fef3c7" stroke="#1e1c18" stroke-width="2.5"/>
          <path d="M148,98 Q170,124 136,126" fill="#fef3c7" stroke="#1e1c18" stroke-width="2.5"/>
          <rect x="98" y="84" width="24" height="44" rx="10" fill="${p.secondary}" stroke="#1e1c18" stroke-width="2.5"/>
          <circle cx="88" cy="68" r="6" fill="${p.eye}"/>
          <circle cx="132" cy="68" r="6" fill="${p.eye}"/>
        </g>
      </svg>`;
    }

    if (stageId === "final") {
      // 福爾摩沙時空荒神・雙龍合體 (Final Twin-Headed Ukiyo-e Dragon)
      return `<svg viewBox="0 0 220 150" width="195" height="140">
        <defs><filter id="bglow"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="${p.glow}"/></filter></defs>
        ${shieldRing}
        <g filter="url(#bglow)">
          <circle cx="110" cy="75" r="54" fill="none" stroke="${p.glow}" stroke-width="2" stroke-dasharray="6 4" opacity="0.7"/>
          <path d="M35,122 Q110,140 185,122 Q165,78 110,82 Q55,78 35,122 Z" fill="${p.primary}" stroke="#1e1c18" stroke-width="3"/>
          <!-- Left Sea Dragon Head -->
          <path d="M40,68 Q45,34 78,42 L94,68 L64,84 Z" fill="#1d3557" stroke="#1e1c18" stroke-width="2.5"/>
          <path d="M52,38 L38,14 L64,34" fill="#f1cf7a" stroke="#1e1c18" stroke-width="2"/>
          <circle cx="68" cy="56" r="5" fill="#38bdf8"/>
          <!-- Right Flame Dragon Head -->
          <path d="M180,68 Q175,34 142,42 L126,68 L156,84 Z" fill="#991b1b" stroke="#1e1c18" stroke-width="2.5"/>
          <path d="M168,38 L182,14 L156,34" fill="#f1cf7a" stroke="#1e1c18" stroke-width="2"/>
          <circle cx="152" cy="56" r="5" fill="#fde047"/>
          <!-- Core Bagua Orb -->
          <circle cx="110" cy="96" r="14" fill="${p.glow}" stroke="#1e1c18" stroke-width="2.5"/>
          <text x="110" y="101" text-anchor="middle" font-size="13" font-weight="900" fill="#1e1c18">史</text>
        </g>
      </svg>`;
    }

    // Default Ukiyo-e Dragon (5-1, 5-2, 5-all)
    return `<svg viewBox="0 0 220 150" width="195" height="140">
      <defs><filter id="bglow"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${p.glow}"/></filter></defs>
      ${shieldRing}
      <g filter="url(#bglow)">
        <path d="M25,115 Q55,60 110,75 T195,95 Q160,132 110,122 T25,115 Z" fill="${p.primary}" stroke="#1e1c18" stroke-width="3"/>
        <path d="M72,56 Q110,24 148,56 L138,94 L82,94 Z" fill="${p.secondary}" stroke="#1e1c18" stroke-width="3"/>
        <path d="M84,42 L62,12 L96,34" fill="${p.accent}" stroke="#1e1c18" stroke-width="2.5"/>
        <path d="M136,42 L158,12 L124,34" fill="${p.accent}" stroke="#1e1c18" stroke-width="2.5"/>
        <polygon points="88,60 104,64 90,70" fill="${p.eye}"/>
        <polygon points="132,60 116,64 130,70" fill="${p.eye}"/>
        <path d="M74,82 Q45,86 35,72" fill="none" stroke="${p.accent}" stroke-width="3"/>
        <path d="M146,82 Q175,86 185,72" fill="none" stroke="${p.accent}" stroke-width="3"/>
        <path d="M94,84 L102,92 L110,84 L118,92 L126,84" fill="none" stroke="#fffdf8" stroke-width="2.5"/>
      </g>
    </svg>`;
  }

  return { renderBossSVG };
})();
