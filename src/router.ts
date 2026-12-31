import { createBrowserRouter } from 'react-router'
import { AppRouterConfig } from '@/App.tsx'
import { HomeRouterConfig } from '@/views/home.tsx'
import { DashboardRouterConfig } from '@/views/dashboard.tsx'
import { LoginRouterConfig } from '@/views/login.tsx'
import { RegisterRouterConfig } from '@/views/register.tsx'
import { UsersRouterConfig } from '@/views/users.tsx'
import { UserDetailRouterConfig } from '@/views/user-detail.tsx'
import { AddUserRouterConfig } from '@/views/add-user.tsx'
import { NotFoundRouterConfig } from '@/views/not-found.tsx'

export const configs = [
  {
    ...AppRouterConfig,
    children: [
      HomeRouterConfig,
      DashboardRouterConfig,
      LoginRouterConfig,
      RegisterRouterConfig,
      UsersRouterConfig,
      UserDetailRouterConfig,
      AddUserRouterConfig,
      NotFoundRouterConfig
    ],
  },
]

export const router = createBrowserRouter(configs)