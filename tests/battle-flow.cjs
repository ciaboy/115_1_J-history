const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor() {
    this.children = [];
    this.dataset = {};
    this.style = {};
    const classes = new Set();
    this.classList = {
      add: x => classes.add(x), remove: x => classes.delete(x),
      contains: x => classes.has(x),
      toggle: (x, force) => force ? classes.add(x) : classes.delete(x)
    };
  }
  set innerHTML(value) { this.html = value; this.children = []; }
  get innerHTML() { return this.html || ''; }
  appendChild(child) { this.children.push(child); }
  addEventListener() {}
  remove() {}
}
const elements = new Map();
const document = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  },
  createElement: () => new Element(),
  querySelectorAll: selector => selector === '#options-list .opt-btn'
    ? document.getElementById('options-list').children : [],
  addEventListener() {}
};
const window = {
  AVATAR_ENGINE: { drawAvatar() {} },
  BOSS_ART: { renderBossSVG: () => '' },
  VFX_ENGINE: {
    stopAmbientBg() {}, startAmbientBg() {}, playSFX() {}, playAttackVFX() {}
  },
  addEventListener() {}, scrollTo() {}
};
const context = vm.createContext({
  window, document, localStorage: { setItem() {} },
  setTimeout() {}, alert() {}, console
});
vm.runInContext(fs.readFileSync('js/data_config.js', 'utf8'), context);
let game = fs.readFileSync('js/game.js', 'utf8');
const marker = '  // ==================== BOOTSTRAP';
assert(game.includes(marker));
game = game.replace(marker, `  window.testGame = {
    startBattle, handleAnswer, advanceBattle, bindBattleControls,
    getBattle: () => battle,
    setBank: bank => { ALL_QUESTIONS = bank; }
  };
` + marker);
vm.runInContext(game, context);
const api = window.testGame;
const bank = JSON.parse(fs.readFileSync('data/questions.json', 'utf8')).questions;
api.setBank(bank);
api.bindBattleControls();
api.startBattle(window.GAME_CONFIG.STAGES[0], false);
const battle = api.getBattle();
assert.equal(battle.questions.length, 10);
document.getElementById('btn-item-hint').onclick();
assert(document.getElementById('explain-box').innerHTML.includes(battle.questions[0].explain));
const first = battle.questions[0];
api.handleAnswer((first.answer + 1) % 4);
assert.equal(battle.bossHp, 100);
assert.equal(battle.hp, 2);
api.advanceBattle();
while (battle.qIndex < battle.questions.length) {
  const q = battle.questions[battle.qIndex];
  const before = battle.bossHp;
  api.handleAnswer(q.answer);
  assert(Math.abs(battle.bossHp - (before - 10)) < 0.001);
  if (battle.qIndex === battle.questions.length - 1) break;
  api.advanceBattle();
}
api.advanceBattle();
assert.equal(battle.revengeMode, true);
assert.equal(battle.revengeQueue.length, 1);
const beforeRevenge = battle.bossHp;
api.handleAnswer(battle.revengeQueue[0].answer);
assert.equal(battle.bossHp, beforeRevenge);
assert(document.getElementById('explain-box').innerHTML.includes(battle.revengeQueue[0].explain));
console.log('通過模擬戰鬥流程，含筆記、答錯、扣血、答對與復仇。');
