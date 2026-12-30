const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('js/game.js', 'utf8');
const start = source.indexOf('  function shuffle(arr)');
const end = source.indexOf('  function pickQuestionsForStage');
assert(start >= 0 && end > start);
const prepare = vm.runInNewContext(source.slice(start, end) + '\nprepareQuestion;');
const bank = JSON.parse(fs.readFileSync('data/questions.json', 'utf8'));
const fallbackContext = { window: {} };
vm.runInNewContext(fs.readFileSync('data/questions_fallback.js', 'utf8'), fallbackContext);
assert.deepEqual(JSON.parse(JSON.stringify(fallbackContext.window.FALLBACK_QUESTION_BANK)), bank);
for (const q of bank.questions) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const shuffled = prepare(q);
    assert.equal(shuffled.options[shuffled.answer], q.options[q.answer], q.id);
    const originalLabels = [...(q.explain || '').matchAll(/[（(]([A-D])[）)]/g)];
    const newLabels = [...shuffled.explain.matchAll(/[（(]([A-D])[）)]/g)];
    assert.equal(newLabels.length, originalLabels.length, q.id);
    for (let i = 0; i < originalLabels.length; i++) {
      const originalIndex = 'ABCD'.indexOf(originalLabels[i][1]);
      const newIndex = 'ABCD'.indexOf(newLabels[i][1]);
      assert.equal(shuffled.options[newIndex], q.options[originalIndex], q.id);
    }
  }
}
console.log(`通過 ${bank.questions.length} 題 × 20 次重排，兩份題庫一致。`);
