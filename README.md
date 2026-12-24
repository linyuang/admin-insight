# Admin Insight

一个基于 React 的后台管理练习项目，覆盖了路由、数据请求、状态管理、接口 Mock、表单验证与本地持久化等现代前端常见工程组合。其中用户数据基于 zustand + idb-keyval 持久化到 IndexedDB，MSW Mock 基于该持久化 store 实现了用户增删改查（CRUD）的完整链路，并通过 react-hook-form + zod 演示了表单状态管理与提交数据校验。

## 技术栈

| 领域 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript |
| 构建 | Vite 8 |
| 路由 | react-router 8（`createBrowserRouter`） |
| 服务端状态 | @tanstack/react-query |
| 客户端状态 | zustand（`persist` 中间件持久化） |
| 表单方案 | react-hook-form（表单状态与校验）+ zod（数据校验） |
| 本地持久化 | idb-keyval（IndexedDB 封装） |
| 样式 | Sass（SCSS Modules） |
| 接口 Mock | MSW（Mock Service Worker） |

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

## 项目结构

```
src/
├── assets/            # SCSS Modules（容器、页头、菜单、开关、表单、用户卡片等样式）
├── mocks/
│   ├── handler.ts     # MSW 请求处理器（用户 CRUD、参数校验等 mock 接口）
│   └── index.ts       # setupWorker 创建并导出 worker 实例
├── components/        # 通用组件：form-item（表单字段与错误提示）、diy-select（受控下拉）
├── store/
│   ├── global.ts      # 全局状态（zustand）
│   ├── local.ts       # 本地状态示例（计数器）+ 用户 store（useUserStore，persist 到 IndexedDB）
│   └── todo.ts        # Todo 列表状态（增删改逻辑）
├── utils/
│   ├── base.ts        # 性别 / 学历常量映射
│   └── method.ts      # 通用工具（如生成随机 id）
├── views/
│   ├── layout/        # 布局组件：container / header / menu
│   ├── components/    # 页面级组件：switch / sex-select / education-select / user-card
│   ├── add-user.tsx   # 新增用户页（react-hook-form 表单）
│   ├── dashboard.tsx  # 仪表盘页
│   ├── home.tsx       # 首页
│   ├── login.tsx      # 登录页
│   ├── users.tsx      # 用户列表页（UserCard 列表）
│   └── user-detail.tsx# 用户详情页
├── App.tsx            # 应用根组件，挂载 QueryClientProvider 与布局
├── main.tsx           # 入口：启用 MSW mock 后渲染应用
└── router.ts          # 路由表配置
```

## 路由

| 路径 | 页面 |
| --- | --- |
| `/` | 首页 |
| `/dashboard` | 仪表盘 |
| `/login` | 登录页 |
| `/users` | 用户列表 |
| `/users/:id` | 用户详情（嵌套路由） |
| `/add-user` | 新增用户 |

## 接口 Mock（MSW）

项目使用 [MSW](https://mswjs.io/) 在浏览器端拦截请求并返回 mock 数据，开发阶段无需真实后端。

- **启用时机**：仅开发环境。在 `src/main.tsx` 中通过 `enableMocking()` 判断 `import.meta.env.MODE === 'development'` 后动态引入并调用 `worker.start()`，保证 mock 就绪后再渲染应用。
- **数据与持久化**：mock 接口直接读写 `useUserStore`（zustand）中的用户数据，该 store 通过 idb-keyval 持久化到 IndexedDB，刷新页面后数据不丢失。由于持久化是异步的，handler 在读取前会通过 `waitForHydration()` 等待 store 水合完成，避免拿到空数组。目前已实现 `/api/users`（查询）、`/api/users/add`（新增）、`/api/users/delete/:id`（删除）、`/api/users/update/:id`（更新）等 CRUD 接口，其中 id 参数使用 zod/mini 进行校验。
- **新增 mock 接口**：在 `src/mocks/handler.ts` 中补充 handler，例如：

  ```ts
  http.get('/api/xxx', ({ request }) => {
    return HttpResponse.json({ /* mock 数据 */ })
  })
  ```

- **Service Worker 脚本**：`public/mockServiceWorker.js` 由 `npx msw init public/` 生成。升级 MSW 依赖版本后，需要重新执行该命令以同步脚本，否则浏览器端的拦截可能因版本不匹配而失效。

## 路径别名

`@` 指向 `src/`，配置于 `vite.config.ts`（`resolve.alias`）并同步在 `tsconfig.app.json` 的 `paths` 中，可在代码中直接使用：

```ts
import { useTodoStore } from '@/store/todo'
```