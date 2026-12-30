import { FileQuestion, ArrowLeft, Home } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from "@/components/ui/button"

export const NotFoundRouterConfig = {
  path: '*',
  Component: NotFound,
  handle: {
    title: '404',
    breadcrumb: '404',
    menuHidden: true
  }
}

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-6 text-center">
      <div className="space-y-2">
        <FileQuestion className="mx-auto size-14 text-muted-foreground" aria-hidden />
        <p className="text-7xl font-bold tracking-tight text-primary">404</p>
        <p className="text-xl font-medium">页面走丢了</p>
        <p className="text-sm text-muted-foreground">
          你访问的页面不存在或已被移除，请检查地址是否正确
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={() => navigate(-1)} data-icon="start">
          <ArrowLeft />
          返回上一页
        </Button>
        <Button onClick={() => navigate('/')} data-icon="start">
          <Home />
          回到首页
        </Button>
      </div>
    </div>
  )
}