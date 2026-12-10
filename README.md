# Noir

> 一款 OLED 暗色风格的本地视频播放器，基于 React Native 构建，支持 Android 与 iOS。

<p align="center">
  <img src="https://img.shields.io/badge/react--native-0.86-61DAFB?style=flat&logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/typescript-5.8-3178C6?style=flat&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat" alt="License" />
  <img src="https://img.shields.io/badge/platform-android%20%7C%20ios-lightgrey?style=flat" alt="Platform" />
</p>

自动扫描设备本地视频，按目录聚合成文件夹，以纯黑界面搭配毛玻璃控件呈现——所有 UI 在画面之上渐隐，让播放内容成为唯一焦点。

## 预览

<!-- TODO: 补充截图 -->

| 首页                 | 文件夹                   | 播放页                    |
| -------------------- | ------------------------ | ------------------------- |
| _文件夹网格，含汇总_ | _视频网格，含时长与日期_ | _全屏播放 + 覆盖式控制栏_ |

## 功能

### 视频浏览器

- 启动时自动申请权限并扫描本地视频，按所在目录聚合为文件夹
- Android 扫描 `DCIM` / `Movies` / `Download` / `Pictures` / `Android/media`，递归深度最多 3 层并去重
- iOS 扫描应用沙盒的 `Documents` 目录
- 支持 8 种视频格式：`.mp4` `.mov` `.mkv` `.avi` `.webm` `.3gp` `.m4v` `.wmv`
- 文件夹卡片展示视频数量与总大小；视频卡片展示时长、文件大小和最后修改日期
- 下拉刷新或点击刷新按钮触发重新扫描；从后台切回前台时自动重扫
- 扫描过程中展示骨架屏
- `FlatList` 开启窗口化渲染（`windowSize` / `maxToRenderPerBatch` / `removeClippedSubviews`），长列表流畅滚动
- 响应式列数：首页 2 / 3 列，文件夹页 2 / 3 / 4 列

### 播放器

- 全屏沉浸式播放，自定义覆盖式控件，无原生播放栏
- 单击画面切换控件显隐，播放中无操作 4 秒后自动隐藏
- 双击左侧 / 右侧快退 / 快进 10 秒，双击中间播放 / 暂停
- 上下滑动调节：左半屏亮度（画面遮罩）、右半屏音量，并显示 HUD
- 基于 `PanResponder` 的可拖拽进度条，实时显示当前时间 / 总时长
- 底部控制栏：上一个 / 下一个、±10 秒、播放暂停、静音、倍速
- 倍速面板：0.5× / 0.75× / 1× / 1.25× / 1.5× / 1.75× / 2×
- 画面比例切换（适应 / 填充），播放结束显示重播入口
- 缓冲时显示加载指示器；播放出错页提供重试按钮

### 稳定性

- **ErrorBoundary** 捕获渲染异常，展示错误信息并提供“重试”，避免白屏
- 控件淡入淡出与倍速面板动画均使用 `useNativeDriver`
- 刷新操作带防抖锁，避免前后台切换与下拉刷新并发执行
- 远程/异步调用均有异常捕获与降级（权限、扫描、语言检测、语言持久化）

### 国际化

- 自动跟随系统语言，基于 `react-native-localize` 检测，检测失败回退简体中文
- 支持 5 种语言：简体中文 / 繁體中文 / 日本語 / 한국어 / English
- 首页右上角齿轮进入 **设置 → 语言**，可手动切换并即时生效
- 语言选择持久化到 AsyncStorage（`@noir/language`），下次启动自动恢复
- 翻译覆盖 UI 文本、格式化输出、Android 权限弹窗等全部面向用户的字符串

### 设计

- 全局 `#000000` OLED 纯黑背景——OLED 屏幕下功耗更低，画面沉浸感更强
- 毛玻璃控件：半透明叠加层 + 细边框 + 连续圆角
- `#0A84FF` 天蓝色强调色，`#FF453A` 错误色
- 圆角卡片与胶囊形按钮，控件使用 `Animated` 驱动渐隐渐显

## 技术栈

| 层级     | 库 / 工具                                             | 版本 |
| -------- | ----------------------------------------------------- | ---- |
| 框架     | React Native（新架构 + Hermes）                       | 0.86 |
| 语言     | TypeScript（`strict` + `noUncheckedIndexedAccess`）   | 5.8  |
| 导航     | `@react-navigation/native-stack`                      | 7    |
| 视频播放 | `react-native-video`                                  | 6    |
| 文件系统 | `react-native-fs`                                     | 2    |
| 本地存储 | `@react-native-async-storage/async-storage`           | 3    |
| 安全区域 | `react-native-safe-area-context`                      | 5    |
| 原生屏幕 | `react-native-screens`                                | 4    |
| 国际化   | `i18next` + `react-i18next` + `react-native-localize` | -    |
| 代码检查 | ESLint（`@react-native/eslint-config`）               | 8    |
| 格式化   | Prettier                                              | 2.8  |
| 测试     | Jest（`@react-native/jest-preset`）                   | 29   |

## 项目结构

```text
video-player/
├── src/
│   ├── types/
│   │   ├── video.ts              # VideoItem / VideoFolder 数据接口
│   │   └── navigation.ts         # 路由参数类型 RootStackParamList
│   ├── theme/
│   │   ├── colors.ts             # OLED 暗色主题色彩常量
│   │   └── constants.ts          # 视频扩展名、扫描深度、定时器间隔等常量
│   ├── i18n/
│   │   ├── index.ts              # i18next 初始化 + 系统语言检测 + setLanguage
│   │   ├── languages.ts          # 支持的语言清单与类型守卫
│   │   ├── storage.ts            # 语言选择读写 AsyncStorage
│   │   ├── resources.ts          # 各语言翻译资源导入汇总
│   │   ├── types.ts              # 翻译 Key 的 TypeScript 类型约束
│   │   └── locales/              # en / zh-Hans / zh-Hant / ja / ko
│   ├── utils/
│   │   ├── format.ts             # 时长 / 文件大小 / 日期格式化 + 文件 URI 编码
│   │   ├── library.ts            # 按目录聚合文件夹、排序与命名
│   │   ├── permissions.ts        # Android 存储权限请求封装
│   │   └── videoScanner.ts       # 基于 RNFS 的递归扫描
│   ├── hooks/
│   │   ├── useLocalVideos.ts     # 权限申请 → 扫描 → 刷新 完整生命周期
│   │   ├── useAppState.ts        # AppState 前台监听封装
│   │   ├── useVideoPlayback.ts   # 播放状态、控件显隐、倍速音量等
│   │   └── usePlayerGestures.ts  # 单击 / 双击 / 竖向滑动手势与 HUD
│   ├── context/
│   │   └── LibraryContext.tsx    # 全局媒体库 Provider（仅扫描一次）
│   ├── components/
│   │   ├── EmptyState.tsx        # 骨架屏 / 无权限 / 无视频三种状态
│   │   ├── ErrorBoundary.tsx     # 错误边界（类组件 + 函数子组件配合 useTranslation）
│   │   ├── FolderCard.tsx        # 文件夹卡片（React.memo）
│   │   ├── VideoTile.tsx         # 视频卡片（React.memo）
│   │   ├── SeekBar.tsx           # PanResponder 进度条（ref 模式避免闭包过期）
│   │   ├── PlayerControls.tsx    # 毛玻璃播放控件（顶栏 + 居中按钮 + 底部面板）
│   │   ├── SpeedSheet.tsx        # 底部倍速选择面板
│   │   └── icons.tsx             # 纯 View 绘制的图标集合（无图标库）
│   ├── screens/
│   │   ├── HomeScreen.tsx        # 首页：文件夹网格 + 设置 / 刷新入口
│   │   ├── FolderScreen.tsx      # 文件夹页：视频网格
│   │   ├── PlayerScreen.tsx      # 播放页：Video + 控件 + 手势 + 错误状态
│   │   └── SettingsScreen.tsx    # 设置页：语言切换
│   └── navigation/
│       └── AppNavigator.tsx      # 原生堆栈导航（Home → Folder → Player，Settings）
├── __tests__/
│   ├── App.test.tsx              # App 渲染冒烟测试
│   ├── PlayerScreen.test.tsx     # 播放页渲染冒烟测试
│   ├── format.test.ts            # 格式化工具单元测试
│   └── library.test.ts           # 文件夹聚合逻辑单元测试
├── __mocks__/                    # Jest 自动加载的原生模块 Mock
│   ├── react-native-fs.ts
│   ├── react-native-video.ts
│   ├── react-native-localize.ts
│   └── @react-native-async-storage/async-storage.ts
├── android/                      # Kotlin 入口、多语言 app 名称、Gradle 配置
├── ios/                          # AppDelegate、Info.plist、Podfile、Xcode 工程
├── App.tsx                       # 根组件：ErrorBoundary → I18nextProvider → LibraryProvider → SafeAreaProvider → NavigationContainer
├── index.js                      # AppRegistry.registerComponent 入口
├── app.json                      # name（JS 模块名）+ displayName（Noir）
├── tsconfig.json                 # TypeScript 严格模式
├── jest.config.js                # Jest 配置（含 transform 白名单）
├── metro.config.js               # Metro 打包配置
├── babel.config.js
├── .eslintrc.js
├── .prettierrc.js
├── .editorconfig
└── README.md
```

> 应用标识：`app.json` 的 `name` 固定为 `AwesomeProject`（JS 模块名，需与原生侧一致），`displayName` 为 `Noir`；Android 包名为 `com.awesomeproject`。修改模块名需同步 iOS `AppDelegate.swift` 的 `withModuleName`。

## 架构

### 数据流

```mermaid
flowchart TD
  A[requestStoragePermission] --> B["scanVideoLibrary<br/>RNFS.readDir 递归 · 最深 3 层 · 去重"]
  B --> C["buildVideoFolders<br/>按目录分组 · 按修改时间排序"]
  C --> D["LibraryProvider / useLocalVideos"]
  D --> E[HomeScreen 文件夹网格]
  E --> F[FolderScreen 视频网格]
  F --> G[PlayerScreen]
  G --> H[useVideoPlayback]
  G --> I[usePlayerGestures]
  G --> J[PlayerControls / SeekBar / SpeedSheet]
  D -. 下拉刷新 / 前台恢复 .-> A
```

媒体库只在 `LibraryProvider` 中扫描一次，两个列表页通过 `useLibrary()` 读取数据，并以可序列化的字符串 id（`folderId` / `videoId`）进行导航。

### 导航结构

```mermaid
flowchart LR
  Home -->|slide_from_right| Folder
  Folder -->|slide_from_right| Player
  Home -->|slide_from_right| Settings
```

- `Home` / `Folder` / `Settings`：竖屏，状态栏浅色内容
- `Player`：`fade` 过渡，支持横竖屏，隐藏状态栏与导航栏，禁用返回手势

### 设计决策

| 决策                           | 理由                                                                |
| ------------------------------ | ------------------------------------------------------------------- |
| **不使用图标库**               | 播放 / 暂停 / 箭头 / 齿轮均用 `View` 边框绘制，零原生链接风险       |
| **自定义 SeekBar**             | `PanResponder` 完全掌控手势，避免适配第三方滑块样式                 |
| **无第三方状态库**             | 仅 4 个页面，`Context` + `useState` / `useCallback` 已足够          |
| **RNFS 代替 CameraRoll**       | 可扫描任意目录（下载文件夹、Android/media），不局限于系统媒体库     |
| **不生成视频缩略图**           | 保持初始构建轻量；占位图标 + 播放按钮即刻可用                       |
| **ErrorBoundary**              | 捕获渲染时崩溃，展示“重试”而非白屏                                  |
| **提取自定义 Hook**            | `useVideoPlayback` / `usePlayerGestures` 降低 Screen 复杂度         |
| **语言选择持久化**             | AsyncStorage 恢复用户选择；启动时先恢复语言再渲染，避免闪回系统语言 |
| **TypeScript strict 模式**     | `strict` + `noUncheckedIndexedAccess` 编译期拦截潜在空值            |
| **所有事件处理器 useCallback** | 稳定 props 引用，配合 `React.memo` 减少无效重渲染                   |
| **SeekBar ref 模式**           | `getTimeFromX` / `onSeek` 存入 ref，`PanResponder` 始终读取最新值   |

## 快速开始

### 环境要求

| 工具        | 版本要求                       |
| ----------- | ------------------------------ |
| Node.js     | 22.11+                         |
| JDK         | 17                             |
| Android SDK | 36（minSdk 24 / targetSdk 36） |
| Xcode       | 16+（仅 macOS）                |
| Ruby        | 2.6.10+（仅 iOS）              |

> 如果尚未配置 React Native 开发环境，请先参考 [官方环境搭建指南](https://reactnative.dev/docs/set-up-your-environment)。

### 安装

```sh
git clone <仓库地址> video-player
cd video-player
npm install
```

#### iOS（仅 macOS）

```sh
bundle install
cd ios && pod install && cd ..
```

> 如果 `pod install` 失败，可尝试 `pod install --repo-update`。

### 运行

Metro 需要与构建命令分开两个终端：

```sh
# 终端 1：启动 Metro
npm start

# 终端 2：编译运行
npm run android    # Android 模拟器 / 真机
npm run ios        # iOS 模拟器（macOS）
```

新增原生依赖后，Android 会自动链接；iOS 需重新执行 `pod install`。

### 检查与测试

按以下顺序执行（后者依赖前者通过）：

```sh
npm run lint          # ESLint
npx tsc --noEmit      # TypeScript 类型检查
npm test              # Jest：4 个测试套件、37 个用例
npm run format:check  # Prettier 格式检查（可选）
```

## 发布

推送 `v*` 标签会触发 `.github/workflows/release.yml`：构建 Android Release APK 并发布到 GitHub Releases（预发布版本号带 `-` 时自动标记为 prerelease）。

- APK 产物：`Noir-<version>.apk`
- 可选签名 secrets：`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`
- 未配置签名 secrets 时回退使用 debug keystore

```sh
git tag v1.0.0
git push origin v1.0.0
```

## 权限说明

### Android

| 权限                    | API 级别          | 用途                    |
| ----------------------- | ----------------- | ----------------------- |
| `READ_MEDIA_VIDEO`      | 33+（Android 13） | 访问视频文件            |
| `READ_EXTERNAL_STORAGE` | ≤ 32              | 旧版本兼容（maxSdk 32） |

首次进入时依次请求 `READ_MEDIA_VIDEO` 与旧版权限；任一被授予即可扫描。权限弹窗中的标题、说明和按钮文案随系统语言自动翻译。

如被拒绝，可在应用内点击“打开设置”，或手动前往 **设置 → 应用 → Noir → 权限** 授权。

### iOS

无需运行时权限，应用仅扫描自身沙盒的 `Documents` 目录。当前 `Info.plist` 未开启文件共享，需要导入视频时可通过开发工具复制文件，或自行开启 `UIFileSharingEnabled` / `LSSupportsOpeningDocumentsInPlace`。

亮度手势调整的是画面遮罩（内容调暗），不会修改系统屏幕亮度；音量手势映射到播放器音量。

## 视频格式兼容性

| 格式      | 扩展名  | Android | iOS |
| --------- | ------- | ------- | --- |
| MPEG-4    | `.mp4`  | ✅      | ✅  |
| QuickTime | `.mov`  | ✅      | ✅  |
| Matroska  | `.mkv`  | ✅      | ⚠️  |
| AVI       | `.avi`  | ✅      | ⚠️  |
| WebM      | `.webm` | ✅      | ❌  |
| 3GPP      | `.3gp`  | ✅      | ✅  |
| M4V       | `.m4v`  | ✅      | ✅  |
| WMV       | `.wmv`  | ✅      | ❌  |

> iOS 的硬件加速解码仅覆盖 MP4 / MOV / M4V，其他格式可能失败或回退到软件解码。Android 端（ExoPlayer）原生支持以上全部格式。

## 路线图

- [ ] 视频缩略图（通过 `react-native-video` 跳帧截图）
- [ ] 后台音频播放
- [ ] 画中画（PiP）
- [ ] 跨文件夹播放队列
- [ ] 视频列表排序与格式筛选
- [ ] 应用内删除视频
- [ ] 扫描结果与播放进度缓存（AsyncStorage）
- [ ] “跟随系统语言”选项（清除手动选择）

## 参与贡献

1. Fork 本仓库
2. 创建功能分支：`git checkout -b feature/my-feature`
3. 遵循已有代码风格与 [AGENTS.md](AGENTS.md) 中的开发约定
4. 提交前执行 `npm run lint && npx tsc --noEmit && npm test`
5. 提交并推送，然后发起 Pull Request

## 许可证

[MIT](LICENSE) © 2026 Noir
