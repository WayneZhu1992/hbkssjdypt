# 跨省数据调用平台

基于 Google AI Studio 原始项目还原的可交互前端演示，包含统一字体、控件尺寸及列表横向滚动修复。

## 功能模块

- 数据合规验证：数据范围边界管控、数据用途合规审查、数据核验异常处置。
- 数据需求管理：需求发布、需求合规审核。
- 产品定价与交付：定价合规监管、交付履约管控、交付结果反馈。
- 全链路审计：日志管理、调用行为审查。

## 直接演示

下载仓库后，用浏览器打开 `preview/index.html`，不需要联网或 API Key。

也可执行 `python3 start_preview.py`，然后访问 http://127.0.0.1:8765/ 。该服务仅在本机运行。

## 开发与构建

需要 Node.js 22.12+（推荐 24）：

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run build
npm run build:offline
```

`dist/` 是常规静态网站产物；`preview/index.html` 是脚本、样式全部内嵌的独立演示文件。离线打包也会在项目上一级生成中文名称的 HTML。

项目的 `.npmrc` 已启用 `legacy-peer-deps`，兼容原包 Vite / esbuild 可选 peer 依赖声明。

## 技术栈与目录

React 19、TypeScript、Vite 8、Tailwind CSS 4、lucide-react。

- `src/components/modules/`：10 个业务页面。
- `src/components/common/`：导航、弹窗、分页、列表滚动等共享组件。
- `src/mock/initialData.ts`：演示初始数据。
- `src/ui-standards.css`：统一 UI 尺寸和表格滚动样式。
- `build-offline.mjs`：独立 HTML 打包脚本。

## 演示边界

这是前端模拟演示，未接入真实跨省数据接口、后台或数据库。修改保存在页面内存中，刷新后恢复初始数据。原项目未调用 Gemini，当前演示不需要填写 `.env`。
