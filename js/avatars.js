/* =========================================================
   24x24 復古 16-bit 像素風清代動漫主角繪製引擎 (5職業 × 男女10款)
   ========================================================= */
window.AVATAR_ENGINE = (function() {
  const ROLES = [
    { id: "swordsman", name: "拓墾劍士", short: "劍士", desc: "山林腦丁 × 斬鬼熱血少年/少女", defaultColor: "tea", defaultHead: "default", defaultItem: "blade" },
    { id: "scholar",   name: "白髮舉人", short: "舉人", desc: "書院奇才 × 銀髮術師少年/少女", defaultColor: "indigo", defaultHead: "blindfold", defaultItem: "brush" },
    { id: "teagirl",   name: "採茶精靈", short: "茶師", desc: "大稻埕茶師 × 精靈法師少年/少女", defaultColor: "tea", defaultHead: "default", defaultItem: "tea_staff" },
    { id: "sailor",    name: "航海少東", short: "少東", desc: "行郊船長 × 斗笠冒險少年/少女", defaultColor: "vermilion", defaultHead: "bamboo_hat", defaultItem: "abacus" },
    { id: "medic",     name: "醫館見習", short: "藥師", desc: "滬尾藥師 × 櫻髮治癒少年/少女", defaultColor: "sakura", defaultHead: "default", defaultItem: "med_kit" }
  ];

  const COLORS = [
    { id: "indigo",    name: "靛藍", main: "#234370", dark: "#162a47", accent: "#e8c468" },
    { id: "vermilion", name: "朱紅", main: "#b8362a", dark: "#7d2018", accent: "#f4d06f" },
    { id: "tea",       name: "茶綠", main: "#2d6a4f", dark: "#1b4332", accent: "#d8f3dc" },
    { id: "obsidian",  name: "玄黑", main: "#2b2d34", dark: "#15161a", accent: "#c99738" },
    { id: "sakura",    name: "櫻粉", main: "#c95b7a", dark: "#8c354f", accent: "#fde2e4" }
  ];

  const HEADS = [
    { id: "default",    name: "原設髮型" },
    { id: "bamboo_hat", name: "清代斗笠" },
    { id: "scholar_cap",name: "書生儒巾" },
    { id: "blindfold",  name: "墨布眼罩" },
    { id: "fox_mask",   name: "狐狸面具" }
  ];

  const ITEMS = [
    { id: "blade",     name: "開山刀" },
    { id: "brush",     name: "狼毫筆" },
    { id: "abacus",    name: "金算盤" },
    { id: "tea_staff", name: "茶葉杖" },
    { id: "med_kit",   name: "西醫箱" }
  ];

  const HAIR_PALETTES = {
    swordsman: { main: "#2b1619", hi: "#7a232b", eye: "#a82424" },
    scholar:   { main: "#e8edf5", hi: "#ffffff", eye: "#3b82f6" },
    teagirl:   { main: "#e2e8f0", hi: "#f8fafc", eye: "#10b981" },
    sailor:    { main: "#1f242c", hi: "#475569", eye: "#1e1c18" },
    medic:     { main: "#f29cb5", hi: "#ffd1df", eye: "#16a34a" }
  };

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawAvatar(canvas, cfg, expr) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const u = size / 24;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.scale(u, u);

    const role = cfg.role || "swordsman";
    const gender = cfg.gender || "male"; // "male" | "female"
    const colObj = COLORS.find(c => c.id === cfg.color) || COLORS[0];
    const hair = HAIR_PALETTES[role] || HAIR_PALETTES.swordsman;
    const headAcc = cfg.head || "default";
    const item = cfg.item || "blade";
    const mood = expr || "normal";

    const skin = "#f7d5b5";
    const skinShadow = "#e3b38d";
    const outline = "#1e1c18";

    // --- 1. Back Hair (distinct by gender & role) ---
    if (gender === "female") {
      if (role === "teagirl") {
        // Long twin-tails (精靈雙馬尾)
        px(ctx, 4, 8, 3, 11, hair.main);
        px(ctx, 17, 8, 3, 11, hair.main);
        px(ctx, 5, 10, 1, 7, hair.hi);
        px(ctx, 18, 10, 1, 7, hair.hi);
        px(ctx, 6, 8, 1, 2, colObj.accent); // ribbons
        px(ctx, 17, 8, 1, 2, colObj.accent);
      } else if (role === "medic") {
        // Fluffy bob + double side buns (雙角髮髻)
        px(ctx, 6, 6, 12, 9, hair.main);
        px(ctx, 6, 3, 2, 3, outline); // left horn-bun
        px(ctx, 16, 3, 2, 3, outline); // right horn-bun
        px(ctx, 7, 4, 1, 1, colObj.accent);
        px(ctx, 16, 4, 1, 1, colObj.accent);
      } else if (role === "swordsman") {
        // High samurai ponytail (高馬尾)
        px(ctx, 16, 5, 3, 8, hair.main);
        px(ctx, 17, 6, 1, 5, hair.hi);
        px(ctx, 15, 5, 1, 2, colObj.accent);
      } else if (role === "scholar") {
        // Long flowing silver hair
        px(ctx, 6, 7, 12, 12, hair.main);
        px(ctx, 7, 9, 2, 8, hair.hi);
      } else {
        // Sailor girl: braided side tail
        px(ctx, 5, 9, 3, 9, hair.main);
        px(ctx, 16, 9, 2, 7, hair.main);
      }
    } else {
      // Male back hair silhouettes
      if (role === "swordsman") {
        // Spiky shonen hair
        px(ctx, 6, 5, 12, 8, hair.main);
        px(ctx, 5, 7, 2, 4, hair.hi);
        px(ctx, 17, 7, 2, 4, hair.hi);
      } else if (role === "scholar") {
        // Tall fluffy spiky silver hair
        px(ctx, 7, 3, 10, 4, hair.main);
        px(ctx, 8, 2, 3, 2, hair.hi);
        px(ctx, 13, 2, 3, 2, hair.hi);
      } else if (role === "teagirl") {
        // Neat short elf-like male bob
        px(ctx, 6, 6, 12, 8, hair.main);
        px(ctx, 5, 10, 2, 2, skin); // subtle pointy ear hint
        px(ctx, 17, 10, 2, 2, skin);
      } else {
        px(ctx, 6, 6, 12, 7, hair.main);
      }
    }

    // --- 2. Body & Qing-Anime Outfit (distinct by gender) ---
    // Neck
    px(ctx, 11, 13, 2, 2, skinShadow);

    if (gender === "female") {
      // Fitted Qing blouse + pleated skirt / qipao hem
      px(ctx, 8, 14, 8, 5, colObj.main);
      px(ctx, 7, 15, 2, 4, colObj.dark); // sleeves
      px(ctx, 15, 15, 2, 4, colObj.dark);
      // Skirt / flared lower robe
      px(ctx, 7, 19, 10, 3, colObj.dark);
      px(ctx, 8, 19, 8, 2, colObj.main);
      // Gold/accent trim & frog buttons (盤扣)
      px(ctx, 10, 14, 4, 1, colObj.accent);
      px(ctx, 12, 15, 1, 3, colObj.accent);
      px(ctx, 7, 21, 10, 1, colObj.accent);
      // Shoes
      px(ctx, 9, 22, 2, 2, outline);
      px(ctx, 13, 22, 2, 2, outline);
    } else {
      // Broader shoulders, Qing Changshan / Haori jacket + trousers
      px(ctx, 7, 14, 10, 6, colObj.main);
      px(ctx, 6, 15, 2, 4, colObj.dark);
      px(ctx, 16, 15, 2, 4, colObj.dark);
      // Checkered haori pattern for swordsman
      if (role === "swordsman") {
        px(ctx, 7, 15, 2, 2, outline);
        px(ctx, 9, 17, 2, 2, outline);
        px(ctx, 15, 15, 2, 2, outline);
        px(ctx, 13, 17, 2, 2, outline);
      } else {
        // Traditional mandarin collar & sash
        px(ctx, 10, 14, 4, 1, colObj.accent);
        px(ctx, 7, 18, 10, 1, colObj.accent);
      }
      // Trousers & boots
      px(ctx, 8, 20, 3, 2, "#2a2825");
      px(ctx, 13, 20, 3, 2, "#2a2825");
      px(ctx, 8, 22, 3, 2, outline);
      px(ctx, 13, 22, 3, 2, outline);
    }

    // --- 3. Head & Face ---
    px(ctx, 8, 6, 8, 8, skin);
    px(ctx, 7, 8, 1, 4, skin);
    px(ctx, 16, 8, 1, 4, skin);
    // Subtle chin outline
    px(ctx, 9, 14, 6, 1, skinShadow);

    // Forehead bangs
    px(ctx, 7, 5, 10, 3, hair.main);
    px(ctx, 8, 5, 4, 1, hair.hi);
    px(ctx, 7, 8, 2, 2, hair.main);
    px(ctx, 15, 8, 2, 2, hair.main);
    if (gender === "female") {
      // Soft side bangs framing face
      px(ctx, 7, 10, 1, 3, hair.main);
      px(ctx, 16, 10, 1, 3, hair.main);
      // Rosy blush
      px(ctx, 8, 11, 1, 1, "#f4979c");
      px(ctx, 15, 11, 1, 1, "#f4979c");
    }
    // Swordsman forehead scar
    if (role === "swordsman") {
      px(ctx, 9, 7, 2, 1, "#a82424");
    }

    // --- 4. Eyes & Expression ---
    if (headAcc === "blindfold") {
      px(ctx, 7, 9, 10, 2, "#181a20");
      px(ctx, 8, 9, 2, 1, "#334155");
    } else if (mood === "hurt") {
      // > < hurt eyes + sweat drop
      px(ctx, 9, 9, 2, 1, outline);
      px(ctx, 10, 10, 1, 1, outline);
      px(ctx, 13, 9, 2, 1, outline);
      px(ctx, 13, 10, 1, 1, outline);
      px(ctx, 16, 7, 1, 2, "#60a5fa"); // sweat drop
    } else {
      // Anime eyes (bigger for female)
      px(ctx, 9, 9, 2, 2, hair.eye);
      px(ctx, 13, 9, 2, 2, hair.eye);
      px(ctx, 9, 9, 1, 1, "#ffffff"); // eye shine
      px(ctx, 13, 9, 1, 1, "#ffffff");
      if (gender === "female") {
        px(ctx, 8, 9, 1, 1, outline); // eyelashes
        px(ctx, 15, 9, 1, 1, outline);
      }
    }

    // Mouth
    if (mood === "attack") {
      px(ctx, 11, 12, 2, 2, "#b5332a");
    } else if (mood === "hurt") {
      px(ctx, 11, 12, 2, 1, outline);
    } else {
      px(ctx, 11, 12, 2, 1, "#b56555");
    }

    // --- 5. Headwear Accessories ---
    if (headAcc === "bamboo_hat") {
      px(ctx, 3, 5, 18, 2, "#d4a84f");
      px(ctx, 5, 3, 14, 2, "#e8c468");
      px(ctx, 8, 2, 8, 1, "#c6922c");
      px(ctx, 4, 6, 16, 1, "#b5332a"); // red ribbon band
    } else if (headAcc === "scholar_cap") {
      px(ctx, 7, 3, 10, 3, "#1d3557");
      px(ctx, 9, 2, 6, 1, "#2b4c7e");
      px(ctx, 11, 4, 2, 1, "#f1cf7a"); // jade emblem
    } else if (headAcc === "fox_mask") {
      // Side-worn kitsune mask on head
      px(ctx, 13, 3, 5, 4, "#fffdf8");
      px(ctx, 13, 2, 1, 1, "#b5332a");
      px(ctx, 17, 2, 1, 1, "#b5332a");
      px(ctx, 14, 5, 1, 1, "#b5332a");
      px(ctx, 16, 5, 1, 1, "#b5332a");
    }

    // --- 6. Handheld Items (right side) ---
    if (item === "blade") {
      px(ctx, 18, 11, 1, 7, "#cbd5e1");
      px(ctx, 19, 10, 1, 6, "#f8fafc");
      px(ctx, 17, 17, 3, 1, "#c6922c");
      px(ctx, 18, 18, 1, 3, "#5a3a1e");
    } else if (item === "brush") {
      px(ctx, 18, 11, 2, 2, "#f8fafc");
      px(ctx, 19, 10, 1, 1, "#1e1c18"); // ink tip
      px(ctx, 18, 13, 1, 7, "#8a5a32");
    } else if (item === "abacus") {
      px(ctx, 17, 14, 5, 5, "#78350f");
      px(ctx, 18, 15, 3, 3, "#fef3c7");
      px(ctx, 18, 15, 1, 1, "#c6922c");
      px(ctx, 20, 16, 1, 1, "#c6922c");
      px(ctx, 19, 17, 1, 1, "#c6922c");
    } else if (item === "tea_staff") {
      px(ctx, 19, 9, 1, 12, "#8a5a32");
      px(ctx, 18, 8, 3, 2, "#22c55e");
      px(ctx, 19, 7, 1, 1, "#bbf7d0");
    } else if (item === "med_kit") {
      px(ctx, 17, 15, 5, 5, "#f8fafc");
      px(ctx, 18, 14, 3, 1, "#475569");
      px(ctx, 19, 16, 1, 3, "#dc2626");
      px(ctx, 18, 17, 3, 1, "#dc2626");
    }

    ctx.restore();
  }

  return { ROLES, COLORS, HEADS, ITEMS, drawAvatar };
})();
