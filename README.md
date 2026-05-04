# Mobile E2E Sample — Login Flow

Sample E2E automation cho ứng dụng mobile sử dụng **Appium + WebdriverIO + Mocha**.
Project này chỉ chứa luồng **Login** làm demo cho kiến trúc Page Object + TestContext, dễ dàng mở rộng cho các flow khác.

---

## Mục lục

- [1. Yêu cầu hệ thống](#1-yêu-cầu-hệ-thống)
- [2. Cài đặt môi trường](#2-cài-đặt-môi-trường)
- [3. Setup thiết bị Android](#3-setup-thiết-bị-android)
- [4. Cấu hình project](#4-cấu-hình-project)
- [5. Chạy test](#5-chạy-test)
- [6. Cấu trúc project](#6-cấu-trúc-project)
- [7. Cách lấy locator của element](#7-cách-lấy-locator-của-element)
- [8. Viết test/script mới](#8-viết-testscript-mới)
- [9. API tham khảo của BasePage](#9-api-tham-khảo-của-basepage)
- [10. Troubleshooting](#10-troubleshooting)

---

## 1. Yêu cầu hệ thống

| Công cụ            | Phiên bản tối thiểu | Ghi chú                                |
|--------------------|---------------------|----------------------------------------|
| Node.js            | >= 18               | https://nodejs.org                     |
| Java JDK           | >= 11               | Cần cho Android SDK                    |
| Android SDK        | Latest              | Cài qua Android Studio hoặc cmdline-tools |
| Appium             | 3.x                 | Cài qua npm (đã có trong devDependencies) |
| Appium UiAutomator2 driver | Latest      | Cài bằng `appium driver install`       |
| Thiết bị Android   | API 28+             | Bật **USB Debugging** hoặc dùng emulator |

### Biến môi trường hệ điều hành cần có

```ini
JAVA_HOME=C:\Program Files\Java\jdk-17
ANDROID_HOME=C:\Users\<user>\AppData\Local\Android\Sdk
PATH=%PATH%;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools;%JAVA_HOME%\bin
```

Kiểm tra:
```bash
java -version
adb version
```

---

## 2. Cài đặt môi trường

```bash
# 1. Clone project rồi cd vào thư mục
git clone <your-repo-url>
cd mobile-e2e-sample

# 2. Cài Node dependencies
npm install

# 3. Cài Appium driver UiAutomator2
npx appium driver install uiautomator2

# 4. Kiểm tra Appium chạy được
npx appium --version
```

> Project đã cấu hình `APPIUM_AUTO_START=true` — Appium sẽ tự khởi chạy khi run test, bạn không cần start thủ công.

---

## 3. Setup thiết bị Android

### Cách 1 — Dùng thiết bị thật

1. Trên thiết bị Android: **Settings → About phone → Tap "Build number" 7 lần** để bật Developer options.
2. Vào **Settings → Developer options**, bật:
   - **USB Debugging**
   - **Stay awake**
3. Cắm thiết bị vào máy tính qua USB. Cho phép USB Debugging khi dialog hiện ra.
4. Kiểm tra thiết bị đã được nhận:
   ```bash
   adb devices
   ```
   Output mẫu:
   ```
   List of devices attached
   R58RA2PS39L     device
   ```
5. Lấy `UDID` (cột đầu tiên) để điền vào `.env`.

### Cách 2 — Dùng Android Emulator

1. Mở **Android Studio → Device Manager → Create device**.
2. Chọn Pixel 5, system image API 33+, finish.
3. Khởi emulator, chạy `adb devices` để confirm. UDID dạng `emulator-5554`.

### Lấy `appPackage` và `appActivity` của app

Nếu app của bạn không phải `com.example.sampleapp`, làm như sau:

```bash
# Cài app .apk lên thiết bị trước
adb install path/to/your.apk

# Mở app trên thiết bị, sau đó chạy:
adb shell dumpsys window | findstr mCurrentFocus
```

Output ví dụ: `mCurrentFocus=Window{... com.your.app/com.your.app.MainActivity}`
→ `appPackage = com.your.app`, `appActivity = com.your.app.MainActivity`.

---

## 4. Cấu hình project

### Bước 1 — Tạo file `.env`

```bash
copy .env.example .env     # Windows
cp .env.example .env       # macOS / Linux
```

### Bước 2 — Điền thông tin vào `.env`

```ini
# Credentials login
ASSOCIATE_ADMIN_USERNAME=your_username
ASSOCIATE_ADMIN_PASSWORD=your_password

# Appium
APPIUM_HOST=127.0.0.1
APPIUM_PORT=4723
APPIUM_AUTO_START=true

# Android device
ANDROID_PLATFORM_VERSION=14
ANDROID_DEVICE_NAME=Pixel 5
ANDROID_UDID=R58RA2PS39L
ANDROID_APP_PATH=apps/build.apk
```

### Bước 3 — Đặt file APK

Project đã có sẵn thư mục [apps/](apps/) chứa 2 file mẫu:

```
apps/
├── build.apk     # Android build
└── build.ipa     # iOS build
```

Thay 2 file này bằng build thật của bạn (giữ nguyên tên `build.apk` / `build.ipa`), hoặc đổi tên file rồi update `ANDROID_APP_PATH` / `IOS_APP_PATH` trong `.env`.

> **⚠️ KHÔNG commit file `.env`** — đã có sẵn trong [.gitignore](.gitignore). File `.apk` / `.ipa` cũng nên được ignore nếu chứa code production.

### Bước 4 — Override `appPackage` / `appActivity` (nếu cần)

Mặc định trong [config/testConfig.js](config/testConfig.js):
```js
appPackage: 'com.example.sampleapp'
appActivity: 'com.example.sampleapp.MainActivity'
```

Nếu app khác, thêm vào `.env`:
```ini
ANDROID_APP_PACKAGE=com.your.app
ANDROID_APP_ACTIVITY=com.your.app.MainActivity
```

---

## 5. Chạy test

```bash
# Chạy test mẫu Login
npm test

# Hoặc chạy file cụ thể
npx mocha e2e/login.test.js --timeout 120000 --reporter mochawesome
```

Trên Windows trong mạng có proxy nội bộ, prefix:
```bash
set NO_PROXY=127.0.0.1,localhost && npm test
```

### Xem report

Sau khi chạy xong, mở:
```
mochawesome-report/mochawesome.html
```

Report bao gồm: kết quả pass/fail, thời gian, screenshot khi fail (tự động chụp).

---

## 6. Cấu trúc project

```
.
├── apps/                  # File APK/IPA (build.apk, build.ipa)
├── base/
│   ├── BasePage.js        # Page Object gốc (click, setText, findElement, ...)
│   ├── BaseTest.js        # Khởi Appium + WebDriver session
│   └── TestContext.js     # Builder pattern, lazy-load page objects
├── config/
│   └── testConfig.js      # Đọc biến môi trường từ .env
├── data/
│   └── login.json         # Credentials (placeholder ${ENV_VAR})
├── e2e/
│   └── login.test.js      # Test case mẫu
├── pages/
│   └── loginPage.js       # Locators + actions cho luồng Login
├── utils/
│   ├── constant.js        # Timeout constants
│   ├── helpers.js         # readJSON, screenshot on failure
│   ├── platformConfig.js  # Cấu hình WebdriverIO (Android/iOS)
│   └── fixtures.js        # setupTest() + registerCleanupHooks()
├── .env.example
├── .gitignore
└── package.json
```

---

## 7. Cách lấy locator của element

Có 3 cách phổ biến:

### Cách 1 — Appium Inspector (khuyến nghị)

1. Tải [Appium Inspector](https://github.com/appium/appium-inspector/releases).
2. Start Appium server: `npx appium`.
3. Mở Inspector, điền capabilities (giống `utils/platformConfig.js`):
   ```json
   {
     "platformName": "Android",
     "appium:automationName": "UiAutomator2",
     "appium:udid": "R58RA2PS39L",
     "appium:appPackage": "com.your.app",
     "appium:appActivity": "com.your.app.MainActivity"
   }
   ```
4. Click **Start Session** → click vào element trên màn hình → copy `resource-id`, `content-desc`, hoặc `xpath`.

### Cách 2 — UIAutomatorViewer (đi kèm Android SDK)

```bash
%ANDROID_HOME%\tools\bin\uiautomatorviewer.bat
```

### Cách 3 — Dump UI hierarchy bằng adb

```bash
adb shell uiautomator dump /sdcard/ui.xml
adb pull /sdcard/ui.xml
```

### Định dạng locator dùng trong project

Mỗi locator là 1 object `{ type, value }`:

```js
{ type: 'id', value: 'com.your.app:id/btnLogin' }                // resource-id
{ type: 'accessibility_id', value: 'Login' }                     // content-desc
{ type: 'xpath', value: '//android.widget.Button[@text="OK"]' }
{ type: 'android_uiautomator', value: 'new UiSelector().description("Home")' }
```

> **Ưu tiên**: `accessibility_id` > `id` > `android_uiautomator` > `xpath` (xpath chậm và dễ vỡ).

---

## 8. Viết test/script mới

### Bước 1 — Tạo Page Object mới

Tạo file `pages/homePage.js`:

```js
import basePage from '../base/BasePage.js';
import { short_timeout } from '../utils/constant.js';

export default class HomePage extends basePage {
    constructor(driver, platform = 'android') {
        super(driver);
        this.platform = platform;
    }

    // --- Locators ---
    welcomeText() {
        return this.platform === 'android'
            ? { type: 'accessibility_id', value: 'Welcome' }
            : { type: '', value: '' };
    }

    logoutBtn() {
        return this.platform === 'android'
            ? { type: 'id', value: 'com.example.sampleapp:id/btnLogout' }
            : { type: '', value: '' };
    }

    // --- Actions ---
    async assertWelcomeVisible() {
        await this.assertVisible(this.welcomeText(), true);
    }

    async logout() {
        await this.click(this.logoutBtn());
    }
}
```

### Bước 2 — Đăng ký Page Object vào TestContext

Mở [base/TestContext.js](base/TestContext.js):

```js
// 1. Import
import homePage from '../pages/homePage.js';

// 2. Thêm vào PAGE_REGISTRY
const PAGE_REGISTRY = {
    loginPage: loginPage,
    homePage: homePage,        // ← thêm dòng này
};

// 3. Thêm getter
get homePage() { return this._getPage('homePage'); }
```

### Bước 3 — Tạo test data (nếu cần)

`data/home.json`:
```json
{
    "expectedTitle": "Welcome to Sample App"
}
```

### Bước 4 — Viết test spec

Tạo `e2e/home.test.js`:

```js
import { before, describe, it } from 'mocha';
import { setupTest, registerCleanupHooks } from '../utils/fixtures.js';

describe('Home screen flow', function () {
    let context, helper, credentials, data;

    before(async () => {
        ({ context, helper, credentials } = await setupTest('associate.admin'));
        data = await helper.readJSON('data/home.json');
        // Login trước
        await context.loginPage.loginAssociateAssistantWithPIN(
            credentials.username,
            credentials.password
        );
    });

    it('Should show welcome screen after login', async () => {
        await context.homePage.assertWelcomeVisible();
    });

    it('Should logout successfully', async () => {
        await context.homePage.logout();
    });

    registerCleanupHooks(() => ({ context, helper }));
});
```

### Bước 5 — Chạy test mới

```bash
npx mocha e2e/home.test.js --timeout 120000 --reporter mochawesome
```

Hoặc chạy tất cả test:
```bash
npx mocha "e2e/**/*.test.js" --timeout 120000 --reporter mochawesome
```

---

## 9. API tham khảo của BasePage

Tất cả Page Object đều kế thừa [base/BasePage.js](base/BasePage.js) và có sẵn các method sau:

| Method                                   | Mô tả                                       |
|------------------------------------------|---------------------------------------------|
| `findElement(locator, timeout?, retries?)` | Tìm element, tự retry                     |
| `click(locator)`                         | Click element                               |
| `setText(locator, text)`                 | Nhập text vào field                         |
| `getText(locator)`                       | Lấy `content-desc` của element              |
| `scrollTo(locator)`                      | Cuộn đến element                            |
| `scrollToBottom(maxTries?)`              | Cuộn xuống cuối màn hình                    |
| `selectDropdownOption(dropdown, option)` | Click dropdown rồi chọn option              |
| `clearAndSetText(del, field, search, text)` | Clear field cũ, nhập text, click search  |
| `clickAndSetText(locator, text)`         | Click rồi nhập                              |
| `clickSequence(...locators)`             | Click lần lượt nhiều element                |
| `assertVisible(locator, expected?)`      | Kiểm tra element hiển thị / không hiển thị  |
| `uploadFileToDevice(driver, local, device)` | Upload file lên device                   |

### Timeout constants ([utils/constant.js](utils/constant.js))

```js
long_timeout    = 15000  // 15s — mặc định cho findElement
medium_timeout  = 10000  // 10s
short_timeout   = 5000   // 5s
quick_timeout   = 1000   // 1s — pause giữa các retry
```

### Helpers ([utils/helpers.js](utils/helpers.js))

```js
helper.readJSON('data/your.json')       // đọc JSON, tự thay ${ENV_VAR}
helper.captureScreenshotOnFailure(ctx)  // chụp screenshot khi test fail
```

### Fixtures ([utils/fixtures.js](utils/fixtures.js))

```js
// Tạo context + đọc credentials
const { context, helper, credentials } = await setupTest('associate.admin');

// Đăng ký hooks tự động (screenshot khi fail + teardown)
registerCleanupHooks(() => ({ context, helper }));
```

---

## 10. Troubleshooting

| Lỗi                                              | Nguyên nhân & cách fix                                              |
|--------------------------------------------------|---------------------------------------------------------------------|
| `Could not find a connected Android device`     | Chạy `adb devices`, kiểm tra USB cable + USB Debugging               |
| `An unknown server-side error... appium`        | Đổi `APPIUM_PORT` trong `.env` (mặc định 4723)                       |
| `Cannot find module '../base/BasePage.js'`      | Import sai case → kiểm tra đúng `BasePage.js` (chữ B hoa)            |
| `ECONNREFUSED 127.0.0.1:4723`                   | Appium chưa chạy → set `APPIUM_AUTO_START=true` hoặc tự `npx appium` |
| `Element not found after N attempts`            | Locator sai hoặc element chưa render → tăng timeout, kiểm tra Inspector |
| Test pass nhưng app không hiện                   | `appPackage`/`appActivity` sai → dump lại bằng `adb shell dumpsys window` |
| Trong mạng công ty, Appium không kết nối được   | Set `NO_PROXY=127.0.0.1,localhost` trước khi run                     |

### Bật log debug Appium

Sửa [utils/platformConfig.js](utils/platformConfig.js):
```js
logLevel: 'debug',   // thay 'info' → 'debug'
```

### Check Appium môi trường

```bash
npx appium-doctor --android
```

---

## License

ISC
