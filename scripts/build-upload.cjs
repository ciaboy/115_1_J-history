const fs = require('node:fs');
let html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/style.css', 'utf8');
html = html.replace('<link rel="stylesheet" href="css/style.css" />', () => `<style>${css}</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
  let code = fs.readFileSync(file, 'utf8');
  if (file === 'js/game.js') {
    const start = code.indexOf('  async function loadQuestionBank()');
    const end = code.indexOf('  function loadSave()', start);
    if (start < 0 || end < 0) throw new Error('找不到題庫載入函式');
    code = code.slice(0, start) + `  async function loadQuestionBank() {
    ALL_QUESTIONS = window.FALLBACK_QUESTION_BANK.questions;
    document.getElementById("bank-count-label").textContent = ALL_QUESTIONS.length;
  }

` + code.slice(end);
  }
  return '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>';
});
fs.mkdirSync('release-upload', { recursive: true });
fs.writeFileSync('release-upload/index.html', html);
console.log('已產生 release-upload/index.html，供 Cloudflare 靜態上傳。');
