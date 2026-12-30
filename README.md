# 福爾摩沙風雲繪卷｜國中歷史 1 上第 5、6 課互動複習網站

專為國中七年級學生設計的浮世繪和紙卷軸風歷史刷題網站，內建 **374 題** 第 5、6 課完整題庫。

## 關卡題數配置
- **5-1 ~ 5-3（第 5 課分節）**：每關隨機抽取 **10 題**
- **第 5 課總複習**：隨機抽取 **15 題** ＋ 時空修復破盾
- **6-1 ~ 6-3（第 6 課分節）**：每關隨機抽取 **10 題**
- **第 6 課總複習**：隨機抽取 **15 題** ＋ 史料分類破盾
- **段考終局試煉（第 5＋6 課全範圍）**：隨機抽取 **20 題** ＋ 雙重破盾

## 快速部署到 GitHub + Cloudflare Pages
1. 在 GitHub 建立一個新的公開（或私人）Repository，例如 `formosa-history-game`。
2. 將本資料夾內的所有檔案（`index.html`, `css/`, `js/`, `data/`）上傳到該 Repository 根目錄。
3. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左側選單選擇 **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
4. 選擇剛剛建立的 `formosa-history-game` 儲存庫：
   - **Framework preset**：選擇 `None`
   - **Build command**：留空
   - **Build output directory**：填寫 `/`（或留空）
5. 點擊 **Save and Deploy**，約 30 秒後即可取得 `https://formosa-history-game.pages.dev` 正式網址分享給學生！

## 日後如何更新題庫？
直接編輯 `data/questions.json`（並提交至 GitHub），Cloudflare Pages 會於 30 秒內自動重新部署更新。
