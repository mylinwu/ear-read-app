# Ear Read App 🎧

一个基于 Expo 和 React Native 开发的听书应用，支持订阅 JSON 格式的课程资源，提供音频播放、Markdown 文本阅读、进度同步及缓存管理等功能。

## ✨ 主要功能

- 📚 **课程订阅管理** - 支持 JSON 格式的课程资源订阅，自动缓存数据
- 🎵 **音频播放器** - 全局漂浮播放器，支持倍速控制、进度调节、后台播放
- 📖 **Markdown 阅读** - 优化的阅读体验，支持自动标记学习进度
- 📱 **现代化界面** - 简洁美观的 UI 设计，支持深色模式
- 💾 **离线缓存** - 音频文件本地缓存，支持离线播放
- 🔄 **断点续听** - 自动记录播放进度，下次打开继续播放

## 🛠 技术栈

- **框架**: Expo SDK 54 + React Native 0.81
- **路由**: Expo Router (文件路由)
- **状态管理**: Zustand + AsyncStorage
- **音频**: expo-audio
- **UI 组件**: Lucide React Native
- **样式**: React Native StyleSheet
- **语言**: TypeScript

## 🚀 快速开始

### 环境要求

- Node.js 18+
- pnpm 10+
- Expo CLI

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm start
```

在输出中，你会找到以下选项来打开应用：

- [开发构建](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android 模拟器](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS 模拟器](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go)

### 其他命令

```bash
# 在 Android 设备上运行
pnpm android

# 在 iOS 设备上运行
pnpm ios

# 在 Web 浏览器中运行
pnpm web
```

## 📁 项目结构

```txt
ear-read-app/
├── app/                    # 页面路由
│   ├── (tabs)/            # 底部标签页
│   ├── course/            # 课程相关页面
│   ├── episode/           # 节目详情页面
│   └── _layout.tsx        # 根布局
├── components/            # 可复用组件
│   ├── AudioProvider.tsx  # 音频上下文提供者
│   ├── FloatingPlayer.tsx # 漂浮播放器
│   └── ...                # 其他组件
├── hooks/                 # 自定义 Hooks
├── stores/                # 状态管理
├── utils/                 # 工具函数
├── constants/             # 常量定义
└── types/                 # TypeScript 类型定义
```

## 📖 使用说明

1. **订阅课程**: 在设置页面输入 JSON 格式的课程订阅地址
2. **浏览课程**: 在首页查看已订阅的课程列表
3. **开始学习**: 点击课程进入节目列表，选择要收听的节目
4. **音频播放**: 使用底部漂浮播放器控制播放
5. **查看文本**: 进入节目详情页面阅读配套的 Markdown 文本

## 🎯 核心特性

### 播放器功能

- 支持多种倍速播放 (1x, 1.25x, 1.5x, 1.75x, 2x)
- 播放列表管理，支持添加、删除、清空
- 进度条拖拽和时间显示
- 后台播放支持

### 学习进度

- 自动记录播放位置
- 标记已学习的节目
- 最近学习快速定位
- 断点续听功能

### 数据管理

- 课程数据本地缓存
- 音频文件缓存管理
- 学习进度持久化存储

## 🔧 开发指南

### 添加新功能

1. 在 `app/` 目录下创建新的页面组件
2. 在 `components/` 目录下创建可复用组件
3. 使用 `stores/` 中的状态管理
4. 遵循项目的代码规范和 TypeScript 类型定义

### 构建发布

```bash
# 构建 Android APK
expo build:android

# 构建 iOS IPA
expo build:ios
```

## 📄 许可证

本项目采用 MIT 许可证。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题或建议，请通过 GitHub Issues 联系我们。
