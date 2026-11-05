# 后台 UI 设计变量

全局变量定义在 `src/index.css` 的 `:root` 中；公共组件契约在 `src/index.css` 与 `src/ui-standards.css` 中引用同一组变量。页面样式通过 Tailwind 主题别名复用这些变量，不另设独立主题。

## 色彩

| 用途 | 变量 | 值 |
| --- | --- | --- |
| 品牌蓝 / 信息 | `--color-primary` / `--color-info` | `#4C6AFF` |
| 成功 | `--color-success` | `#08CB94` |
| 警告 | `--color-warning` | `#F79D08` |
| 错误 | `--color-error` | `#F04134` |
| 标题 | `--color-text-title` | `#121212` |
| 强调文字 | `--color-text-strong` | `#292929` |
| 正文 | `--color-text-body` | `#595959` |
| 次要文字 | `--color-text-secondary` | `#888888` |
| 失效文字 | `--color-text-disabled` | `#B7B7B7` |
| 默认描边 | `--color-border` | `#D0D0D0` |
| 分割线 | `--color-divider` | `#E7E7E7` |
| 页面 / 浅灰背景 | `--color-page-bg` / `--color-bg-muted` | `#F6F6F6` |
| 次级背景 | `--color-bg-subtle` / `--color-sidebar-bg` | `#FAFAFA` |
| 内容容器 | `--color-container-bg` | `#FFFFFF` |

状态标签按各状态色混合白色生成 8% 背景和 40% 描边；状态文字继续使用蓝、绿、黄、红或中性色表达。对应变量为 `--color-{info,success,warning,error}-{bg,border}`。

## 字体与排版

优先字体：中文 PingFang SC，英文 SF UI Text，数字 D-DIN PRO，代码 Consolas；均提供系统回退。全局字号 / 行高变量：辅助 12/20、正文 14/22、较大正文 16/24、区块标题 18/26、页面标题 20/28、标题 24/32、展示标题 30/38 和 38/46。常规和强调字重为 400 / 600。

## 间距、圆角与组件尺寸

间距以 4px 为步进，变量为 `--space-1` 至 `--space-10`。小标签圆角 2px，控件和按钮 4px，后台卡片与弹窗 6px；胶囊使用完整圆角。常规控件 / 按钮高度 32px；小、大、超大按钮分别为 26、40、48px；状态标签 20px；表头和标准行高 48px；常规分页 32px；侧栏菜单行高 44px。

外壳继续沿用项目现有 80px 顶栏和 208px 展开侧栏，以保留原有布局。表格仅在各自的滚动容器内横向滚动。弹窗和卡片使用轻量阴影。

## 项目补充值

Figma 未提供对应数值、因而由项目补充的项目：品牌蓝悬停色 `--color-primary-hover: #6680FF`、按下色 `--color-primary-active: #3D55E6`；卡片、卡片悬停、浮层和 Tooltip 阴影；640px / 1024px 响应式断点；窄屏时保持导航层级并将侧栏置于页面内容上方。以上数值集中定义并可在本文件及 CSS 变量中统一调整。

## 顶栏与查询表单

桌面顶栏的 `--background-topbar` 采用 Figma 节点 `5012:9261` 的蓝色渐变，叠加白色基础背景。保留当前平台名称、节点名称、演示说明与用户信息；Logo 使用本项目原创的 SVG 数据节点图形。窄屏渐变 `--background-topbar-compact`、说明文字深色 `--color-topbar-notice` 和 Logo 节点点缀色 `--color-logo-accent` 为项目补充值。

主列表统一使用 `SearchPanel`、`SearchField` 和 `useSearchFilters`：编辑条件与已应用条件分离，点击查询或按回车后应用条件并回到第一页；重置同时恢复输入和结果。字段保持原有业务含义与选项，按钮和控件均为32px。查询区根据容器宽度默认显示1至3个字段，超出部分通过展开/收起显示，所有条件均参与查询。查询容器的800px / 1080px列数切换阈值为项目补充值。

## 主列表卡片与页签

主列表筛选使用独立的 `.content-card.ui-filter-card`，列表及其原有新增、导出等操作使用 `.content-card.ui-list-card`；两者在同一内容宽度内对齐，常规内边距20px、窄屏16px，卡片间距16px。`.ui-list-layout` 负责纵向排列，`.ui-list-toolbar` 统一操作行的间距及换行，不改变操作事件或列表内容。

主页面和列表子页签统一使用 `.ui-tabs` 下划线样式，高40px、常规文字14/22、选中600字重及品牌蓝2px底线，未选中使用正文灰色；常规间距32px，窄屏16px。以 `aria-selected` 表达当前项，保留键盘焦点样式和原有切换行为。
