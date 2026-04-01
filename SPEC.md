# SPEC — Snake-114

## 專案概述
- **名稱**: Snake-114
- **目的**: 在瀏覽器中提供一個簡單、可玩的貪食蛇遊戲，使用 HTML/CSS/JS 實作，並逐步穩定現有程式碼。
- **主要檔案**: [index.html](index.html), [main.js](main.js), [style.css](style.css)

## 目前實作（摘要）
- 地圖繪製：使用 DOM Grid（在 `#gameBoard` 建立 GRID_SIZE x GRID_SIZE 的 `.cell`）。
- 遊戲邏輯：在 `main.js` 中以 interval (`setInterval`) 驅動 `gameLoop()`。
- 控制：支援方向鍵與 WASD；`P` 或空白鍵暫停/繼續；提供 `Start`、`Pause`、`Restart` 按鈕。
- 食物：已實作 `placeFood()`，確保不會生成在蛇身上，並在格滿時 fallback。 
- 碰撞：新增 `isSelfCollision(pt, willGrow)`，若下一步不會長大允許移入尾巴位置。

## 目標平台與相容性
- **平台**: 現代桌面瀏覽器（Chrome, Edge, Firefox, Safari）。
- **輸入設備**: 鍵盤為主；未來可加入觸控支援。

## 詳細功能與實作對應

**地圖繪製（現況）**
- 方式：`initBoard()` 建立 `.cell` 元素並放入 `#gameBoard`，透過 CSS Grid 佈局顯示。
- draw：目前 `draw()` 每次會 `clearBoard()`（移除所有 `.snake` / `.food` class）再呼叫 `drawFood()` 與 `drawSnake()`。
- 已知效能點：每 tick 使用 `document.querySelector` 查找單格、以及清空整個 board，可能在更大格數或更高更新頻率出現效能瓶頸。

**建議優化（短期）**
- 快取 cells（flat array 或二維陣列），避免每次使用 `querySelector`。
- 差異更新：只更新變動格（加入 head、移除 tail、改變 food）。

**建議優化（中期）**
- 以 Canvas 取代 DOM Grid：更高效且易於加入動畫與特效。

**控制與輸入**
- `handleKey()` 支援：方向鍵、WASD、`KeyP`（暫停）、`Space`（暫停）。
- 防止 180° 反向：新方向與 `direction` 的向量相加為 0 時忽略。

**食物產生**
- `placeFood()`：隨機選位並檢查 `isCollision`；嘗試多次後 fallback 為線性掃描空位；若格滿回傳 `null`。

**碰撞判定**
- `isSelfCollision(pt, willGrow)`：若 `willGrow === false`（即不會吃到食物），允許移入尾巴（會在同 tick 被移除）。

**遊戲控制 API（目前實作）**
- `startGame()`：初始化 board、snake、direction、food、score、speed，並啟動 interval。
- `togglePause()`：切換 interval；同步更新 `pauseBtn` 文字為 `Pause` / `Resume`。
- `gameLoop()`：每 tick 執行 `update()`、`draw()`。

## 資料結構（實作細節）
- `snake`: `Array<{x:number,y:number}>`，head 在 index 0。
- `direction` / `nextDirection`: `{x:number,y:number}` 向量。
- `food`: `{x:number,y:number}` 或 `null`。
- `score`: `number`；`speed`：tick 間隔 ms。

## 穩定化條件（Definition of Done）
- 遊戲能在主要桌面瀏覽器上正常啟動、玩耍、暫停、重新開始。
- 吃食物時分數增加且蛇變長。
- 自撞與邊界碰撞皆正確觸發 Game Over（含尾巴邏輯）。
- `placeFood()` 不會把食物放在蛇身上。
- 基礎效能無明顯卡頓（30x30、speed >= 60ms tick）。

## 測試與驗收步驟
1. 開啟 [index.html](index.html)，點 `Start`。
2. 用方向鍵/WASD 控制蛇並確認移動正確。
3. 確認吃到食物後 `score` 增加且蛇變長。
4. 測試暫停（`P` / Space / `Pause` 按鈕）、重新開始（`Restart` 按鈕）。
5. 嘗試移入尾巴（非吃食物情況）應允許；碰到身體應 Game Over。

## 已知問題與後續待辦（優先級）
- A. 性能：目前 draw 採全面清空再重繪，建議先做 DOM 快取與差異更新（短期），或改 Canvas（中期，高收益）。
- B. 食物位置：`placeFood()` 已處理大量情況，但仍需針對邊界情況撰寫測試。
- C. 單元測試：目前無自動化測試，建議加入簡單單元測試（純函式如 `placeFood()`、`isSelfCollision()`）。

## 變更日誌（精要）
- 2026-04-01: 初版 SPEC.md 建立並擴充為實作紀錄；在 `main.js` 中加入 `placeFood()`、方向鍵/WASD 支援、`isSelfCollision()`、暫停與重新開始按鈕。

---
我會持續把 `SPEC.md` 當作實作紀錄，並在每次修改程式碼後同步更新此檔案直到您認為程式穩定。若您同意，我接下來會：
1. 在 `main.js` 實作 DOM cell 快取與差異更新（小改、低風險）。
2. 進行手動測試流程並把結果回寫到此 SPEC（包含已測項與失敗案例）。

請回覆您要我先執行哪一項（1 或 2 或 其他）。
