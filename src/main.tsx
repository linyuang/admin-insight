import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { router } from './router.ts'
import { RouterProvider } from 'react-router'

async function enableMocking() {
  if (import.meta.env.MODE !== 'development') return
  // 动态加载 MSW，仅在开发环境引入
  const { worker } = await import('./mocks')
  await worker.start()
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  )
})