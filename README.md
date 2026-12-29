# Admin Insight

一个基于 React 的后台管理练习项目，覆盖了路由、数据请求、状态管理、接口 Mock、表单验证、登录鉴权、UI 组件与本地持久化等现代前端常见工程组合。

- **用户数据**：基于 zustand（用户 / 登录分片）+ idb-keyval 持久化到 IndexedDB，MSW Mock 直接读写该持久化 store，实现了用户增删改查（CRUD）与分页的完整链路；
- **表单校验**：react-hook-form + zod，且校验规则（`zod/mini`）在前端表单与 mock 接口入参之间复用；`id` / `createTime` / `updateTime` 为服务端生成的系统字段，不参与表单与接口校验；
- **登录鉴权**：MSW 模拟登录接口与 Cookie 登录态（token 有效期 2 小时），登录状态经 react-query 缓存，路由 middleware 实现登录拦截与登录后重定向；
- **UI 与样式**：Tailwind CSS 4 + shadcn/ui（Base UI 风格），明 / 暗主题通过 Context + useState 管理。

## 技术栈

| 领域 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript |
| 构建 | Vite 8 |
| 路由 | react-router 8（`createBrowserRouter` + 路由 `middleware` 鉴权） |
| 服务端状态 | @tanstack/react-query |
| 客户端状态 | zustand（`persist` 中间件持久化，用户 / 登录分片 `slices`） |
| 表单方案 | react-hook-form（表单状态与校验）+ zod（数据校验，`zod/mini`） |
| 本地持久化 | idb-keyval（IndexedDB 封装） |
| UI 组件 | shadcn/ui（base-nova 风格，基于 @base-ui/react）+ lucide-react 图标 |
| 样式方案 | Tailwind CSS 4 + CSS 变量主题，部分遗留页面样式使用 Sass（SCSS Modules） |
| 接口 Mock | MSW（Mock Service Worker） |
| 代码质量 | ESLint（flat config，`@tanstack/eslint-plugin-query`）+ husky（pre-commit 钩子） |

## 快速开始

环境要求：Node.js 18+（当前项目基于 Node 24 开发验证），包管理器使用 **pnpm**（可通过 Corepack 启用：`corepack enable`）。

```bash
pnpm install
pnpm dev
```

开发服务器默认运行在 `http://localhost:5173`。

## 可用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器（含 HMR） |
| `pnpm build` | 先执行 TypeScript 类型检查，再生成生产构建产物到 `dist/` |
| `pnpm preview` | 本地预览生产构建产物 |
| `pnpm lint` | 运行 ESLint 检查 |

## 提交钩子（husky）

项目通过 [husky](https://typicode.github.io/husky/) 在 `git commit` 前自动执行 ESLint 检查，lint 未通过（存在 error）时提交会被阻断，保证合入代码质量：

- 钩子文件位于 [.husky/pre-commit](.husky/pre-commit)，内容为 `pnpm lint`；
- 安装依赖时由 package.json 的 `prepare: husky` 脚本自动激活钩子，无需手动配置（`core.hooksPath` 指向 `.husky/_`）；
- 紧急情况下可使用 `git commit --no-verify` 临时绕过（不建议日常使用）。

## 项目结构

```
src/
├── assets/            # SCSS Modules（用户卡片、表单、用户列表等遗留页面样式）
├── components/
│   ├── ui/            # shadcn/ui 组件（button、table、dialog、select、pagination、sidebar、calendar、popover 等）
│   ├── app-sidebar.tsx# 侧边栏，基于路由配置（handle.breadcrumb）自动生成菜单
│   ├── form-item.tsx  # 通用表单字段（label + 控件 + 错误提示）
│   └── diy-select.tsx # 受控下拉（性别 / 学历选择）
├── hooks/
│   └── use-mobile.ts  # 移动端断点判断（用于响应式 sidebar）
├── lib/
│   ├── type.ts        # 通用类型与守卫（RouteHandle、UserInfo、Sex、Education、Role、UserStatus、图表通用类型等）
│   ├── user-schema.ts # 用户表单校验 schema（前端表单与 mock 接口共用，系统字段不校验）
│   ├── login-schema.ts# 登录表单校验 schema
│   └── utils.ts       # shadcn 的 cn 工具
├── mocks/
│   ├── users.ts       # MSW 用户 CRUD handler（zod 入参校验 + 分页）
│   ├── login.ts       # MSW 登录 / 登录态 / 登出 handler（token 校验 + 2 小时过期）
│   └── index.ts       # setupWorker 创建并导出 worker 实例
├── store/
│   ├── persist.ts     # useAppStore：合并用户 / 登录分片，persist 到 IndexedDB，导出 waitForHydration
│   ├── persist-slices/ # 分片定义：user（用户 CRUD）、login（登录信息）
│   ├── persist-storage.ts # 基于 idb-keyval 实现的 Storage 适配器
│   └── global.ts      # 全局 loading 状态（useGlobalStore）
├── utils/
│   ├── base.ts        # 性别 / 学历 / 角色 / 状态 / 邮箱正则等常量映射
│   └── method.ts      # 通用工具（如生成随机 id）
├── views/
│   ├── layout/        # 容器：container（主题 + sidebar 布局）、header（面包屑 / 文档标题）
│   ├── components/    # 页面级组件：user-form、role/status-select、date-picker、diy-breadcrumb、diy-pagination、sex/education-select、switch
│   ├── home.tsx       # 首页（/home 路由）
│   ├── dashboard.tsx  # 仪表盘页
│   ├── login.tsx      # 登录页（react-hook-form + zod）
│   ├── users.tsx      # 用户列表页（表格 + 分页 + 搜索 + 批量选择 / 删除）
│   ├── user-detail.tsx# 用户详情页
│   ├── add-user.tsx   # 新增用户页
│   ├── edit-user.tsx  # 编辑用户页
│   └── not-found.tsx  # 404 页面
├── App.tsx            # 应用根组件：QueryClientProvider + 布局 + 登录拦截 middleware
├── router.ts          # 汇总各页面导出的 RouterConfig 生成路由
├── main.tsx           # 入口：启用 MSW mock 后渲染应用
└── index.css          # Tailwind / shadcn 主题变量入口
```

## 路由

> 每个页面组件均导出自身的 `XxxRouterConfig`（`path` / `Component` / `middleware` / `handle`），由 [router.ts](src/router.ts) 统一收集组装，便于逻辑内聚。`handle` 中的 `title`、`breadcrumb` 供页面标题与页头面包屑使用，侧边栏菜单也由此自动生成。

| 路径 | 页面 |
| --- | --- |
| `/` | 重定向：未登录 → `/login`，已登录 → `/dashboard` |
| `/home` | 首页 |
| `/dashboard` | 仪表盘 |
| `/login` | 登录页 |
| `/users` | 用户列表（表格 + 搜索 + 分页 + 删除） |
| `/users/:id` | 用户详情 |
| `/users/:id/edit` | 编辑用户 |
| `/add-user` | 新增用户 |
| `*` | 404 页面 |

## 登录拦截与鉴权

在 [App.tsx](src/App.tsx) 的根路由上配置了登录拦截 middleware `checkLoginStatus`：

- 访问非 `/login`、`/404` 页面时，先请求 `/api/login/status` 校验登录态（登录状态经 react-query 缓存 5 分钟，避免重复请求）；
- 未登录则 `replace('/login?redirect=<原路径>')` 重定向到登录页；
- 已登录访问 `/` 时重定向到 `/dashboard`；登录成功后跳回 `redirect` 参数指向的页面（缺省 `/dashboard`）。

登录态由 MSW 模拟：登录成功后写入 `token` Cookie（`POST /api/login`），`/api/login/status` 校验 token 有效性（有效期 2 小时，过期或无效时清除 Cookie 并返回 401），`GET /api/logout` 登出并清除记录。页面头部 header 展示当前登录用户信息，并提供退出登录入口。

## 明 / 暗主题

主题由 [container.tsx](src/views/layout/container.tsx) 通过 Context + useState 管理和注入（提供 `useTheme`）：

- 支持 `light` / `dark` / `system` 三种取值，选择持久化到 `localStorage.theme`；
- 通过切换 `<html>` 元素上的 `dark` 类生效，`system` 模式跟随系统 `prefers-color-scheme`。

## 接口 Mock（MSW）

项目使用 [MSW](https://mswjs.io/) 在浏览器端拦截请求并返回 mock 数据，开发阶段无需真实后端。

- **启用时机**：仅开发环境。在 `src/main.tsx` 中通过 `enableMocking()` 判断 `import.meta.env.MODE === 'development'` 后动态引入并调用 `worker.start()`，保证 mock 就绪后再渲染应用。
- **数据与持久化**：mock 接口直接读写 `useAppStore`（zustand）中的用户数据，该 store 通过 idb-keyval 持久化到 IndexedDB，刷新页面后数据不丢失。由于持久化是异步的，handler 在读取前会通过 `waitForHydration()` 等待 store 水合完成，避免拿到空数组。
- **已实现的接口**：
  - 用户域（`src/mocks/handler.ts`）：`GET /api/users`（按 `searchKey` 模糊搜索 + `page/size` 分页）、`GET /api/users/:id`、`POST /api/users/add`、`PUT /api/users/update/:id`、`DELETE /api/users/delete/:id`；
  - 登录域（`src/mocks/login.ts`）：`POST /api/login`（校验账号存在并写入登录状态与 Cookie）、`GET /api/login/status`（校验 Cookie）、`GET /api/logout`。
- **参数校验**：列表查询参数（`searchKey/page/size`）与路径参数 `:id` 均使用 `zod/mini` 校验并返回明确错误；表单类接口（新增 / 修改 / 登录）复用与前端 `zodResolver` 一致的 schema，保证前后端校验规则统一（`lib/user-schema.ts`、`lib/login-schema.ts`）。
- **新增 mock 接口**：在对应 handler 文件中补充 handler，例如：

  ```ts
  http.get('/api/xxx', ({ request }) => {
    return HttpResponse.json({ /* mock 数据 */ })
  })
  ```

- **Service Worker 脚本**：`public/mockServiceWorker.js` 由 `npx msw init public/` 生成。升级 MSW 依赖版本后，需要重新执行该命令以同步脚本，否则浏览器端的拦截可能因版本不匹配而失效。

## 路径别名

`@` 指向 `src/`，配置于 `vite.config.ts`（`resolve.alias`）并同步在 `tsconfig.app.json` 的 `paths` 中，可在代码中直接使用：

```ts
import { useAppStore } from '@/store/persist'
```