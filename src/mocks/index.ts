import { setupWorker } from 'msw/browser'
import { userHandlers } from './users'
import { loginHandlers } from './login'
import { dashboardHandlers } from './dashboard'

export const worker = setupWorker(...userHandlers, ...loginHandlers, ...dashboardHandlers)