import { setupWorker } from 'msw/browser'
import { handlers } from './handler'
import { loginHandlers } from './login'

export const worker = setupWorker(...handlers, ...loginHandlers)