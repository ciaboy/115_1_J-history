const fs = require('node:fs');
const path = require('node:path');
const files = [
  'index.html', 'css/style.css',
  'js/game.js', 'js/data_config.js', 'js/avatars.js', 'js/bosses.js', 'js/vfx.js',
  'data/questions.json', 'data/questions_fallback.js'
];
fs.rmSync('dist', { recursive: true, force: true });
for (const file of files) {
  const target = path.join('dist', file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(file, target);
}
console.log(`已建置 ${files.length} 個遊戲檔案至 dist。`);
