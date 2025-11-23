# 🏀 HoopStrategist - 篮球战术板

一个现代化的篮球战术板应用，基于 React 构建，部署在 Cloudflare 平台。

A modern basketball tactics board built with React and deployed on Cloudflare.

![Demo](./ss.gif)

## ✨ 功能特性 / Features

- 🏀 交互式篮球场（全场/半场）/ Interactive basketball court (full/half)
- ✏️ 绘制战术和球员移动 / Draw plays and player movements
- 💾 保存和加载战术（localStorage）/ Save and load tactics (localStorage)
- 🤖 **AI 战术助手**（支持 OpenAI / DeepSeek / Google / Anthropic）/ **AI Tactics Assistant** (OpenAI / DeepSeek / Google / Anthropic)
- 🌐 多语言支持（中文/English）/ Multi-language support
- 📱 平板触控友好 / Touch-friendly for tablets
- 🎬 战术回放动画 / Playback animations
- 🎨 多种主题和样式 / Multiple themes and styles

## 🚀 技术栈 / Tech Stack

- **前端 / Frontend**: React 19 + TypeScript + Vite
- **部署 / Deployment**: Cloudflare Pages
- **存储 / Storage**: localStorage (浏览器本地存储)
- **构建工具 / Build Tool**: Wrangler

## 📦 快速开始 / Quick Start

### 1. 安装依赖 / Install Dependencies

```bash
pnpm install
```

### 2. 配置 AI 助手（可选）/ Configure AI Assistant (Optional)

```bash
# 复制环境变量模板 / Copy env template
cp .dev.vars.example .dev.vars

# 编辑 .dev.vars，配置你选择的 AI 提供商
# Edit .dev.vars and configure your chosen AI provider
# 只需设置 3 个环境变量 / Only 3 variables needed:
# AI_API_KEY=your-api-key
# AI_BASE_URL=https://api-endpoint/v1
# AI_MODEL=model-name
```

### 3. 本地开发 / Local Development

```bash
# 启动开发服务器 / Start dev server
pnpm run dev
```

访问 / Visit: http://localhost:8788

### 4. 部署 / Deploy

```bash
# 配置生产环境密钥 / Configure production secrets
npx wrangler pages secret put AI_API_KEY
npx wrangler pages secret put AI_BASE_URL
npx wrangler pages secret put AI_MODEL

# 部署 / Deploy
npm run deploy
```

## 💡 使用说明 / Usage

1. **选择工具** / Select Tool: 指针、移动球员、画笔
2. **绘制战术** / Draw Plays: 在球场上绘制路线和移动
3. **保存战术** / Save Plays: 点击保存按钮，输入名称
4. **加载战术** / Load Plays: 从战术库中选择已保存的战术
5. **回放动画** / Playback: 点击播放按钮查看战术动画
6. **AI 教练** / AI Coach: 点击聊天按钮咨询战术建议

## 🌟 特色功能 / Highlights

### 本地存储 / Local Storage

- 战术保存在浏览器 localStorage
- 无需登录，即开即用
- 数据完全私密

### 🤖 AI 战术助手 / AI Tactics Assistant

- **多 AI 提供商支持**：DeepSeek、OpenAI
- **实时战术分析**：基于当前球员站位智能分析局势
- **专业战术建议**：提供挡拆、三角进攻、快攻等多种战术
- **可视化演示**：点击即可演示战术中的球员移动
- **多语言支持**：中英文无缝切换

**使用方法：**

1. 点击右下角紫色星星图标 ✨
2. 输入问题，如"根据当前站位，给红色方提供进攻战略"
3. 查看 AI 生成的 2-3 个战术选项
4. 点击播放按钮演示战术

## 🤝 贡献 / Contributing

欢迎提交 Issue 和 Pull Request！

Contributions are welcome! Feel free to submit issues and PRs.

### 贡献指南 / Contribution Guidelines

1. Fork 本仓库 / Fork the repository
2. 创建特性分支 / Create a feature branch
3. 提交更改 / Commit your changes
4. 推送到分支 / Push to the branch
5. 创建 Pull Request / Create a Pull Request

## 📄 许可证 / License

MIT

---

**Made with ❤️ for basketball coaches and players**

**为篮球教练和球员打造 🏀**
