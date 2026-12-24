import { createBrowserRouter } from 'react-router'
import App from '@/App.tsx'
import Home from '@/views/home.tsx'
import Dashboard from '@/views/dashboard.tsx'
import Login from '@/views/login.tsx'
import Users from '@/views/users.tsx'
import UserDetail from '@/views/user-detail.tsx'
import AddUser from '@/views/add-user.tsx'
import EditUser from '@/views/edit-user.tsx'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: '/dashboard',
        Component: Dashboard,
      },
      {
        path: '/login',
        Component: Login,
      },
      {
        path: '/users',
        Component: Users,
      },
      {
        path: '/users/:id/edit',
        Component: EditUser,
      },
      {
        path: '/users/:id',
        Component: UserDetail,
      },
      {
        path: '/add-user',
        Component: AddUser,
      }
    ],
  },
])