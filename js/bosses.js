/* 錦繪魔王圖庫。各關共用版畫底紋，主體依關卡獨立繪製。 */
window.BOSS_ART = (function () {
  const ink = "#14110f";
  const gold = "#c89b3c";
  const palettes = {
    "5-1": ["#705029", "#c89445", "#e7bd70"],
    "5-2": ["#183c59", "#397994", "#83c5cb"],
    "5-3": ["#303c50", "#637d89", "#a7c1be"],
    "5-all": ["#244660", "#408b94", "#b2d5bc"],
    "6-1": ["#682821", "#b84a31", "#e3924e"],
    "6-2": ["#28494a", "#4d8478", "#a9c69a"],
    "6-3": ["#49404b", "#827184", "#d2aa74"],
    "6-all": ["#502b50", "#94506b", "#e39a70"],
    final: ["#29344f", "#9e382d", "#e5b45b"]
  };

  function renderBossSVG(stageId, phase) {
    const id = Object.prototype.hasOwnProperty.call(palettes, stageId) ? stageId : "5-1";
    const state = phase === 2 || phase === 3 ? phase : 1;
    const [dark, mid, light] = palettes[id];
    const key = "nishiki-" + id;
    const ref = name => "url(#" + key + "-" + name + ")";
    const paint = ref("body");
    const scales = ref("scales");
    const metal = ref("metal");
    const shape = (d, fill = paint, width = 3) =>
      `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const line = (d, color = gold, width = 1.6, opacity = 1) =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const eye = (x, y, flip = false) => `<g class="boss-eye" transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">
      ${shape("M-13 -3 Q0 -11 13 -5 Q7 8 -4 7 Z", "#f1cf7a", 2)}
      <path d="M0 -7 Q5 0 0 7 Q-4 0 0 -7Z" fill="${ink}"/>
      <circle cx="-5" cy="-2" r="2" fill="#fff7d7"/>
    </g>`;
    const cloud = (x, y, scale, flip = 1) => `<g transform="translate(${x} ${y}) scale(${scale * flip} ${scale})" opacity=".78">
      ${shape("M0 16 Q5 7 17 9 Q20 -3 34 0 Q45 1 48 10 Q59 4 68 12 Q78 10 84 17 Q67 24 47 19 Q25 26 0 16Z", light, 1.8)}
      ${line("M8 15 Q22 11 31 15 Q40 19 46 13 Q45 8 38 9", dark, 1.8)}
    </g>`;
    const wave = (y, color, opacity) => `<g opacity="${opacity}">
      ${shape(`M-10 ${y+25} Q22 ${y+17} 43 ${y-8} Q57 ${y-25} 73 ${y-13} Q85 ${y-4} 69 ${y+3} Q77 ${y-8} 65 ${y-9} Q53 ${y-7} 56 ${y+2} Q65 ${y+17} 105 ${y+9} Q143 ${y-1} 174 ${y+12} Q213 ${y+28} 250 ${y+5} Q275 ${y-13} 293 ${y-5} Q308 ${y+2} 300 ${y+11} Q294 ${y+4} 286 ${y+7} Q277 ${y+16} 306 ${y+19} Q333 ${y+23} 372 ${y+4} L372 230 L-10 230Z`, color, 2.5)}
      ${line(`M0 ${y+30} Q35 ${y+26} 49 ${y+10} M80 ${y+20} Q117 ${y+11} 145 ${y+19} T212 ${y+24} M240 ${y+18} Q266 ${y+6} 281 ${y+4} M310 ${y+26} Q336 ${y+27} 360 ${y+17}`, "#d9e3d9", 2.4)}
    </g>`;
    const dragonHead = (x, y, scale, mirror = 1) => `<g transform="translate(${x} ${y}) scale(${scale * mirror} ${scale})">
      ${shape("M18 39 Q-4 25 -2 8 Q8 19 25 22 Q8 5 15 -13 Q21 4 39 16 L48 36Z", metal, 2.5)}
      ${shape("M17 31 Q19 12 39 12 Q54 6 67 20 L82 24 Q95 22 103 29 L100 43 Q88 51 75 47 Q65 59 44 57 Q24 55 17 42Z")}
      ${shape("M48 41 Q62 46 77 39 L98 36 Q93 51 74 52 Q61 63 45 55Z", dark, 2)}
      ${shape("M64 43 L69 52 L75 42 M83 40 L87 48 L92 38", "#f3dfac", 1.4)}
      ${shape("M23 28 Q32 15 48 20 L62 24 L47 30 Q33 24 23 35Z", metal, 2)}
      ${eye(44, 29)}
      ${line("M19 38 Q30 45 38 38 M22 44 Q32 52 44 47 M55 19 Q65 18 70 25 M78 30 Q86 26 94 30", gold, 2)}
      ${line("M91 35 Q119 18 126 30 Q132 43 113 47 M88 43 Q117 47 122 60 Q126 71 110 71", light, 2.2)}
      ${shape("M18 30 Q5 33 0 46 L13 43 L7 55 Q24 51 31 42Z", mid, 2)}
    </g>`;
    const dragon = (variant) => {
      const body = variant === "earth"
        ? "M32 148 Q48 115 91 119 Q127 123 141 96 Q151 74 183 72 Q207 70 224 87 L214 113 Q194 101 181 115 Q161 160 112 157 Q65 153 32 171Z"
        : variant === "sea"
          ? "M12 153 Q45 159 65 130 Q91 94 130 115 Q163 133 179 104 Q193 75 226 72 L235 105 Q210 105 200 130 Q175 169 129 145 Q95 126 78 151 Q54 183 12 165Z"
          : "M12 151 Q28 110 65 109 Q99 103 122 124 Q157 151 179 102 Q192 76 224 74 L237 108 Q212 107 203 136 Q178 181 128 158 Q95 146 79 140 Q49 131 12 168Z";
      return `<g class="boss-body">
        ${shape(body)}${shape(body, scales, 1.5)}
        ${line("M26 155 Q52 124 84 130 Q118 145 139 139 Q171 142 187 111 Q198 90 219 91", light, 2.8)}
        ${shape("M86 117 Q80 101 68 98 Q89 96 104 115 L111 121Z", metal, 2)}
        ${shape("M139 109 Q128 91 121 89 Q143 90 155 100 L161 101Z", metal, 2)}
        ${shape("M171 119 Q155 132 155 143 Q166 141 173 133 L183 138 L189 128Z", mid, 2.2)}
        ${line("M158 145 l-6 9 M171 139 l-2 10 M183 135 l1 9", light, 2)}
        ${dragonHead(190, 49, 1.05)}
      </g>`;
    };
    const ship = () => `<g class="boss-body">
      ${shape("M40 132 Q91 142 172 135 Q254 132 322 104 L298 148 Q233 176 92 166 Q61 159 40 132Z")}
      ${shape("M56 137 Q183 159 310 115 L300 131 Q173 170 72 151Z", metal, 2)}
      ${line("M77 154 Q181 172 287 140 M86 160 Q193 174 277 147", light, 1.5)}
      ${shape("M89 126 L89 98 L132 98 L132 129Z M178 132 L178 91 L231 91 L231 126Z", paint, 2.5)}
      ${shape("M99 98 L96 63 L120 59 L126 98Z M191 90 L187 52 L216 48 L223 91Z", metal, 2.5)}
      ${line("M92 65 Q110 72 127 61 M184 53 Q204 59 220 49 M144 135 L144 41 M143 48 L90 115 M144 55 L184 128", gold, 2)}
      ${shape("M148 45 Q163 35 179 48 L160 57 L148 55Z", "#b83227", 1.6)}
      ${[102,121,184,205,226,247,268].map((x,i) => `<circle cx="${x}" cy="${i < 2 ? 143 : 145-i*2}" r="4.5" fill="#eac878" stroke="${ink}" stroke-width="2"/>`).join("")}
      ${line("M100 47 Q79 41 91 32 Q104 24 119 34 M191 38 Q176 27 190 20 Q210 11 221 25", light, 3)}
      ${shape("M291 116 Q304 98 325 94 Q317 110 312 123Z", metal, 2)}
    </g>`;
    const whale = () => `<g class="boss-body">
      ${shape("M44 115 Q17 102 11 78 Q34 79 55 100 Q74 60 130 56 Q207 48 265 92 Q296 108 311 124 Q309 146 271 157 Q174 176 91 144 Q62 136 44 115Z")}
      ${shape("M52 110 Q77 69 135 67 Q212 63 265 102 Q220 90 186 110 Q117 124 52 110Z", scales, 1.5)}
      ${shape("M101 130 Q161 146 228 130 Q270 120 304 124 Q297 147 261 153 Q154 172 101 130Z", metal, 2)}
      ${line("M125 141 Q187 156 251 141 M149 150 Q201 161 252 148 M49 108 Q38 105 25 91", dark, 2)}
      ${shape("M147 112 Q119 109 99 128 Q117 133 150 126 L168 117Z", mid, 2.5)}
      ${eye(260,105, true)}
      ${shape("M238 91 Q250 77 260 67 L268 89 L282 81 L278 102Z", metal, 2)}
      ${line("M266 128 Q287 132 303 122 M280 135 Q298 138 311 129", ink, 2)}
    </g>`;
    const oni = (general) => `<g class="boss-body">
      ${shape("M105 109 Q73 107 57 120 L37 164 Q76 157 108 173 L180 177 Q219 157 286 169 L268 128 Q249 108 216 106Z")}
      ${shape("M87 118 Q60 113 49 126 L40 149 Q60 160 91 153 L105 129Z M220 118 Q247 108 266 125 L280 150 Q250 160 222 150 L207 129Z", metal, 2.8)}
      ${line("M48 133 Q72 145 96 136 M45 142 Q70 153 91 145 M220 136 Q244 148 271 133 M226 145 Q252 154 276 143", dark, 3)}
      ${shape("M109 105 L207 105 L227 151 L206 179 L111 179 L91 151Z")}
      ${shape("M112 119 L205 119 L212 161 L106 161Z", scales, 1.5)}
      ${line("M105 132 L158 145 L214 132 M107 143 L158 156 L210 144 M111 155 L158 168 L205 156", gold, 2.6)}
      ${shape("M118 62 Q129 43 159 45 Q187 44 199 64 L197 99 Q190 119 159 126 Q128 120 117 101Z", metal, 3)}
      ${shape("M121 69 Q102 57 98 34 Q111 48 133 50 L142 61Z M177 61 L188 49 Q207 46 217 31 Q215 58 197 70Z", metal, 2.5)}
      ${shape("M119 68 Q132 50 159 51 Q184 49 198 67 L187 75 Q176 62 159 65 Q140 61 128 76Z")}
      ${eye(140,80)}${eye(179,80,true)}
      ${shape("M142 99 Q159 90 177 99 L170 114 Q158 119 146 111Z", dark, 2)}
      ${shape("M144 99 L149 111 L154 98 M166 98 L170 111 L175 99", "#eee0b8", 1.5)}
      ${line("M128 93 l8 5 M190 93 l-8 5 M153 87 l6 5 7 -5", gold, 2)}
      ${general ? shape("M106 78 Q92 67 80 78 Q73 91 91 104 L111 106Z M207 77 Q222 67 235 77 Q244 92 225 105 L207 106Z", metal, 2.5) + eye(92,88) + eye(224,88,true) : ""}
      ${shape("M64 111 L77 60 L84 54 L84 72 L72 119Z M251 111 L240 66 L243 53 L251 66 L261 116Z", metal, 2)}
      ${general ? shape("M125 53 Q131 36 147 35 L159 19 L171 35 Q189 36 194 54 L177 48 L159 44 L142 49Z", metal, 2.4) + line("M147 37 l12 -12 12 12 M132 47 Q159 34 187 47", gold, 2) : ""}
    </g>`;
    const phantom = () => `<g class="boss-body">
      ${shape("M95 151 Q82 130 100 101 Q106 75 131 58 Q154 39 180 52 Q212 44 234 76 Q250 98 244 125 Q247 151 273 164 Q240 165 220 155 Q208 175 181 167 Q151 182 128 163 Q109 171 85 161Z")}
      ${shape("M124 92 Q127 65 157 58 Q187 48 210 70 Q225 88 211 112 Q197 134 171 144 Q145 134 132 115Z", metal, 2.8)}
      ${shape("M132 82 Q153 65 170 79 Q187 64 209 80 L197 94 L178 98 L170 116 L160 98 L141 96Z", dark, 2)}
      ${eye(149,88)}${eye(192,88,true)}
      ${line("M142 110 Q169 127 199 108 M149 119 Q170 136 192 119 M164 64 l6 8 7 -8", gold, 2)}
      ${shape("M106 111 Q85 112 75 134 L57 144 L70 150 Q102 149 117 128Z M232 110 Q252 107 264 130 L283 141 L272 149 Q243 147 229 127Z", metal, 2.5)}
      ${line("M98 131 Q83 148 71 154 M244 130 Q261 147 274 153 M121 141 Q140 156 156 152 M190 153 Q209 158 224 140", light, 2.5)}
      ${shape("M57 105 L72 110 L70 134 L53 133Z M48 104 L61 96 L76 108Z", metal, 2)}
      <path d="M57 112 L65 114 L63 127 L55 126Z" fill="#f3d483"/>
    </g>`;
    const elephant = () => `<g class="boss-body">
      ${shape("M69 76 Q90 51 134 59 Q177 46 225 66 Q271 82 279 121 L269 158 L239 162 L233 130 L211 139 L205 170 L175 173 L169 138 L124 137 L111 166 L81 164 L85 132 Q64 112 69 76Z")}
      ${shape("M112 65 Q165 48 221 72 L240 107 Q190 99 151 119 L107 104Z", scales, 2.5)}
      ${shape("M114 63 Q165 46 216 68 L226 82 Q165 66 119 86Z", metal, 2.5)}
      ${shape("M80 71 Q52 56 37 78 Q24 101 47 122 Q59 132 82 120 L99 94Z M104 72 Q129 59 142 80 Q153 105 129 122 L106 117 L95 92Z")}
      ${line("M41 83 Q30 103 53 116 Q66 121 76 107 M134 83 Q145 105 125 114", light, 2.5)}
      ${shape("M68 80 Q78 59 98 64 Q120 68 123 89 Q122 105 105 115 Q109 143 94 159 Q85 168 73 159 Q85 155 85 141 L83 114 Q63 107 68 80Z", metal, 2.8)}
      ${shape("M73 101 Q62 118 47 124 Q57 130 70 121 L83 109Z M110 103 Q119 119 133 122 Q122 130 109 120 L101 112Z", "#ead8ad", 2)}
      ${eye(82,87)}${eye(109,87,true)}
      ${line("M85 114 l18 2 M87 124 l16 2 M89 135 l13 1 M86 146 l11 2", dark, 2)}
      ${shape("M70 74 Q91 52 119 74 L112 82 Q91 69 76 83Z", paint, 2)}
      ${line("M83 157 l-2 7 M94 157 l-2 8 M104 155 l-2 8 M179 160 l-2 10 M190 159 l-1 10 M245 150 l-1 9", gold, 2)}
    </g>`;
    const twin = () => `<g class="boss-body">
      ${shape("M38 147 Q81 116 133 132 Q175 147 204 126 Q248 101 309 145 Q278 170 217 165 Q174 181 130 163 Q77 148 38 167Z")}
      ${shape("M38 147 Q81 116 133 132 Q175 147 204 126 Q248 101 309 145 Q278 170 217 165 Q174 181 130 163 Q77 148 38 167Z", scales, 1.5)}
      ${shape("M135 146 Q92 126 82 88 L108 75 Q124 111 158 123Z", paint, 2.5)}
      ${shape("M190 135 Q228 112 242 73 L270 88 Q252 134 212 153Z", metal, 2.5)}
      ${dragonHead(109,47,.84,-1)}${dragonHead(239,43,.84)}
      ${shape("M149 123 Q178 107 207 123 L199 151 Q179 166 157 151Z", metal, 2.5)}
      ${line("M160 133 Q180 146 197 132 M166 144 Q181 153 192 143", dark, 2)}
      <circle cx="178" cy="131" r="8" fill="#f0cc75" stroke="${ink}" stroke-width="2"/>
    </g>`;

    const bodies = {
      "5-1": () => dragon("earth"), "5-2": () => dragon("sea"),
      "5-3": ship, "5-all": whale, "6-1": () => oni(false),
      "6-2": phantom, "6-3": elephant, "6-all": () => oni(true), final: twin
    };
    const ring = Array.from({length: 16}, (_, i) => {
      const a = i * Math.PI / 8;
      return line(`M${180 + Math.cos(a)*66} ${91 + Math.sin(a)*66} L${180 + Math.cos(a)*71} ${91 + Math.sin(a)*71}`, gold, 1.7);
    }).join("");
    const trigrams = state === 2 ? Array.from({length: 8}, (_, i) => {
      const bars = [0, 1, 2].map((row) => {
        const y = -74 - row * 4;
        return (i >> row) & 1
          ? line(`M-6 ${y} H6`, gold, 2)
          : line(`M-6 ${y} H-2 M2 ${y} H6`, gold, 2);
      }).join("");
      return `<g transform="translate(180 91) rotate(${i * 45})">${bars}</g>`;
    }).join("") : "";
    const embers = ["6-1", "6-all", "final"].includes(id)
      ? Array.from({length: 12}, (_, i) => {
          const x = 18 + i * 29, y = 127 + (i * 17 % 38);
          return shape(`M${x} ${y} q-4 -6 2 -12 q-1 6 4 8 q-1 5 -6 4Z`, i % 2 ? gold : "#b83227", 1);
        }).join("")
      : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" class="nishiki-boss" data-phase="${state}" role="img" aria-label="關卡魔王">
      <defs>
        <linearGradient id="${key}-body" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${light}"/><stop offset=".35" stop-color="${mid}"/><stop offset=".78" stop-color="${dark}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
        <linearGradient id="${key}-metal" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#f0d69a"/><stop offset=".32" stop-color="${light}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
        <radialGradient id="${key}-moon"><stop stop-color="${state === 3 ? "#f0a167" : "#f5dfa3"}"/><stop offset=".76" stop-color="${state === 3 ? "#b83227" : "#c89b3c"}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
        <pattern id="${key}-scales" width="18" height="12" patternUnits="userSpaceOnUse">
          <path d="M-9 0 Q0 13 9 0 Q18 13 27 0 M0 6 Q9 19 18 6" fill="none" stroke="${light}" stroke-width="1.4" opacity=".7"/>
        </pattern>
      </defs>
      <g class="boss-backdrop">
        <circle cx="180" cy="91" r="56" fill="${ref("moon")}" stroke="${gold}" stroke-width="2"/>
        <g class="boss-halo" opacity=".85"><circle cx="180" cy="91" r="64" fill="none" stroke="${gold}" stroke-width="1.5" stroke-dasharray="5 3"/> ${ring}${trigrams}</g>
        ${cloud(7,48,.95)}${cloud(351,68,.9,-1)}${cloud(53,90,.65)}${cloud(309,27,.65,-1)}
        ${line("M42 17 l15 17 -8 1 19 20 M309 12 l-16 21 9 0 -18 19", "#e4c576", 2, .85)}
      </g>
      ${bodies[id]()}
      <g class="boss-foreground">${wave(173, "#224563", .96)}${wave(195, "#305c75", .95)}${embers}</g>
    </svg>`;
  }
  return { renderBossSVG };
})();
