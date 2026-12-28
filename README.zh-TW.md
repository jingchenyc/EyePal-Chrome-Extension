<p align="center">
  <img src="assets/support/eyepal-stripe-transparent.png" width="280" alt="EyePal — 提醒你讓眼睛休息一下">
</p>

# EyePal

**提醒你讓眼睛休息一下。**

簡單的遠眺提醒，搭配可選動畫與勿擾設定。使用原生 JavaScript／Manifest V3，不需要帳號，沒有分析追蹤或執行時建置依賴。

[English](README.md) · [資料處理說明](PRIVACY.md) · [更新紀錄](CHANGELOG.md)

![首頁](docs/screenshots/home.png)


## 安裝與更新

**[從 Chrome 線上應用程式商店安裝](https://chromewebstore.google.com/detail/ggnajgjcjloiniedlnimamegnmohffoe)**（需要 Chrome 123 以上）。

想執行開發版本：

1. 下載或複製本專案。
2. 在 `chrome://extensions` 開啟開發人員模式。
3. 按「載入未封裝項目」，選擇含 `manifest.json` 的專案根目錄。
4. 固定圖示，在一般網頁按「休息一下」體驗。

更新後重新載入擴充功能，再重新整理原本開著的網頁。`design/` 是歷史設計提案，並非正式介面。

## 功能

- 預設每 20 分鐘提醒遠眺 20 秒；左下角半透明浮窗，可改右下角。
- 眨眼、高爾夫與北極熊是可選的休息引導；動畫結束才開始遠眺倒數。不能取代真正看遠處。
- Chrome 全螢幕、切到其他 App 或開著已知會議頁面時，略過到期提醒，重新開始完整間隔。背景會議分頁也納入。
- 會議依網址路徑判斷，非通話或螢幕分享偵測；桌面 Zoom 分享時可手動安靜。自訂勿擾網域涵蓋子網域及所有路徑。
- 首頁 Ⅱ 安靜一小時；▶ 恢復。設定中的「休息提醒」開關可持續暫停。恢復後重新倒數完整間隔。
- 正在忙？按浮窗上的「5 分鐘後再提醒」，不計入休息次數。
- 主動按「休息一下」可略過勿擾，原本安靜設定仍保留。切換分頁會取消浮窗。
- 小樹隨完成浮窗倒數成長，初始兩片葉、最多十片；每日次數依本機日期重算。計時完成不等於驗證有休息。
- 中英雙語、深淺色、鍵盤操作及減少動態效果。
- 可選工具列倒數、結束音效及畫面舒適度。動畫與濾鏡預設關閉。

Chrome 內建頁與商店不支援浮窗，會改為工具列倒數；工具列模式不累計休息次數。休眠及瀏覽器排程可能延遲提醒。

## 隱私與健康定位

偏好及近期紀錄儲存在本機；無鏡頭、麥克風、追蹤與瀏覽歷史蒐集。判斷勿擾時會在本機檢查分頁網址。詳見 [PRIVACY.md](PRIVACY.md)。

EyePal 協助建立休息習慣，不提供視力治療。[研究依據與限制](docs/health-and-behavior.md)。

## 開發、回饋與支持

```sh
python3 scripts/build_ui.py
node --test tests/*.test.cjs
python3 scripts/package.py
```

介面共用 `ui/template.html`，修改後重新產生入口檔；翻譯使用 `shared/i18n.js` 的固定代號。完整流程見 [貢獻指南](CONTRIBUTING.md)、[測試指南](docs/testing.md)。

首頁右下角可透過 Stripe [支持 EyePal](https://buy.stripe.com/dRm3cwdaMd0xfWWfww00000)，付款頁提供選填的建議欄位。獨立建議表單尚未設定，因此暫時隱藏設定頁的建議入口。支持不保證實作指定功能。[設定方法](docs/support-setup.md)。

授權：[MIT](LICENSE)。
