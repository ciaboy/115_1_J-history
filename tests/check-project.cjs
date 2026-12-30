const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
for (const file of fs.readdirSync('js').filter(f => f.endsWith('.js'))) {
  new vm.Script(fs.readFileSync(path.join('js', file), 'utf8'), { filename: file });
}
const html = fs.readFileSync('index.html', 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const ref = match[1];
  if (!/^(?:https?:|#)/.test(ref)) assert(fs.existsSync(ref), `缺少檔案 ${ref}`);
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML 有重複 ID');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync('js/data_config.js', 'utf8'), context);
assert(context.window.GAME_CONFIG.COURSE_CHAPTERS.length > 0);
for (const puzzle of context.window.GAME_CONFIG.TIMELINE_PUZZLES) {
  assert.equal(new Set(puzzle.items.map(item => item.order)).size, puzzle.items.length);
  for (const item of puzzle.items) {
    assert(!/\d{3,4}|[一二三四五六七八九〇零]{4}年/.test(item.text),
      `時空錯亂護盾不可直接顯示年份：${item.text}`);
  }
}
assert(html.includes('id="course-subtitle"'));
assert(html.includes('國中歷史．臺灣史壹之卷'));
assert(!html.includes('id="setup-role-desc"'));
for (const id of ['inp-cls', 'inp-seat']) {
  const input = html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`))?.[0];
  assert(input && input.includes('placeholder=') && !/\bvalue=/.test(input), id);
}
assert(html.includes('placeholder="例如101班"'));
const game = fs.readFileSync('js/game.js', 'utf8');
const fieldHelper = game.slice(game.indexOf('  function setupFieldValue'), game.indexOf('  function initSetupUI'));
const setupFieldValue = vm.runInNewContext(fieldHelper + '\nsetupFieldValue;');
assert.equal(setupFieldValue('701班', '701班', false), '');
assert.equal(setupFieldValue('01號', '01號', false), '');
assert.equal(setupFieldValue('101班', '701班', false), '101班');
assert.equal(setupFieldValue('01號', '01號', true), '01號');
const bank = JSON.parse(fs.readFileSync('data/questions.json', 'utf8')).questions;
assert.equal(new Set(bank.map(q => q.id)).size, bank.length, '題目 ID 重複');
for (const q of bank) {
  assert.equal(q.options.length, 4, q.id);
  assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id);
}
for (const stage of context.window.GAME_CONFIG.STAGES) {
  const count = bank.filter(q => stage.pools.includes(q.stage)).length;
  assert(count >= stage.qCount, `${stage.id} 題數不足`);
}
console.log('通過 JS 語法、頁面資源、題目格式與關卡題數檢查。');
