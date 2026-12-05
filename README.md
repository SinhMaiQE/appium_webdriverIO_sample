# Mobile E2E Sample — Login Flow

Sample E2E automation cho ứng dụng mobile sử dụng **Appium + WebdriverIO + Mocha**.
Project này chỉ chứa luồng **Login** làm demo cho kiến trúc phân tầng (Spec → Flow → Screen → Core), dễ dàng mở rộng cho các flow khác.

---

## Mục lục

- [1. Yêu cầu hệ thống](#1-yêu-cầu-hệ-thống)
- [2. Cài đặt môi trường](#2-cài-đặt-môi-trường)
- [3. Setup thiết bị Android](#3-setup-thiết-bị-android)
- [4. Cấu hình project](#4-cấu-hình-project)
- [5. Chạy test](#5-chạy-test)
- [6. Kiến trúc project](#6-kiến-trúc-project)
- [7. Cách lấy locator của element](#7-cách-lấy-locator-của-element)
- [8. Viết test/script mới](#8-viết-testscript-mới)
- [9. API tham khảo](#9-api-tham-khảo)
- [10. Scale up](#10-scale-up)
- [11. Troubleshooting](#11-troubleshooting)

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
LOGIN_USERNAME=your_username
LOGIN_PASSWORD=your_password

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

Mặc định `ANDROID_APP_PACKAGE=com.example.sampleapp` (xem [src/config/settings.js](src/config/settings.js)). Package này cũng được dùng làm prefix cho mọi resource-id trong Screen Object (`rid('btnLogin')` → `com.example.sampleapp:id/btnLogin`), nên chỉ cần đổi **1 chỗ** trong `.env`:

```ini
ANDROID_APP_PACKAGE=com.your.app
ANDROID_APP_ACTIVITY=com.your.app.MainActivity
```

### Bước 5 — Nhiều profile cấu hình (nhiều thiết bị / môi trường)

Tạo thêm `.env.pixel7`, `.env.staging`, ... rồi chọn khi chạy:

```bash
npx cross-env ENV_FILE=.env.pixel7 npm test
```

Mọi biến đều có thể set trực tiếp trên CI (biến môi trường thật luôn được ưu tiên hơn file `.env`).

---

## 5. Chạy test

| Lệnh                     | Mô tả                                                             |
|--------------------------|-------------------------------------------------------------------|
| `npm test`               | Chạy toàn bộ spec E2E trong `tests/specs/**/*.spec.js`            |
| `npm run test:android`   | Ép chạy Android (`TEST_PLATFORM=android`)                         |
| `npm run test:ios`       | Ép chạy iOS (`TEST_PLATFORM=ios`)                                 |
| `npm run test:smoke`     | Chỉ chạy test có tag `@smoke` trong tên                           |
| `npm run test:unit`      | Unit test của chính framework — **không cần Appium/thiết bị**, chạy trong vài ms |
| `npm run report:merge`   | Gộp nhiều report JSON (vd. từ nhiều shard CI) thành 1 HTML        |
| `npm run clean`          | Xóa thư mục `reports/`                                            |

Chạy 1 file hoặc lọc theo tên:
```bash
npx mocha tests/specs/auth/login.spec.js
npx mocha --grep "phone lock"
```

Appium được start **1 lần cho cả lượt chạy** (root hook), chờ đến khi `/status` sẵn sàng thay vì sleep cứng. Nếu đã có Appium đang chạy ở `APPIUM_HOST:APPIUM_PORT` thì framework dùng lại server đó. `NO_PROXY=127.0.0.1,localhost` được set tự động.

### Xem report

```
reports/mochawesome/<status>_<datetime>-report.html   # report HTML
reports/mochawesome/artifacts/...                     # screenshot + UI hierarchy (.xml) khi fail
reports/logs/appium-<port>.log                        # log Appium server
```

Screenshot khi fail được đính trực tiếp vào report HTML.

---

## 6. Kiến trúc project

### Các tầng

```
 tests/specs  ──►  flows  ──►  screens  ──►  core (BaseScreen, locators, driver, appium)  ──►  config
  (cái gì)        (nghiệp vụ    (1 màn hình:     (hành động chung, không biết gì về app)         (.env → settings)
                  nhiều màn)    locator + action)
```

Quy tắc phụ thuộc: tầng trên chỉ gọi tầng dưới.
- **Spec** chỉ gọi `ctx.flows.*` / `ctx.screens.*` và data — không có locator, không gọi driver.
- **Flow** ghép nhiều screen thành 1 nghiệp vụ — không có locator.
- **Screen** khai báo locator theo từng platform + action của đúng 1 màn hình.
- **Core** không import gì từ `screens/` hay `flows/`.

### Cấu trúc thư mục

```
.
├── apps/                          # build.apk / build.ipa
├── data/
│   └── login.json                 # Test data, secrets dạng ${ENV_VAR}
├── src/
│   ├── config/
│   │   ├── env.js                 # Load .env / ENV_FILE, parse + validate biến
│   │   ├── settings.js            # Toàn bộ cấu hình runtime (1 nguồn duy nhất)
│   │   ├── capabilities.js        # Capabilities Android / iOS
│   │   └── timeouts.js
│   ├── core/
│   │   ├── appium/AppiumServer.js # Start/stop Appium, health-check /status
│   │   ├── driver/DriverFactory.js# Tạo / hủy session
│   │   ├── locators/
│   │   │   ├── by.js              # by.id(), by.accessibilityId(), by.iosPredicate()...
│   │   │   └── defineLocators.js  # Locator theo platform + báo lỗi rõ khi thiếu
│   │   ├── screen/BaseScreen.js   # tap, type, find, scrollIntoView, assertVisible...
│   │   └── logger/logger.js
│   ├── screens/
│   │   ├── index.js               # Registry screen (thêm 1 dòng / screen)
│   │   ├── androidId.js           # rid('x') → <appPackage>:id/x
│   │   ├── onboarding/            # PolicyScreen, LoginOptionScreen
│   │   └── auth/                  # RegistrationScreen, AccountLoginScreen, ScreenLockScreen, MpinScreen
│   ├── flows/
│   │   ├── index.js               # Registry flow
│   │   └── LoginFlow.js
│   ├── support/
│   │   ├── TestContext.js         # 1 session + screens/flows lazy
│   │   ├── data/DataLoader.js     # loadData(), getAccount()
│   │   ├── artifacts/             # Screenshot + page source khi fail
│   │   └── mocha/
│   │       ├── rootHooks.js       # Appium 1 lần / lượt chạy
│   │       └── useTestContext.js  # Session / describe + cleanup
│   └── index.js                   # Public API cho spec
├── tests/
│   ├── specs/<feature>/*.spec.js  # E2E
│   └── unit/*.test.js             # Test framework (không cần device)
├── .mocharc.cjs                   # Config E2E
├── .mocharc.unit.cjs              # Config unit
└── .env.example
```

---


## 7. Cách lấy locator của element

Có 3 cách phổ biến:

### Cách 1 — Appium Inspector (khuyến nghị)

1. Tải [Appium Inspector](https://github.com/appium/appium-inspector/releases).
2. Start Appium server: `npx appium`.
3. Mở Inspector, điền capabilities (giống [src/config/capabilities.js](src/config/capabilities.js)):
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

Locator được tạo bằng `by.*` và khai báo **theo từng platform** trong `static locators` của Screen:

```js
by.id('com.your.app:id/btnLogin')                  // resource-id (Android) / name (iOS)
rid('btnLogin')                                    // shortcut: <ANDROID_APP_PACKAGE>:id/btnLogin
by.accessibilityId('Login')                        // content-desc (Android) / accessibilityIdentifier (iOS)
by.uiautomator('new UiSelector().text("OK")')      // Android
by.iosPredicate('label == "OK"')                   // iOS
by.iosClassChain('**/XCUIElementTypeButton[`label == "OK"`]')
by.xpath('//android.widget.Button[@text="OK"]')
```

> **Ưu tiên**: `accessibilityId` > `id` > `uiautomator` / `iosPredicate` / `iosClassChain` > `xpath` (xpath chậm và dễ vỡ).

Nếu một locator chưa khai báo cho platform đang chạy, test fail ngay với lỗi rõ ràng:
`Locator "AccountLoginScreen.loginBtn" is not defined for platform "ios"`.

---

## 8. Viết test/script mới

Ví dụ thêm màn hình Home và test logout.

### Bước 1 — Tạo Screen Object

`src/screens/home/HomeScreen.js`:

```js
import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { by } from '../../core/locators/by.js';
import { rid } from '../androidId.js';

export default class HomeScreen extends BaseScreen {
  static locators = defineLocators('HomeScreen', {
    welcomeText: { android: by.accessibilityId('Welcome'), ios: by.accessibilityId('Welcome') },
    logoutBtn:   { android: rid('btnLogout'),               ios: by.accessibilityId('Logout') },
  });

  get trait() { return this.el.welcomeText; }   // dùng cho waitForScreen()

  async logout() {
    await this.tap(this.el.logoutBtn);
  }
}
```

### Bước 2 — Đăng ký vào registry (1 dòng)

[src/screens/index.js](src/screens/index.js):
```js
import HomeScreen from './home/HomeScreen.js';

export const SCREENS = Object.freeze({
  // ...
  home: HomeScreen,      // ← dùng được ngay: ctx.screens.home
});
```

Không cần sửa `TestContext`. Flow mới làm tương tự trong [src/flows/index.js](src/flows/index.js).

### Bước 3 — (Tuỳ chọn) Tạo Flow nếu nghiệp vụ đi qua nhiều màn hình

```js
export default class LogoutFlow {
  constructor(ctx) { this.screens = ctx.screens; }

  async logout() {
    await this.screens.home.waitForScreen();
    await this.screens.home.logout();
    await this.screens.loginOption.waitForScreen();
  }
}
```

### Bước 4 — Test data

Thêm vào `data/*.json`, secrets dùng placeholder `${ENV_VAR}`:
```js
import { loadData, getAccount } from '../../../src/index.js';

const account = getAccount('associate');                 // data/login.json → accounts.associate
const home = loadData('home.json', 'expected');          // data/home.json  → expected
```
Biến môi trường thiếu → báo lỗi ngay tên biến cần set.

### Bước 5 — Viết spec

`tests/specs/home/home.spec.js`:

```js
import { before, describe, it } from 'mocha';
import { getAccount, useTestContext } from '../../../src/index.js';

describe('Home', function () {
  const ctx = useTestContext();          // 1 session cho cả describe, tự screenshot khi fail, tự cleanup

  before(async () => {
    await ctx().flows.login.loginWithPhoneLock(getAccount('associate'));
  });

  it('@smoke shows welcome screen after login', async () => {
    await ctx().screens.home.waitForScreen();
  });

  it('logs out', async () => {
    await ctx().screens.home.logout();
  });
});
```

`useTestContext({ platform: 'ios', capabilities: { 'appium:language': 'vi' } })` để override cho riêng 1 suite.

### Bước 6 — Chạy

```bash
npx mocha tests/specs/home/home.spec.js
npm run test:unit      # kiểm tra mọi screen đã đăng ký có locator hợp lệ
```

---

## 9. API tham khảo

### BaseScreen ([src/core/screen/BaseScreen.js](src/core/screen/BaseScreen.js))

| Method                                      | Mô tả                                                  |
|---------------------------------------------|--------------------------------------------------------|
| `this.el.<name>`                            | Locator của platform hiện tại                          |
| `find(locator, { timeout?, retries? })`     | Chờ element hiển thị, tự retry                         |
| `findAll(locator)`                          | Danh sách element                                      |
| `tap(locator)` / `tapSequence(...locators)` | Tap 1 / nhiều element lần lượt                         |
| `type(locator, text, { clear? })`           | Nhập text (mặc định clear trước)                       |
| `getText(locator)` / `getAttribute(l, name)`| Đọc text / attribute                                   |
| `selectOption(dropdown, option)`            | Mở dropdown rồi chọn                                   |
| `scrollIntoView(locator, { direction?, maxScrolls? })` | Swipe đến khi element hiển thị (Android + iOS) |
| `scrollToEnd(maxSwipes?)`                   | Cuộn tới cuối                                          |
| `isVisible(locator, timeout?)`              | `true/false`, không throw                              |
| `waitForHidden(locator, timeout?)`          | Chờ element biến mất                                   |
| `waitForScreen()`                           | Chờ `trait` của screen hiển thị                        |
| `assertVisible(locator, expected?)`         | Assert hiển thị / không hiển thị                       |
| `hideKeyboard()`                            | Ẩn bàn phím nếu đang mở                                |
| `pushFile(localPath, devicePath)`           | Đẩy file lên thiết bị                                  |
| `isAndroid` / `isIOS`                       | Rẽ nhánh theo platform khi thật sự cần                 |

### Support

```js
useTestContext(options?)      // trong describe: trả về getter ctx()
ctx().screens.<key>           // Screen Object (lazy, cache theo session)
ctx().flows.<key>             // Flow
ctx().driver                  // WebdriverIO driver (chỉ dùng khi thật cần)
loadData(file, dotPath?)      // đọc data/<file>, thay ${ENV}
getAccount(role)              // data/login.json → accounts.<role>
settings                      // cấu hình runtime đã parse
```

### Biến môi trường chính

| Biến                        | Mặc định              | Ý nghĩa                                     |
|-----------------------------|-----------------------|---------------------------------------------|
| `TEST_PLATFORM`             | `android`             | `android` \| `ios`                          |
| `ENV_FILE`                  | `.env`                | File cấu hình cần load                      |
| `APPIUM_HOST` / `APPIUM_PORT` | `127.0.0.1` / `4723` |                                             |
| `APPIUM_AUTO_START`         | `true`                | `false` nếu tự start Appium / dùng grid     |
| `ELEMENT_TIMEOUT`           | `15000`               | Timeout chờ element (ms)                    |
| `MOCHA_RETRIES`             | `0`                   | Retry test fail (giảm flaky trên CI)        |
| `UNINSTALL_APP_AFTER_RUN`   | `true`                | Gỡ app sau mỗi session                      |
| `NO_RESET` / `FULL_RESET`   | `false`               | Capabilities reset của Appium               |
| `LOG_LEVEL` / `WDIO_LOG_LEVEL` | `info` / `warn`    | Log framework / WebdriverIO                 |

Đầy đủ trong [.env.example](.env.example) và [src/config/settings.js](src/config/settings.js).

---

## 10. Scale up

- **Nhiều thiết bị song song**: mỗi thiết bị 1 file `.env.<device>` với `ANDROID_UDID` và `APPIUM_PORT` khác nhau, chạy mỗi profile ở 1 process / 1 job CI. Sau đó `npm run report:merge` để gộp report.
- **Chia shard theo feature**: `npx mocha tests/specs/auth` / `tests/specs/home` ở các job khác nhau.
- **Thêm iOS**: chỉ cần bổ sung key `ios:` cho locator trong từng Screen — spec và flow giữ nguyên.
- **Cloud / Grid (BrowserStack, Sauce, Appium grid)**: `APPIUM_AUTO_START=false`, trỏ `APPIUM_HOST`/`APPIUM_PORT` vào grid, thêm capability cần thiết qua `useTestContext({ capabilities })` hoặc trong [src/config/capabilities.js](src/config/capabilities.js).
- **CI gate rẻ**: chạy `npm run test:unit` trên mọi commit — phát hiện locator sai cú pháp, screen chưa đăng ký, data thiếu key mà không cần thiết bị.

---

## 11. Troubleshooting

| Lỗi                                                  | Nguyên nhân & cách fix                                              |
|------------------------------------------------------|---------------------------------------------------------------------|
| `Could not find a connected Android device`          | Chạy `adb devices`, kiểm tra cáp USB + USB Debugging, `ANDROID_UDID` |
| `Appium exited with code ... during startup`         | Xem `reports/logs/appium-<port>.log`; thường do port bận → đổi `APPIUM_PORT` |
| `Appium did not become ready within ... ms`          | Máy chậm → tăng `APPIUM_START_TIMEOUT`                              |
| `Test data ... needs env LOGIN_USERNAME`             | Chưa điền biến trong `.env`                                         |
| `Locator "X.y" is not defined for platform "ios"`    | Thêm key `ios:` cho locator đó trong Screen                         |
| `Unknown screen "home"`                              | Chưa thêm vào [src/screens/index.js](src/screens/index.js)          |
| `Element not displayed after N attempt(s)`           | Locator sai hoặc màn hình chưa tới → kiểm tra bằng Appium Inspector, xem screenshot + `.xml` trong `reports/mochawesome/artifacts` |
| Test pass nhưng app không hiện                        | `ANDROID_APP_PACKAGE`/`ANDROID_APP_ACTIVITY` sai → `adb shell dumpsys window` |

### Bật log debug

```ini
LOG_LEVEL=debug          # log framework (in cả capabilities)
WDIO_LOG_LEVEL=debug     # log WebdriverIO
```

### Check Appium môi trường

```bash
npx appium driver doctor uiautomator2
```
