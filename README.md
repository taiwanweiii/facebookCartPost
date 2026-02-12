# Facebook 群組自動發文工具

使用 Puppeteer 自動化發文到 Facebook 群組的工具。

## ⚠️ 重要提醒

- **風險警告**: 使用自動化工具可能違反 Facebook 服務條款,可能導致帳號被限制或封鎖
- **安全性**: 請妥善保管你的 `config.json` 檔案,不要分享給他人或提交到版本控制系統
- **建議用途**: 僅用於個人測試或合法用途

## 功能特色

- ✅ 自動登入 Facebook
- ✅ 支援多個群組批次發文
- ✅ 可自訂發文內容
- ✅ 可調整發文間隔時間
- ✅ 視覺化執行過程 (可選擇無頭模式)
- ✅ 完整的錯誤處理和日誌記錄

## 安裝步驟

### 1. 安裝 Node.js

確保你的電腦已安裝 Node.js (建議版本 18 或以上)。

### 2. 安裝依賴套件

在專案目錄開啟 PowerShell,執行:

```powershell
npm install
```

### 3. 設定配置檔案

複製範例配置檔案:

```powershell
cp config.example.json config.json
```

然後編輯 `config.json`,填入你的資料:

```json
{
  "facebook": {
    "email": "你的Facebook帳號",
    "password": "你的Facebook密碼"
  },
  "groups": [
    "https://www.facebook.com/groups/群組ID1/",
    "https://www.facebook.com/groups/群組ID2/"
  ],
  "post": {
    "content": "你想要發布的內容"
  },
  "settings": {
    "delayBetweenPosts": 5000,
    "headless": false
  }
}
```

**配置說明**:
- `email`: 你的 Facebook 登入帳號
- `password`: 你的 Facebook 密碼
- `groups`: 要發文的群組 URL 列表
- `content`: 發文內容
- `delayBetweenPosts`: 每次發文之間的延遲時間 (毫秒)
- `headless`: 是否使用無頭模式 (`true` = 背景執行, `false` = 顯示瀏覽器視窗)

## 使用方式

在專案目錄執行:

```powershell
npm start
```

程式會自動:
1. 開啟瀏覽器
2. 登入 Facebook
3. 依序訪問配置中的群組
4. 在每個群組發布內容
5. 完成後關閉瀏覽器

## 常見問題

### Q: 執行時出現「找不到 config.json」錯誤?
A: 請確保已經複製 `config.example.json` 為 `config.json` 並填入正確的資料。

### Q: 登入失敗怎麼辦?
A: 
- 檢查帳號密碼是否正確
- 如果啟用了雙重驗證,可能需要手動處理
- Facebook 可能偵測到自動化行為,建議降低使用頻率

### Q: 發文失敗怎麼辦?
A: 
- Facebook 的介面可能已更新,導致選擇器失效
- 確認你有權限在該群組發文
- 檢查網路連線是否穩定

### Q: 如何修改發文內容?
A: 編輯 `config.json` 中的 `post.content` 欄位。

### Q: 可以加入更多群組嗎?
A: 可以,在 `config.json` 的 `groups` 陣列中加入更多群組 URL 即可。

## 技術細節

- **使用框架**: Puppeteer
- **Node.js 版本**: 18+
- **瀏覽器**: Chromium (由 Puppeteer 自動下載)

## 授權

MIT License

## 免責聲明

本工具僅供學習和研究用途。使用者需自行承擔使用本工具的所有風險和責任。作者不對因使用本工具而導致的任何損失或法律問題負責。
