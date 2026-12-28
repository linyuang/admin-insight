import { createBrowserRouter } from 'react-router'
import { AppRouterConfig } from '@/App.tsx'
import { HomeRouterConfig } from '@/views/home.tsx'
import { DashboardRouterConfig } from '@/views/dashboard.tsx'
import { LoginRouterConfig } from '@/views/login.tsx'
import { UsersRouterConfig } from '@/views/users.tsx'
import { UserDetailRouterConfig } from '@/views/user-detail.tsx'
import { AddUserRouterConfig } from '@/views/add-user.tsx'
import { EditUserRouterConfig } from '@/views/edit-user.tsx'
import { NotFoundRouterConfig } from '@/views/not-found.tsx'

export const configs = [
  {
    ...AppRouterConfig,
    children: [
      HomeRouterConfig,
      DashboardRouterConfig,
      LoginRouterConfig,
      UsersRouterConfig,
      EditUserRouterConfig,
      UserDetailRouterConfig,
      AddUserRouterConfig,
      NotFoundRouterConfig
    ],
  },
]

export const router = createBrowserRouter(configs)