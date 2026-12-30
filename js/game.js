/* =========================================================
   福爾摩沙風雲繪卷 — 遊戲核心邏輯 (374題庫・9關卡・成就裝備・戰績卡)
   ========================================================= */
(function() {
  const SAVE_KEY = "formosa_history_v3_save";
  const CFG = window.GAME_CONFIG;
  const AVA = window.AVATAR_ENGINE;
  const BOSS = window.BOSS_ART;
  const VFX = window.VFX_ENGINE;

  let ALL_QUESTIONS = [];

  // Persistent Player State
  let save = {
    registered: false,
    profile: { cls: "", seat: "", name: "" },
    avatar: { role: "swordsman", gender: "male", color: "tea", head: "default", item: "blade" },
    freeMode: false,
    cleared: {},         // { stageId: { stars: 3, bestAcc: 100 } }
    unlockedUlts: ["ult_default"],
    equippedUlt: "ult_default",
    unlockedEquips: [],
    equippedEquips: [],  // max 2
    unlockedCodex: [],
    wrongIds: []         // array of question ids missed
  };

  // Active Battle State
  let battle = null;

  // ==================== INIT & DATA LOADING ====================
  async function loadQuestionBank() {
    try {
      const resp = await fetch("data/questions.json");
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      ALL_QUESTIONS = data.questions || [];
    } catch (err) {
      if (window.FALLBACK_QUESTION_BANK && window.FALLBACK_QUESTION_BANK.questions) {
        ALL_QUESTIONS = window.FALLBACK_QUESTION_BANK.questions;
      } else {
        console.error("題庫載入失敗：", err);
        ALL_QUESTIONS = [];
      }
    }
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        save = Object.assign(save, parsed);
        save.profile = Object.assign({ cls: "", seat: "", name: "" }, parsed.profile || {});
        save.avatar = Object.assign({ role: "swordsman", gender: "male", color: "tea", head: "default", item: "blade" }, parsed.avatar || {});
      }
    } catch (e) {}
  }

  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
    if (id !== "screen-battle") VFX.stopAmbientBg();
    window.scrollTo(0, 0);
  }

  // ==================== SETUP / AVATAR CREATOR (ZERO FLASH) ====================
  function setupFieldValue(value, legacyDefault, confirmed) {
    // Older saves did not distinguish typed values from automatic defaults.
    return !confirmed && value === legacyDefault ? "" : (value || "");
  }

  function initSetupUI() {
    document.getElementById("inp-cls").value = setupFieldValue(save.profile.cls, "701班", save.profile.fieldsConfirmed);
    document.getElementById("inp-seat").value = setupFieldValue(save.profile.seat, "01號", save.profile.fieldsConfirmed);
    document.getElementById("inp-name").value = save.profile.name || "";

    // Build Role Chips once
    const roleWrap = document.getElementById("role-selector");
    roleWrap.innerHTML = "";
    AVA.ROLES.forEach(r => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "role-chip";
      btn.dataset.role = r.id;
      btn.innerHTML = `<canvas class="pixel-canvas role-thumb" width="48" height="48" data-role="${r.id}"></canvas><span>${r.short}</span>`;
      btn.addEventListener("click", () => {
        save.avatar.role = r.id;
        updateSetupPreviewInPlace();
      });
      roleWrap.appendChild(btn);
    });

    // Build Color Chips once
    const colWrap = document.getElementById("color-chips");
    colWrap.innerHTML = "";
    AVA.COLORS.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-chip";
      btn.dataset.color = c.id;
      btn.innerHTML = `<span class="color-dot" style="background:${c.main}"></span>${c.name}`;
      btn.addEventListener("click", () => {
        save.avatar.color = c.id;
        updateSetupPreviewInPlace();
      });
      colWrap.appendChild(btn);
    });

    // Build Headwear Chips once
    const headWrap = document.getElementById("head-chips");
    headWrap.innerHTML = "";
    AVA.HEADS.forEach(h => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-chip";
      btn.dataset.head = h.id;
      btn.textContent = h.name;
      btn.addEventListener("click", () => {
        save.avatar.head = h.id;
        updateSetupPreviewInPlace();
      });
      headWrap.appendChild(btn);
    });

    // Build Item Chips once
    const itemWrap = document.getElementById("item-chips");
    itemWrap.innerHTML = "";
    AVA.ITEMS.forEach(it => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-chip";
      btn.dataset.item = it.id;
      btn.textContent = it.name;
      btn.addEventListener("click", () => {
        save.avatar.item = it.id;
        updateSetupPreviewInPlace();
      });
      itemWrap.appendChild(btn);
    });

    // Gender buttons
    document.getElementById("btn-gender-male").onclick = () => {
      save.avatar.gender = "male";
      updateSetupPreviewInPlace();
    };
    document.getElementById("btn-gender-female").onclick = () => {
      save.avatar.gender = "female";
      updateSetupPreviewInPlace();
    };

    // Confirm button
    document.getElementById("btn-setup-confirm").onclick = () => {
      save.profile.cls = document.getElementById("inp-cls").value.trim();
      save.profile.seat = document.getElementById("inp-seat").value.trim();
      save.profile.fieldsConfirmed = true;
      save.profile.name = document.getElementById("inp-name").value.trim() || "時空旅人";
      save.registered = true;
      writeSave();
      renderWorldMap();
      showScreen("screen-map");
    };

    updateSetupPreviewInPlace();
  }

  function updateSetupPreviewInPlace() {
    // Redraw main preview canvas in place (no DOM rebuild, zero flashing)
    const mainCanvas = document.getElementById("setup-avatar-canvas");
    AVA.drawAvatar(mainCanvas, save.avatar, "normal");

    const roleObj = AVA.ROLES.find(r => r.id === save.avatar.role) || AVA.ROLES[0];
    document.getElementById("setup-role-name").textContent = roleObj.name + (save.avatar.gender === "female" ? "（女）" : "（男）");

    // Update gender active state
    document.getElementById("btn-gender-male").classList.toggle("active", save.avatar.gender === "male");
    document.getElementById("btn-gender-female").classList.toggle("active", save.avatar.gender === "female");

    // Update role thumbs in place so gender change reflects immediately
    document.querySelectorAll(".role-chip").forEach(btn => {
      const rId = btn.dataset.role;
      btn.classList.toggle("active", rId === save.avatar.role);
      const c = btn.querySelector("canvas");
      const rDef = AVA.ROLES.find(x => x.id === rId);
      AVA.drawAvatar(c, {
        role: rId,
        gender: save.avatar.gender,
        color: rDef.defaultColor,
        head: rDef.defaultHead,
        item: rDef.defaultItem
      }, "normal");
    });

    document.querySelectorAll("#color-chips .opt-chip").forEach(b => b.classList.toggle("active", b.dataset.color === save.avatar.color));
    document.querySelectorAll("#head-chips .opt-chip").forEach(b => b.classList.toggle("active", b.dataset.head === save.avatar.head));
    document.querySelectorAll("#item-chips .opt-chip").forEach(b => b.classList.toggle("active", b.dataset.item === save.avatar.item));
  }

  // ==================== WORLD MAP ====================
  function isStageUnlocked(idx) {
    if (save.freeMode || idx === 0) return true;
    const prevId = CFG.STAGES[idx - 1].id;
    return !!save.cleared[prevId];
  }

  function renderWorldMap() {
    const miniCanvas = document.getElementById("map-avatar-canvas");
    AVA.drawAvatar(miniCanvas, save.avatar, "normal");

    document.getElementById("map-player-name").textContent =
      [save.profile.cls, save.profile.seat, save.profile.name].filter(Boolean).join(" ");

    const ult = CFG.ULTIMATES.find(u => u.id === save.equippedUlt) || CFG.ULTIMATES[0];
    document.getElementById("map-player-sub").textContent =
      `裝備奧義：【${ult.name}】｜裝備 ${save.equippedEquips.length}/2`;

    document.getElementById("wrong-count-badge").textContent = save.wrongIds.length;
    document.getElementById("chk-free-mode").checked = !!save.freeMode;
    document.getElementById("btn-mute").textContent = VFX.isMuted() ? "🔇" : "🔊";

    const listEl = document.getElementById("stage-list");
    listEl.innerHTML = "";

    let lastChap = null;
    CFG.STAGES.forEach((st, idx) => {
      if (st.chapter !== lastChap) {
        lastChap = st.chapter;
        const div = document.createElement("div");
        div.className = "chapter-divider";
        div.textContent = st.chapter === 5 ? "第五課：清帝國時期的農商發展"
          : st.chapter === 6 ? "第六課：清帝國時期的社會與文化"
          : "段考終局試煉（第五、六課全範圍）";
        listEl.appendChild(div);
      }

      const unlocked = isStageUnlocked(idx);
      const rec = save.cleared[st.id];
      const stars = rec ? "⭐".repeat(rec.stars) + "☆".repeat(3 - rec.stars) : "☆☆☆";

      const card = document.createElement("button");
      card.type = "button";
      card.disabled = !unlocked;
      card.className = "stage-card"
        + (st.isSummary ? " boss-summary" : "")
        + (st.isFinal ? " final-exam" : "")
        + (!unlocked ? " locked" : "");

      card.innerHTML = `
        <span class="stage-badge">${st.code}</span>
        <span class="stage-body">
          <span class="stage-name">${unlocked ? "" : "🔒 "}${st.name}</span>
          <span class="stage-desc">魔王：${st.bossName}｜${st.desc}</span>
        </span>
        <span class="stage-meta">
          <span class="q-count-pill">${st.qCount} 題</span>
          <span style="font-size:0.82rem;">${stars}</span>
        </span>
      `;

      if (unlocked) {
        card.addEventListener("click", () => startBattle(st, false));
      }
      listEl.appendChild(card);
    });
  }

  // ==================== SMART QUESTION PICKER ====================
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function prepareQuestion(rawQ) {
    // Shuffle options and remap answer index
    const indexed = rawQ.options.map((text, idx) => ({ text, originalIndex: idx }));
    const mixed = shuffle(indexed);
    // Replace all parenthesized option labels in one pass, including distractors.
    const letters = "ABCD";
    const explain = (rawQ.explain || "請複習課本對應重點。").replace(
      /([（(])([A-D])([）)])/g,
      (match, left, letter, right) => {
        const index = mixed.findIndex(option => option.originalIndex === letters.indexOf(letter));
        return index < 0 ? match : left + letters[index] + right;
      }
    );
    return {
      id: rawQ.id,
      stage: rawQ.stage,
      passage: rawQ.passage || "",
      question: rawQ.question,
      options: mixed.map(m => m.text),
      answer: mixed.findIndex(m => m.originalIndex === rawQ.answer),
      explain
    };
  }

  function pickQuestionsForStage(stageCfg) {
    const pool = ALL_QUESTIONS.filter(q => stageCfg.pools.includes(q.stage));
    const wrongSet = new Set(save.wrongIds);
    const missedInPool = shuffle(pool.filter(q => wrongSet.has(q.id)));
    const freshInPool = shuffle(pool.filter(q => !wrongSet.has(q.id)));
    const combined = missedInPool.concat(freshInPool);
    const selected = combined.slice(0, Math.min(stageCfg.qCount, combined.length));
    return selected.map(prepareQuestion);
  }

  // ==================== BATTLE SYSTEM ====================
  function hasEquip(effectName) {
    return save.equippedEquips.some(eqId => {
      const eq = CFG.EQUIPMENT.find(e => e.id === eqId);
      return eq && eq.effect === effectName;
    });
  }

  function startBattle(stageCfg, isBootcamp) {
    let qs = [];
    if (isBootcamp) {
      const wrongSet = new Set(save.wrongIds);
      const pool = shuffle(ALL_QUESTIONS.filter(q => wrongSet.has(q.id))).slice(0, 10);
      if (pool.length === 0) {
        alert("目前沒有答錯的題目紀錄，太強了！直接去挑戰關卡吧！");
        return;
      }
      qs = pool.map(prepareQuestion);
    } else {
      qs = pickQuestionsForStage(stageCfg);
    }

    if (qs.length === 0) {
      alert("題庫尚未載入或該關卡暫無題目。");
      return;
    }

    const maxHp = 3 + (hasEquip("maxHp") ? 1 : 0);
    battle = {
      stage: stageCfg,
      isBootcamp: !!isBootcamp,
      questions: qs,
      qIndex: 0,
      revengeMode: false,
      revengeQueue: [],
      missedThisRun: [],
      maxHp: maxHp,
      hp: maxHp,
      bossHp: 100,
      combo: 0,
      maxCombo: 0,
      ultGauge: 0,
      correctCount: 0,
      totalAnswered: 0,
      items: {
        elim: 1 + (hasEquip("extraElim") ? 1 : 0),
        hint: 1 + (hasEquip("extraHint") ? 1 : 0),
        heal: 1 + (hasEquip("extraHeal") ? 1 : 0)
      },
      shieldsDone: {},
      shieldActive: false,
      answeredCurrent: false,
      startTime: Date.now()
    };

    showScreen("screen-battle");
    VFX.startAmbientBg(document.getElementById("battle-bg-canvas"));
    updateBattleHUD("normal");
    renderCurrentQuestion();
  }

  function updateBattleHUD(avatarExpr) {
    const st = battle.stage;
    const phase = battle.shieldActive ? 2 : (battle.bossHp <= 35 ? 3 : 1);

    document.getElementById("boss-name-label").textContent =
      battle.revengeMode ? `【錯題復仇戰】殘存漏洞` : `${st.bossName}・${st.bossTitle}`;
    document.getElementById("boss-hp-text").textContent = `${Math.max(0, Math.ceil(battle.bossHp))}%`;
    document.getElementById("boss-hp-fill").style.width = `${Math.max(0, battle.bossHp)}%`;
    setTimeout(() => {
      const trail = document.getElementById("boss-hp-trail");
      if (trail) trail.style.width = `${Math.max(0, battle.bossHp)}%`;
    }, 260);

    const bossWrap = document.getElementById("boss-svg-wrap");
    bossWrap.innerHTML = BOSS.renderBossSVG(st.id, phase);
    bossWrap.classList.toggle("boss-shielded", !!battle.shieldActive);

    AVA.drawAvatar(document.getElementById("battle-avatar-canvas"), save.avatar, avatarExpr || "normal");

    document.getElementById("battle-player-tag").textContent = `${save.profile.name}`;
    document.getElementById("battle-hearts").textContent =
      "❤️".repeat(Math.max(0, battle.hp)) + "🖤".repeat(Math.max(0, battle.maxHp - battle.hp));
    document.getElementById("ult-bar-fill").style.width = `${Math.min(100, battle.ultGauge)}%`;
    document.getElementById("combo-badge").textContent =
      battle.combo > 1 ? `🔥 Combo x${battle.combo}` : "";

    document.getElementById("btn-item-elim").textContent = `✂️ 刪去法 (${battle.items.elim})`;
    document.getElementById("btn-item-hint").textContent = `📖 筆記 (${battle.items.hint})`;
    document.getElementById("btn-item-heal").textContent = `🍵 回氣 (${battle.items.heal})`;

    document.getElementById("btn-item-elim").disabled = battle.items.elim <= 0 || battle.answeredCurrent || battle.shieldActive;
    document.getElementById("btn-item-hint").disabled = battle.items.hint <= 0 || battle.answeredCurrent || battle.shieldActive;
    document.getElementById("btn-item-heal").disabled = battle.items.heal <= 0 || battle.hp >= battle.maxHp || battle.shieldActive;
  }

  function renderCurrentQuestion() {
    battle.answeredCurrent = false;
    document.getElementById("shield-area").style.display = "none";
    document.getElementById("question-area").style.display = "block";
    document.getElementById("explain-box").style.display = "none";
    document.getElementById("btn-next-q").style.display = "none";

    // Check Shield Break trigger (only in normal battle)
    if (!battle.revengeMode && !battle.isBootcamp && battle.stage.shields && battle.stage.shields.length > 0) {
      const hpRatio = battle.bossHp / 100;
      for (let i = 0; i < battle.stage.shields.length; i++) {
        const sh = battle.stage.shields[i];
        if (!battle.shieldsDone[i] && hpRatio <= sh.triggerAtRatio && battle.qIndex > 0) {
          battle.shieldsDone[i] = true;
          triggerShieldBreak(sh);
          return;
        }
      }
    }

    const qList = battle.revengeMode ? battle.revengeQueue : battle.questions;
    const q = qList[battle.qIndex];

    document.getElementById("q-progress").textContent = battle.revengeMode
      ? `⚡ 錯題復仇戰 ${battle.qIndex + 1} / ${qList.length}`
      : `第 ${battle.qIndex + 1} / ${qList.length} 題`;
    document.getElementById("q-stage-tag").textContent = `單元：${q.stage}`;

    const passEl = document.getElementById("q-passage");
    if (q.passage) {
      passEl.style.display = "block";
      passEl.textContent = q.passage;
    } else {
      passEl.style.display = "none";
    }

    document.getElementById("q-text").textContent = q.question;

    const optsEl = document.getElementById("options-list");
    optsEl.innerHTML = "";
    const letters = ["A", "B", "C", "D"];
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.dataset.idx = idx;
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${optText}</span>`;
      btn.addEventListener("click", () => handleAnswer(idx));
      optsEl.appendChild(btn);
    });

    updateBattleHUD("normal");
  }

  function spawnFloatingDmg(text) {
    const arena = document.getElementById("battle-arena");
    const el = document.createElement("div");
    el.className = "dmg-float";
    el.textContent = text;
    arena.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function triggerCutIn(ultObj) {
    const overlay = document.getElementById("cutin-overlay");
    document.getElementById("cutin-title").textContent = `奧義・${ultObj.name}！`;
    document.getElementById("cutin-sub").textContent = `${save.profile.name} 覺醒連擊爆發！`;
    AVA.drawAvatar(document.getElementById("cutin-avatar-canvas"), save.avatar, "attack");
    overlay.classList.add("show");
    setTimeout(() => overlay.classList.remove("show"), 950);
  }

  function handleAnswer(pickedIdx) {
    if (battle.answeredCurrent) return;
    battle.answeredCurrent = true;

    const qList = battle.revengeMode ? battle.revengeQueue : battle.questions;
    const q = qList[battle.qIndex];
    const isCorrect = pickedIdx === q.answer;

    document.querySelectorAll("#options-list .opt-btn").forEach(btn => {
      btn.disabled = true;
      const bIdx = Number(btn.dataset.idx);
      if (bIdx === q.answer) btn.classList.add("correct");
      else if (bIdx === pickedIdx && !isCorrect) btn.classList.add("wrong");
    });

    const expBox = document.getElementById("explain-box");
    expBox.style.display = "block";

    if (isCorrect) {
      if (!battle.revengeMode) {
        battle.correctCount++;
        battle.totalAnswered++;
      } else {
        // Remove from permanent wrongIds once conquered in revenge or bootcamp
        save.wrongIds = save.wrongIds.filter(id => id !== q.id);
        writeSave();
      }
      if (battle.isBootcamp) {
        save.wrongIds = save.wrongIds.filter(id => id !== q.id);
        writeSave();
      }

      battle.combo++;
      if (battle.combo > battle.maxCombo) battle.maxCombo = battle.combo;

      const chargeStep = hasEquip("ultCharge") ? 48 : 34;
      battle.ultGauge = Math.min(100, battle.ultGauge + chargeStep);

      // Proportional boss HP reduction so player finishes all questions
      const stepHp = 100 / battle.questions.length;
      if (!battle.revengeMode) {
        battle.bossHp = Math.max(0, battle.bossHp - stepHp);
      }

      const damageText = battle.revengeMode ? "復仇答對！" : `−${Number(stepHp.toFixed(1))}% HP`;
      const ultReady = battle.ultGauge >= 100;
      const ultObj = CFG.ULTIMATES.find(u => u.id === save.equippedUlt) || CFG.ULTIMATES[0];

      const arena = document.getElementById("battle-arena");
      const bossWrap = document.getElementById("boss-svg-wrap");
      const avaWrap = document.getElementById("battle-avatar-wrap");

      avaWrap.classList.add("atk-lunge");
      bossWrap.classList.add("boss-hit");
      arena.classList.add("arena-shake");
      setTimeout(() => {
        avaWrap.classList.remove("atk-lunge");
        bossWrap.classList.remove("boss-hit");
        arena.classList.remove("arena-shake");
      }, 320);

      if (ultReady) {
        battle.ultGauge = 0;
        VFX.playSFX("ult");
        triggerCutIn(ultObj);
        VFX.playAttackVFX(document.getElementById("battle-vfx-canvas"), ultObj.style, ultObj.color);
        spawnFloatingDmg(`奧義！${damageText}`);
      } else {
        VFX.playSFX("hit");
        VFX.playAttackVFX(document.getElementById("battle-vfx-canvas"), "slash", "#f1cf7a");
        spawnFloatingDmg(damageText);
      }

      expBox.className = "explain-box";
      expBox.innerHTML = `<strong>✅ 答對了！</strong> ${q.explain}`;
      updateBattleHUD("attack");
    } else {
      if (!battle.revengeMode) {
        battle.totalAnswered++;
        if (!battle.missedThisRun.some(m => m.id === q.id)) {
          battle.missedThisRun.push(q);
        }
      }
      if (!save.wrongIds.includes(q.id)) {
        save.wrongIds.push(q.id);
        writeSave();
      }
      battle.combo = 0;
      VFX.playSFX("wrong");

      const dodged = hasEquip("dodgeDmg") && Math.random() < 0.35;
      if (!dodged) battle.hp = Math.max(0, battle.hp - 1);

      const avaWrap = document.getElementById("battle-avatar-wrap");
      avaWrap.classList.add("hurt-shake");
      setTimeout(() => avaWrap.classList.remove("hurt-shake"), 300);

      expBox.className = "explain-box is-wrong";
      expBox.innerHTML = `<strong>❌ 答錯了！${dodged ? "（滬尾醫藥箱發動：免扣血！）" : ""}</strong><br>${q.explain}`;
      updateBattleHUD("hurt");

      if (battle.hp <= 0) {
        document.getElementById("btn-next-q").style.display = "none";
        expBox.innerHTML += `
          <div style="margin-top:10px;display:flex;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="btn-revive-tea">🍵 飲茶再戰（回復2❤️繼續）</button>
            <button type="button" class="btn btn-sm" id="btn-retreat-map">撤退回地圖</button>
          </div>`;
        document.getElementById("btn-revive-tea").onclick = () => {
          battle.hp = Math.min(battle.maxHp, 2);
          advanceBattle();
        };
        document.getElementById("btn-retreat-map").onclick = () => {
          renderWorldMap();
          showScreen("screen-map");
        };
        return;
      }
    }

    const nextBtn = document.getElementById("btn-next-q");
    nextBtn.style.display = "inline-flex";
    nextBtn.textContent = (battle.qIndex + 1 >= qList.length) ? "完成本階段 ➔" : "下一題 ➔";
  }

  function advanceBattle() {
    const qList = battle.revengeMode ? battle.revengeQueue : battle.questions;
    if (battle.qIndex + 1 < qList.length) {
      battle.qIndex++;
      renderCurrentQuestion();
      return;
    }

    // End of main questions -> check Revenge Round (skip in bootcamp)
    if (!battle.revengeMode && !battle.isBootcamp && battle.missedThisRun.length > 0) {
      battle.revengeMode = true;
      // Start from the bank so labels are remapped only once per shuffle.
      const bankById = new Map(ALL_QUESTIONS.map(q => [q.id, q]));
      battle.revengeQueue = battle.missedThisRun.map(q => prepareQuestion(bankById.get(q.id)));
      battle.qIndex = 0;
      alert(`🔥 觸發【錯題復仇戰】！將剛才答錯的 ${battle.revengeQueue.length} 題再戰一次，全對即可補滿星等！`);
      renderCurrentQuestion();
      return;
    }

    finishBattleVictory();
  }

  // ==================== SHIELD BREAK MINI-GAMES ====================
  function triggerShieldBreak(shieldCfg) {
    battle.shieldActive = true;
    updateBattleHUD("normal");
    document.getElementById("question-area").style.display = "none";
    const shArea = document.getElementById("shield-area");
    shArea.style.display = "block";

    if (shieldCfg.type === "timeline") {
      const puz = CFG.TIMELINE_PUZZLES[shieldCfg.puzzleIndex || 0];
      let curItems = shuffle(puz.items);

      function drawTimeline() {
        shArea.innerHTML = `
          <div class="shield-panel">
            <div style="font-weight:900;color:var(--vermilion);margin-bottom:4px;">🛡️ 魔王開啟【時空錯亂護盾】！</div>
            <div style="font-size:0.84rem;margin-bottom:10px;">${puz.title}（點擊上下箭頭調整順序）</div>
            <div id="tl-list"></div>
            <button type="button" class="btn btn-gold btn-block" id="btn-check-tl">⚡ 啟動時空修復破盾</button>
            <div id="tl-msg" style="font-size:0.82rem;margin-top:6px;color:var(--vermilion);font-weight:700;"></div>
          </div>
        `;
        const listEl = document.getElementById("tl-list");
        curItems.forEach((it, i) => {
          const row = document.createElement("div");
          row.className = "timeline-item" + (it.locked ? " locked-ok" : "");
          row.innerHTML = `
            <span style="font-weight:900;color:var(--indigo);width:20px;">${i + 1}.</span>
            <span style="flex:1;">${it.text}</span>
            <div class="timeline-controls">
              <button type="button" class="mini-arrow" data-dir="-1" data-i="${i}">▲</button>
              <button type="button" class="mini-arrow" data-dir="1" data-i="${i}">▼</button>
            </div>
          `;
          listEl.appendChild(row);
        });
        listEl.querySelectorAll(".mini-arrow").forEach(b => {
          b.onclick = () => {
            const idx = Number(b.dataset.i);
            const dir = Number(b.dataset.dir);
            const target = idx + dir;
            if (target < 0 || target >= curItems.length) return;
            [curItems[idx], curItems[target]] = [curItems[target], curItems[idx]];
            drawTimeline();
          };
        });
        document.getElementById("btn-check-tl").onclick = () => {
          let allOk = true;
          curItems.forEach((it, i) => {
            if (it.order === i + 1) it.locked = true;
            else { it.locked = false; allOk = false; }
          });
          if (allOk) {
            VFX.playSFX("shield_break");
            VFX.playAttackVFX(document.getElementById("battle-vfx-canvas"), "grand", "#f1cf7a");
            spawnFloatingDmg("護盾擊碎！");
            battle.shieldActive = false;
            renderCurrentQuestion();
          } else {
            VFX.playSFX("wrong");
            drawTimeline();
            document.getElementById("tl-msg").textContent = "綠色項目已鎖定正確位置，請再微調其餘項目的時間順序！";
          }
        };
      }
      drawTimeline();
    } else {
      const puz = CFG.CLASSIFY_PUZZLES[shieldCfg.puzzleIndex || 0];
      const picks = new Array(puz.items.length).fill(null);

      function drawClassify() {
        shArea.innerHTML = `
          <div class="shield-panel">
            <div style="font-weight:900;color:var(--vermilion);margin-bottom:4px;">🛡️ 魔王開啟【史料迷霧護盾】！</div>
            <div style="font-size:0.84rem;margin-bottom:10px;">${puz.title}</div>
            <div id="cls-list"></div>
            <button type="button" class="btn btn-gold btn-block" id="btn-check-cls">⚡ 鑑定史料擊碎護盾</button>
            <div id="cls-msg" style="font-size:0.82rem;margin-top:6px;color:var(--vermilion);font-weight:700;"></div>
          </div>
        `;
        const listEl = document.getElementById("cls-list");
        puz.items.forEach((it, i) => {
          const row = document.createElement("div");
          row.className = "classify-row";
          row.innerHTML = `
            <span style="flex:1;">${it.text}</span>
            <div class="classify-btns">
              <button type="button" class="cls-btn ${picks[i]==="A"?"picked":""}" data-i="${i}" data-v="A">${puz.catA}</button>
              <button type="button" class="cls-btn ${picks[i]==="B"?"picked":""}" data-i="${i}" data-v="B">${puz.catB}</button>
            </div>
          `;
          listEl.appendChild(row);
        });
        listEl.querySelectorAll(".cls-btn").forEach(b => {
          b.onclick = () => {
            picks[Number(b.dataset.i)] = b.dataset.v;
            drawClassify();
          };
        });
        document.getElementById("btn-check-cls").onclick = () => {
          if (picks.some(p => !p)) {
            document.getElementById("cls-msg").textContent = "請先將全部 4 則史料分類完畢！";
            return;
          }
          const wrongIdx = [];
          puz.items.forEach((it, i) => { if (picks[i] !== it.ans) wrongIdx.push(i + 1); });
          if (wrongIdx.length === 0) {
            VFX.playSFX("shield_break");
            VFX.playAttackVFX(document.getElementById("battle-vfx-canvas"), "holy", "#facc15");
            spawnFloatingDmg("護盾擊碎！");
            battle.shieldActive = false;
            renderCurrentQuestion();
          } else {
            VFX.playSFX("wrong");
            document.getElementById("cls-msg").textContent = `第 ${wrongIdx.join("、")} 題分類有誤，請再檢查一次！`;
          }
        };
      }
      drawClassify();
    }
  }

  // ==================== VICTORY & REPORT CARD ====================
  function finishBattleVictory() {
    VFX.playSFX("win");
    battle.bossHp = 0;

    const acc = battle.totalAnswered > 0 ? Math.round((battle.correctCount / battle.totalAnswered) * 100) : 100;
    let stars = acc >= 90 ? 3 : (acc >= 70 ? 2 : 1);
    if (battle.revengeMode && stars < 3) stars = Math.min(3, stars + 1);

    const elapsedSec = Math.max(1, Math.round((Date.now() - battle.startTime) / 1000));
    const min = Math.floor(elapsedSec / 60);
    const sec = elapsedSec % 60;
    const timeStr = `${min}分${String(sec).padStart(2, "0")}秒`;

    const now = new Date();
    const stamp = `${now.getFullYear()}/${String(now.getMonth()+1).padStart(2,"0")}/${String(now.getDate()).padStart(2,"0")} ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;

    const newRewards = [];
    if (!battle.isBootcamp) {
      const st = battle.stage;
      const prev = save.cleared[st.id];
      if (!prev || stars > prev.stars) {
        save.cleared[st.id] = { stars, bestAcc: Math.max(acc, prev ? prev.bestAcc : 0) };
      }
      if (st.unlockUlt && !save.unlockedUlts.includes(st.unlockUlt)) {
        save.unlockedUlts.push(st.unlockUlt);
        save.equippedUlt = st.unlockUlt;
        const uObj = CFG.ULTIMATES.find(u => u.id === st.unlockUlt);
        if (uObj) newRewards.push(`✨ 領悟新奧義：【${uObj.name}】`);
      }
      if (st.dropEquip && !save.unlockedEquips.includes(st.dropEquip)) {
        save.unlockedEquips.push(st.dropEquip);
        const eObj = CFG.EQUIPMENT.find(e => e.id === st.dropEquip);
        if (eObj) newRewards.push(`🎁 獲得裝備：${eObj.icon} ${eObj.name}`);
      }
      if (st.unlockCodex && !save.unlockedCodex.includes(st.unlockCodex)) {
        save.unlockedCodex.push(st.unlockCodex);
        const cObj = CFG.CODEX.find(c => c.id === st.unlockCodex);
        if (cObj) newRewards.push(`📖 解鎖圖鑑：《${cObj.name}》`);
      }
      writeSave();
    }

    // Achievements Badges
    const badges = [];
    if (battle.hp === battle.maxHp) badges.push("🛡️ 無傷討伐");
    if (battle.hp === 1) badges.push("🔥 絕地反殺");
    if (battle.revengeMode) badges.push("⚔️ 錯題復仇者");
    if (battle.maxCombo >= 5) badges.push("⚡ 連擊大師");
    if (acc === 100) badges.push("💯 滿分狀元");
    if (badges.length === 0) badges.push("📜 勇闖福爾摩沙");

    // Populate Report Card
    AVA.drawAvatar(document.getElementById("res-avatar-canvas"), save.avatar, "attack");
    document.getElementById("res-stage-name").textContent = battle.isBootcamp ? "錯題特訓營" : battle.stage.name;
    document.getElementById("res-player-id").textContent = [save.profile.cls, save.profile.seat, save.profile.name].filter(Boolean).join(" ");
    document.getElementById("res-stars").textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    document.getElementById("res-title").textContent = `【${battle.isBootcamp ? "盲點剋星" : battle.stage.titleReward}】`;
    document.getElementById("res-acc").textContent = `${acc}%（${battle.correctCount}/${battle.totalAnswered}）`;
    document.getElementById("res-combo").textContent = `Combo x${battle.maxCombo}`;
    document.getElementById("res-time").textContent = timeStr;
    document.getElementById("res-stamp").textContent = stamp;

    const badgeWrap = document.getElementById("res-badges");
    badgeWrap.innerHTML = badges.map(b => `<span class="ach-badge">${b}</span>`).join("");

    const rewWrap = document.getElementById("res-rewards");
    if (newRewards.length > 0) {
      rewWrap.style.display = "block";
      rewWrap.innerHTML = `<strong>🎉 本場解鎖獎勵：</strong><br>` + newRewards.join("<br>");
    } else {
      rewWrap.style.display = "none";
    }

    document.getElementById("btn-res-replay").onclick = () => startBattle(battle.stage, battle.isBootcamp);
    document.getElementById("btn-res-map").onclick = () => {
      renderWorldMap();
      showScreen("screen-map");
    };

    showScreen("screen-result");
  }

  // ==================== ITEMS & MODALS ====================
  function bindBattleControls() {
    document.getElementById("btn-next-q").onclick = advanceBattle;
    document.getElementById("btn-battle-exit").onclick = () => {
      if (confirm("確定要離開目前戰鬥返回世界地圖嗎？")) {
        renderWorldMap();
        showScreen("screen-map");
      }
    };

    document.getElementById("btn-item-elim").onclick = () => {
      if (battle.items.elim <= 0 || battle.answeredCurrent || battle.shieldActive) return;
      const qList = battle.revengeMode ? battle.revengeQueue : battle.questions;
      const q = qList[battle.qIndex];
      const wrongBtns = Array.from(document.querySelectorAll("#options-list .opt-btn"))
        .filter(b => Number(b.dataset.idx) !== q.answer && !b.classList.contains("eliminated"));
      shuffle(wrongBtns).slice(0, 2).forEach(b => b.classList.add("eliminated"));
      battle.items.elim--;
      updateBattleHUD("normal");
    };

    document.getElementById("btn-item-hint").onclick = () => {
      if (battle.items.hint <= 0 || battle.answeredCurrent || battle.shieldActive) return;
      const qList = battle.revengeMode ? battle.revengeQueue : battle.questions;
      const q = qList[battle.qIndex];
      battle.items.hint--;
      const expBox = document.getElementById("explain-box");
      expBox.style.display = "block";
      expBox.className = "explain-box";
      expBox.innerHTML = `<strong>📖 手札提示：</strong>${q.explain}`;
      updateBattleHUD("normal");
    };

    document.getElementById("btn-item-heal").onclick = () => {
      if (battle.items.heal <= 0 || battle.hp >= battle.maxHp || battle.shieldActive) return;
      battle.items.heal--;
      battle.hp = Math.min(battle.maxHp, battle.hp + 1);
      VFX.playSFX("shield_break");
      updateBattleHUD("normal");
    };
  }

  let modalReturnFocus = null;

  function openModal(title, htmlContent) {
    const backdrop = document.getElementById("modal-backdrop");
    if (!backdrop.classList.contains("open")) modalReturnFocus = document.activeElement;
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = htmlContent;
    backdrop.classList.add("open");
    document.getElementById("btn-modal-close").focus();
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.remove("open");
    if (modalReturnFocus && modalReturnFocus.isConnected) modalReturnFocus.focus();
    modalReturnFocus = null;
  }

  document.addEventListener("keydown", event => {
    const backdrop = document.getElementById("modal-backdrop");
    if (!backdrop.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
    } else if (event.key === "Tab") {
      const controls = Array.from(backdrop.querySelectorAll("button:not(:disabled), a[href], input:not(:disabled), [tabindex='0']"));
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  function openLoadoutModal() {
    let html = `<h4 class="serif" style="margin:0 0 8px;color:var(--indigo);">⚡ 選擇出戰奧義（過關解鎖）</h4>`;
    CFG.ULTIMATES.forEach(u => {
      const unlocked = save.unlockedUlts.includes(u.id);
      const eq = save.equippedUlt === u.id;
      html += `
        <div class="equip-item ${eq ? "equipped" : ""} ${!unlocked ? "locked" : ""}">
          <div>
            <strong>${unlocked ? "✨" : "🔒"} ${u.name}</strong>
            <div style="font-size:0.78rem;color:var(--ink-muted);">${u.desc}</div>
          </div>
          ${unlocked ? `<button type="button" class="btn btn-sm ${eq ? "btn-primary" : ""}" data-ult="${u.id}">${eq ? "裝備中" : "裝備"}</button>` : `<span style="font-size:0.75rem;">未解鎖</span>`}
        </div>`;
    });

    html += `<h4 class="serif" style="margin:14px 0 8px;color:var(--indigo);">🎒 歷史裝備（最多同時配戴 2 件）</h4>`;
    CFG.EQUIPMENT.forEach(e => {
      const unlocked = save.unlockedEquips.includes(e.id);
      const eq = save.equippedEquips.includes(e.id);
      html += `
        <div class="equip-item ${eq ? "equipped" : ""} ${!unlocked ? "locked" : ""}">
          <div>
            <strong>${unlocked ? e.icon : "🔒"} ${e.name}</strong>
            <div style="font-size:0.78rem;color:var(--ink-muted);">${e.desc}</div>
          </div>
          ${unlocked ? `<button type="button" class="btn btn-sm ${eq ? "btn-primary" : ""}" data-eq="${e.id}">${eq ? "卸下" : "配戴"}</button>` : `<span style="font-size:0.75rem;">過關掉落</span>`}
        </div>`;
    });

    openModal("奧義與裝備整備", html);
    document.querySelectorAll("[data-ult]").forEach(btn => {
      btn.onclick = () => {
        save.equippedUlt = btn.dataset.ult;
        writeSave();
        openLoadoutModal();
        renderWorldMap();
      };
    });
    document.querySelectorAll("[data-eq]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.eq;
        if (save.equippedEquips.includes(id)) {
          save.equippedEquips = save.equippedEquips.filter(x => x !== id);
        } else {
          if (save.equippedEquips.length >= 2) save.equippedEquips.shift();
          save.equippedEquips.push(id);
        }
        writeSave();
        openLoadoutModal();
        renderWorldMap();
      };
    });
  }

  function openStudyNotesModal() {
    const keys = ["5-1", "5-2", "5-3", "6-1", "6-2", "6-3"];
    let html = `<div class="chip-list" style="margin-bottom:10px;">` +
      keys.map(k => `<button type="button" class="opt-chip" data-note="${k}">${k}</button>`).join("") +
      `</div><div id="note-content"></div>`;
    openModal("📖 考前手札速覽（第5、6課）", html);

    function showNote(k) {
      document.getElementById("note-content").innerHTML = CFG.STUDY_NOTES[k] || "";
      document.querySelectorAll("[data-note]").forEach(b => b.classList.toggle("active", b.dataset.note === k));
    }
    document.querySelectorAll("[data-note]").forEach(b => b.onclick = () => showNote(b.dataset.note));
    showNote("5-1");
  }

  function openCodexModal() {
    const cards = CFG.CODEX.map(c => {
      const ok = save.unlockedCodex.includes(c.id);
      return ok
        ? `<div class="codex-card"><strong style="color:var(--indigo);">${c.name}</strong><div style="font-size:0.7rem;color:var(--vermilion);">${c.era}</div><p style="margin:4px 0 0;">${c.text}</p></div>`
        : `<div class="codex-card locked">🔒<br>通關解鎖</div>`;
    }).join("");
    openModal(`🏛️ 歷史典藏圖鑑（${save.unlockedCodex.length}/${CFG.CODEX.length}）`, `<div class="codex-grid">${cards}</div>`);
  }

  // ==================== BOOTSTRAP ====================
  window.addEventListener("DOMContentLoaded", async () => {
    loadSave();
    document.getElementById("course-subtitle").textContent = CFG.COURSE_CHAPTERS.join(" × ");
    await loadQuestionBank();
    initSetupUI();
    bindBattleControls();

    document.getElementById("btn-modal-close").onclick = closeModal;
    document.getElementById("modal-backdrop").onclick = e => {
      if (e.target.id === "modal-backdrop") closeModal();
    };

    document.getElementById("btn-edit-profile").onclick = () => {
      initSetupUI();
      showScreen("screen-setup");
    };
    document.getElementById("btn-mute").onclick = () => {
      VFX.setMuted(!VFX.isMuted());
      document.getElementById("btn-mute").textContent = VFX.isMuted() ? "🔇" : "🔊";
    };
    document.getElementById("chk-free-mode").onchange = e => {
      save.freeMode = e.target.checked;
      writeSave();
      renderWorldMap();
    };
    document.getElementById("btn-open-loadout").onclick = openLoadoutModal;
    document.getElementById("btn-open-notes").onclick = openStudyNotesModal;
    document.getElementById("btn-open-codex").onclick = openCodexModal;
    document.getElementById("btn-open-bootcamp").onclick = () => {
      startBattle({
        id: "5-all", name: "錯題特訓營", bossName: "記憶盲點幻影", bossTitle: "答錯題目集中特訓",
        qCount: 10, pools: [], shields: [], titleReward: "盲點剋星"
      }, true);
    };

    if (save.registered) {
      renderWorldMap();
      showScreen("screen-map");
    } else {
      showScreen("screen-setup");
    }
  });
})();
