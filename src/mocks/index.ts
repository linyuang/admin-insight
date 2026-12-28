import { setupWorker } from 'msw/browser'
import { userHandlers } from './users'
import { loginHandlers } from './login'

export const worker = setupWorker(...userHandlers, ...loginHandlers)