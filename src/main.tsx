import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router'

async function enableMocking() {
  if (import.meta.env.MODE !== 'development') return
  // 动态加载 MSW，仅在开发环境引入
  const { worker } = await import('./mocks')
  console.log('start')
  await worker.start()
}

enableMocking().then(async () => {
  const { router } = await import('./router.ts')
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  )
})