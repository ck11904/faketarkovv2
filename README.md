# 鏽港 RUSTPORT

原創的寫實第一人稱撤離射擊網頁遊戲。純靜態檔案，沒有外部依賴，也不需要建置步驟。

## 放上 GitHub Pages

1. 在 GitHub 建立新的 repository。
2. 把這個資料夾裡的**全部內容**上傳到 repository 根目錄（`index.html` 要在最外層）。
3. 到 Settings → Pages，Source 選 `Deploy from a branch`，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 稍等一下，就能從 `https://你的帳號.github.io/repository名稱/` 開啟。

想在自己的電腦上先試，在資料夾裡執行 `python3 -m http.server`，再開 `http://localhost:8000`。

## 系統需求

需要支援 WebGL 2 的瀏覽器（新版 Chrome、Edge、Firefox、Safari）並開啟硬體加速。電腦建議用「高」或「極致」畫質，手機建議「低」或「中」。畫質在「設定」調整，重新整理後完全套用。

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `js/data.js` | 槍枝、彈藥、配件、護具、藥品、任務、首領的數值 |
| `js/guns.js` | 槍枝與彈匣模型 |
| `js/models.js` | 手部、角色、裝備、物品模型 |
| `js/maps.js` | 四張地圖、靶場、天氣 |
| `js/world.js` | 碰撞、尋路、室內光照、建築與道具 |
| `js/raid.js` `js/actor.js` `js/hud.js` | 戰局、角色動作、抬頭顯示與觸控 |
| `js/skills.js` `js/range.js` | 技能、靶場 |
| `js/inv.js` `js/ui.js` | 背包、存檔、局外介面 |
| `js/gl.js` `js/tex.js` `js/audio.js` | 渲染引擎、材質、環繞音效 |

想調整平衡，改 `js/data.js` 就可以。

## 存檔

進度存在瀏覽器裡。換裝置時，到「設定」匯出存檔碼，再到新裝置匯入。

本作的世界觀、角色、地圖與美術皆為原創。槍枝與裝備名稱僅作型號說明，與各廠商無關。
