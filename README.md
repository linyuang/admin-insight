# Admin Insight

一个基于 React 的后台管理练习项目，集成了路由、服务端数据请求、状态管理和接口 Mock，用于演示现代 React 前端项目的常见工程组合。

## 技术栈

| 领域 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript |
| 构建 | Vite 8 |
| 路由 | react-router 8（`createBrowserRouter`） |
| 服务端状态 | @tanstack/react-query |
| 客户端状态 | zustand |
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
├── assets/            # SCSS Modules（容器、页头、菜单、开关等样式）
├── mocks/
│   ├── handler.ts     # MSW 请求处理器（mock 接口定义）
│   └── index.ts       # setupWorker 创建并导出 worker 实例
├── store/
│   ├── global.ts      # 全局状态（zustand）
│   ├── local.ts       # 本地状态示例（计数器）
│   └── todo.ts        # Todo 列表状态（增删改逻辑）
├── views/
│   ├── layout/        # 布局组件：container / header / menu
│   ├── components/    # 通用组件（如 switch）
│   ├── dashboard.tsx  # 仪表盘页
│   ├── home.tsx       # 首页
│   ├── login.tsx      # 登录页
│   ├── users.tsx      # 用户列表页
│   └── user-detail.tsx# 用户详情页
├── App.tsx            # 应用根组件，挂载 QueryClientProvider 与布局
├── main.tsx           # 入口：启用 MSW mock 后渲染应用
└── router.ts          # 路由表配置
public/
└── mockServiceWorker.js  # MSW 浏览器端 Service Worker 脚本
```

## 路由

| 路径 | 页面 |
| --- | --- |
| `/` | 首页 |
| `/dashboard` | 仪表盘 |
| `/login` | 登录页 |
| `/users` | 用户列表 |
| `/users/:id` | 用户详情（嵌套路由） |

## 接口 Mock（MSW）

项目使用 [MSW](https://mswjs.io/) 在浏览器端拦截请求并返回 mock 数据，开发阶段无需真实后端。

- **启用时机**：仅开发环境。在 `src/main.tsx` 中通过 `enableMocking()` 判断 `import.meta.env.MODE === 'development'` 后动态引入并调用 `worker.start()`，保证 mock 就绪后再渲染应用。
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