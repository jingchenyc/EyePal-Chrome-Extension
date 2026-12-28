# Changelog

## 0.5.0 — unreleased

- Add "Remind me in 5 min" to automatic reminder cards. It never counts as a completed break.
- Localize the store name, summary and shortcut label in English and Traditional Chinese.
- Add a store rating link in settings and point the READMEs to the published listing.

## 0.4.0 — 2026-11-03

- Match known meeting URL paths instead of blocking entire provider websites; custom domains still cover every path.
- Use stable translation IDs and one UI template for popup, options and the legacy statistics entry point.
- Remove unused prototype styles from the runtime stylesheet.
- Prepare support and feedback links; neither is active without owner-supplied URLs.
- Add repository documentation, contribution and issue templates, CI and regression tests.
- Position EyePal as a reminder to build break habits, with no treatment claims.

## 0.3.5

- Allow a focus transition when starting a user-requested break; automatic reminders retain quiet protection.
- Use a pale-green capsule for Take a break.

## 0.2.1 修正

勿擾時保留工作倒數顯示。一般網站浮窗傳送失敗會重試注入，再失敗會提示重新整理與網站存取權限，不再默默轉成圖示。Chrome 內建頁／商店仍可退回圖示，popup 會顯示原因。動畫關閉時不建立動畫內容。

### 0.2.2
- 智慧勿擾的會議網站保護會檢查所有可存取的 Chrome 分頁，包含背景分頁及其他視窗；以既有會議網域清單判斷，並非通話／螢幕分享偵測。即使只是開著會議網站也可能延後，關閉該分頁或停用「會議網站時延後」即可解除此條件。
- 移除頁尾重複的 EyePal，支持入口只留在設定頁。
- `design/icon-review.html` 為 icon 與簡化介面提案，尚未套用提案中的 icon、手動安靜或首頁狀態設計。

### 0.3.0
- 首頁「暫停」選單提供安靜 1 小時與持續暫停；安靜到期或手動恢復後，重新開始完整工作間隔。到期時間保存在本機，關閉 popup 不影響計時。
- 設定支援最多 100 個自訂勿擾網域，含子網域和背景分頁，隨智慧勿擾總開關生效；與預設會議網站開關獨立。
- 動畫開關改為「播放休息動畫」，工具列模式隱藏動畫設定。首頁移除重複勿擾說明，支持入口保留右下角。
- 五款圖示仍為提案；慵懶膠囊外框已調細，未替換正式圖示。

### 0.3.1
- 工具列、擴充功能與首頁統一採用已確認的慵懶膠囊圖示（細淺色外框）。提供 16／32／48／128px 圖檔。

### 0.3.2
- 首頁改用低調的「休息一下」文字按鈕。主動休息可略過會議網站、自訂網域、全螢幕與手動安靜限制；切離目前頁面仍會取消浮窗。
- 主動休息結束後保留原有勿擾設定、手動暫停與安靜到期時間；自動提醒仍遵守勿擾。

### 0.3.3
- 暫停控制移至倒數區右上方，與提醒狀態並列；選單在按鈕下方展開。

### 0.3.4
- 首頁倒數旁改用 Ⅱ／▶：一鍵安靜 1 小時或立即恢復，附中英文 tooltip 與無障礙名稱。
- 設定第一項「休息提醒」開關可持續暫停，首頁亦可直接恢復。
- 今日休息次數與「休息一下」同列，次數靠左、按鈕靠右；支持入口仍在頁尾右側。


