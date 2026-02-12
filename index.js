const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs');
const path = require('path');

// 使用 Stealth 插件來避免被偵測為機器人
puppeteer.use(StealthPlugin());

// 載入配置檔案
function loadConfig() {
        const configPath = path.join(__dirname, 'config.json');
        if (!fs.existsSync(configPath)) {
                console.error('錯誤: 找不到 config.json 檔案');
                console.log('請複製 config.example.json 為 config.json 並填入你的資料');
                process.exit(1);
        }
        return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

// 延遲函數
function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
}

// 隨機延遲 (模擬人類思考時間)
function randomDelay(min = 100, max = 300) {
        const ms = Math.floor(Math.random() * (max - min + 1)) + min;
        return delay(ms);
}

// 人類化的文字輸入 (模擬真實打字速度和節奏)
async function humanType(page, selector, text) {
        const element = await page.$(selector);
        if (!element) {
                throw new Error(`找不到元素: ${selector}`);
        }

        // 點擊元素前先移動滑鼠
        const box = await element.boundingBox();
        if (box) {
                // 隨機點擊元素內的位置
                const x = box.x + box.width / 2 + (Math.random() - 0.5) * 20;
                const y = box.y + box.height / 2 + (Math.random() - 0.5) * 10;
                await page.mouse.move(x, y, { steps: 10 + Math.floor(Math.random() * 10) });
                await randomDelay(100, 300);
        }

        await element.click();
        await randomDelay(200, 500);

        // 逐字輸入,每個字元有隨機延遲
        for (const char of text) {
                await element.type(char, {
                        delay: 50 + Math.random() * 150 // 50-200ms 的隨機延遲
                });

                // 偶爾停頓一下 (模擬思考)
                if (Math.random() < 0.1) {
                        await randomDelay(300, 800);
                }
        }

        await randomDelay(200, 500);
}

// 人類化的點擊 (模擬真實滑鼠移動)
async function humanClick(page, selector) {
        const element = await page.$(selector);
        if (!element) {
                throw new Error(`找不到元素: ${selector}`);
        }

        const box = await element.boundingBox();
        if (box) {
                // 隨機點擊元素內的位置
                const x = box.x + box.width / 2 + (Math.random() - 0.5) * (box.width * 0.3);
                const y = box.y + box.height / 2 + (Math.random() - 0.5) * (box.height * 0.3);

                // 模擬滑鼠移動軌跡
                await page.mouse.move(x, y, { steps: 15 + Math.floor(Math.random() * 15) });
                await randomDelay(100, 300);

                // 點擊
                await page.mouse.click(x, y);
                await randomDelay(200, 500);
        } else {
                await element.click();
                await randomDelay(200, 500);
        }
}

// 等待使用者手動登入
async function waitForManualLogin(page) {
        console.log('\n========================================');
        console.log('請在開啟的瀏覽器視窗中手動登入 Facebook');
        console.log('========================================');
        console.log('步驟:');
        console.log('1. 輸入你的帳號和密碼');
        console.log('2. 完成任何安全驗證');
        console.log('3. 確認已成功登入到 Facebook 首頁');
        console.log('4. 登入完成後,程式將自動繼續執行');
        console.log('========================================\n');

        // 等待使用者登入
        let loggedIn = false;
        for (let i = 0; i < 300; i++) {
                await delay(5000);
                try {
                        const url = page.url();
                        if (!url.includes('login') && url.includes('facebook.com')) {
                                try {
                                        const hasLoginForm = await page.evaluate(() => {
                                                return !!document.querySelector('input[name="email"]');
                                        });

                                        if (!hasLoginForm) {
                                                loggedIn = true;
                                                console.log('\n✓ 偵測到登入成功!');
                                                await delay(3000);
                                                break;
                                        }
                                } catch (evalError) {
                                        continue;
                                }
                        }

                        if (i % 12 === 0 && i > 0) {
                                console.log(`等待登入中... (已等待 ${Math.floor(i / 12)} 分鐘)`);
                        }
                } catch (e) {
                        if (e.message.includes('Execution context was destroyed') ||
                                e.message.includes('Session closed') ||
                                e.message.includes('navigation')) {
                                continue;
                        }
                        continue;
                }
        }

        if (!loggedIn) {
                console.error('\n登入超時,請重新執行程式');
                return false;
        }

        return true;
}

// Facebook 登入
async function loginToFacebook(page, email, password, manualLogin = false) {
        console.log('正在登入 Facebook...');

        try {
                await page.goto('https://www.facebook.com/', { waitUntil: 'networkidle2' });
                await randomDelay(2000, 4000);

                // 如果設定為手動登入,則等待使用者手動操作
                if (manualLogin) {
                        console.log('已設定為手動登入模式');
                        return await waitForManualLogin(page);
                }

                // 檢查是否已經登入
                const alreadyLoggedIn = await page.evaluate(() => {
                        return !document.querySelector('input[name="email"]');
                });

                if (alreadyLoggedIn) {
                        console.log('已經處於登入狀態');
                        return true;
                }

                // 使用人類化輸入填入 Email
                console.log('填入登入資訊...');
                await humanType(page, 'input[name="email"]', email);
                await randomDelay(500, 1000);

                // 使用人類化輸入填入密碼
                await humanType(page, 'input[name="pass"]', password);
                await randomDelay(800, 1500);

                // 使用人類化點擊登入按鈕
                await humanClick(page, 'button[name="login"]');
                console.log('已送出登入請求,等待頁面載入...');

                // 等待導航完成
                await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 300000 });
                await randomDelay(3000, 5000);

                // 檢查是否需要驗證
                const currentUrl = page.url();
                console.log(`當前 URL: ${currentUrl}`);

                if (currentUrl.includes('checkpoint') || currentUrl.includes('login')) {
                        console.log('\n⚠️  偵測到 Facebook 安全驗證!');
                        console.log('請在瀏覽器視窗中手動完成驗證步驟...');
                        console.log('完成後程式將自動繼續執行\n');

                        // 等待使用者完成驗證 (最多等待 10 分鐘)
                        let verified = false;
                        for (let i = 0; i < 120; i++) {
                                await delay(5000);
                                try {
                                        const url = page.url();
                                        if (!url.includes('checkpoint') && !url.includes('login') && url.includes('facebook.com')) {
                                                verified = true;
                                                console.log('✓ 驗證完成!');
                                                await delay(3000);
                                                break;
                                        }
                                        if (i % 6 === 0) {
                                                console.log(`等待驗證中... (${Math.floor(i / 6)} 分鐘)`);
                                        }
                                } catch (e) {
                                        console.error('檢查驗證狀態時發生錯誤:', e.message);
                                        return false;
                                }
                        }

                        if (!verified) {
                                console.error('驗證超時,請重新執行程式');
                                return false;
                        }
                }

                console.log('登入成功!');
                return true;
        } catch (error) {
                console.error('登入失敗:', error.message);
                return false;
        }
}

// 發文到群組
async function postToGroup(page, groupUrl, content) {
        console.log(`\n正在訪問群組: ${groupUrl}`);

        try {
                // 訪問群組頁面
                await page.goto(groupUrl, { waitUntil: 'networkidle2', timeout: 30000 });
                await randomDelay(4000, 6000);

                // 檢查是否被跳轉到登入或驗證頁面
                const currentUrl = page.url();
                if (currentUrl.includes('checkpoint') || currentUrl.includes('login')) {
                        console.log('⚠️  訪問群組時被要求驗證,請手動完成驗證');
                        throw new Error('需要完成驗證才能訪問群組');
                }

                console.log('尋找發文區域...');

                // 嘗試多種可能的選擇器來找到發文框
                const selectors = [
                        'div[role="button"][aria-label*="寫些什麼"]',
                        'div[role="button"][aria-label*="Write something"]',
                        'div[role="button"][aria-label*="建立貼文"]',
                        'div[role="button"][aria-label*="Create a post"]',
                ];

                let clicked = false;
                for (const selector of selectors) {
                        try {
                                await page.waitForSelector(selector, { timeout: 5000 });
                                await humanClick(page, selector);
                                clicked = true;
                                console.log('已點擊發文框');
                                break;
                        } catch (e) {
                                continue;
                        }
                }

                if (!clicked) {
                        console.log('嘗試使用文字內容尋找發文框...');
                        try {
                                clicked = await page.evaluate(() => {
                                        const keywords = ['你在想什麼', 'What\'s on your mind', '寫些什麼', 'Write something'];
                                        const clickables = document.querySelectorAll('[role="button"], div[tabindex="0"], span');

                                        for (const el of clickables) {
                                                const text = el.textContent || el.getAttribute('aria-label') || '';
                                                if (keywords.some(keyword => text.includes(keyword))) {
                                                        el.click();
                                                        return true;
                                                }
                                        }
                                        return false;
                                });

                                if (clicked) {
                                        console.log('已點擊發文框 (使用文字搜尋)');
                                }
                        } catch (e) {
                                console.error('文字搜尋失敗:', e.message);
                        }
                }

                if (!clicked) {
                        const screenshotPath = path.join(__dirname, 'debug_screenshot.png');
                        await page.screenshot({ path: screenshotPath, fullPage: true });
                        console.log(`已儲存除錯截圖: ${screenshotPath}`);
                        throw new Error('找不到發文框');
                }

                await randomDelay(1500, 2500);

                // 尋找文字輸入區域
                console.log('尋找文字輸入區域...');
                const textSelectors = [
                        'div[contenteditable="true"][role="textbox"]',
                        'div[contenteditable="true"]',
                        'p[data-text="true"]'
                ];

                let textBox = null;
                for (const selector of textSelectors) {
                        try {
                                textBox = await page.waitForSelector(selector, { timeout: 5000 });
                                if (textBox) break;
                        } catch (e) {
                                continue;
                        }
                }

                if (!textBox) {
                        throw new Error('找不到文字輸入區域');
                }

                // 使用人類化方式輸入內容
                console.log('正在輸入發文內容...');
                await textBox.click();
                await randomDelay(300, 700);

                // 逐字輸入,模擬真實打字
                for (const char of content) {
                        await page.keyboard.type(char, {
                                delay: 80 + Math.random() * 120 // 80-200ms 隨機延遲
                        });

                        // 偶爾停頓 (模擬思考)
                        if (Math.random() < 0.15) {
                                await randomDelay(400, 1000);
                        }
                }

                await randomDelay(1000, 2000);

                // 尋找並點擊發布按鈕
                console.log('尋找發布按鈕...');
                const publishSelectors = [
                        'div[aria-label="發佈"][role="button"]',
                        'div[aria-label="Post"][role="button"]',
                        'div[aria-label="張貼"][role="button"]',
                ];

                let published = false;
                for (const selector of publishSelectors) {
                        try {
                                const button = await page.waitForSelector(selector, { timeout: 3000 });
                                if (button) {
                                        await humanClick(page, selector);
                                        published = true;
                                        console.log('已點擊發布按鈕');
                                        break;
                                }
                        } catch (e) {
                                continue;
                        }
                }

                if (!published) {
                        try {
                                published = await page.evaluate(() => {
                                        const keywords = ['發佈', 'Post', '張貼', '發布'];
                                        const buttons = document.querySelectorAll('[role="button"], button, div[tabindex="0"]');

                                        for (const btn of buttons) {
                                                const text = btn.textContent || btn.getAttribute('aria-label') || '';
                                                if (keywords.some(keyword => text === keyword || text.includes(keyword))) {
                                                        if (!btn.hasAttribute('disabled') && !btn.getAttribute('aria-disabled')) {
                                                                btn.click();
                                                                return true;
                                                        }
                                                }
                                        }
                                        return false;
                                });

                                if (published) {
                                        console.log('已點擊發布按鈕 (使用文字搜尋)');
                                }
                        } catch (e) {
                                console.error('搜尋發布按鈕失敗:', e.message);
                        }
                }

                if (!published) {
                        throw new Error('找不到發布按鈕');
                }

                await randomDelay(2000, 3000);
                console.log('✓ 發文成功!');
                return true;

        } catch (error) {
                console.error(`✗ 發文失敗: ${error.message}`);
                return false;
        }
}

// 主程式
async function main() {
        console.log('=== Facebook 群組自動發文工具 ===\n');

        const config = loadConfig();

        console.log('啟動瀏覽器...');
        const browser = await puppeteer.launch({
                headless: config.settings.headless,
                args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-blink-features=AutomationControlled',
                        '--disable-dev-shm-usage',
                        '--disable-accelerated-2d-canvas',
                        '--disable-gpu',
                        '--window-size=1920,1080',
                ],
                defaultViewport: null
        });

        try {
                const page = await browser.newPage();

                // 設定 User-Agent
                await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

                // 登入 Facebook
                const loginSuccess = await loginToFacebook(
                        page,
                        config.facebook.email,
                        config.facebook.password,
                        config.settings.manualLogin || false
                );

                if (!loginSuccess) {
                        console.error('登入失敗,程式終止');
                        await browser.close();
                        return;
                }

                // 發文到每個群組
                let successCount = 0;
                let failCount = 0;

                for (let i = 0; i < config.groups.length; i++) {
                        const groupUrl = config.groups[i];
                        console.log(`\n[${i + 1}/${config.groups.length}] 處理群組...`);

                        const success = await postToGroup(page, groupUrl, config.post.content);

                        if (success) {
                                successCount++;
                        } else {
                                failCount++;
                        }

                        // 在發文之間延遲
                        if (i < config.groups.length - 1) {
                                const delaySeconds = config.settings.delayBetweenPosts / 1000;
                                console.log(`等待 ${delaySeconds} 秒後繼續...`);
                                await delay(config.settings.delayBetweenPosts);
                        }
                }

                console.log('\n=== 執行結果 ===');
                console.log(`成功: ${successCount} 個群組`);
                console.log(`失敗: ${failCount} 個群組`);
                console.log('================\n');

        } catch (error) {
                console.error('執行過程發生錯誤:', error);
        } finally {
                console.log('關閉瀏覽器...');
                await browser.close();
                console.log('完成!');
        }
}

// 執行主程式
main().catch(console.error);
