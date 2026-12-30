import { SidebarTrigger } from "@/components/ui/sidebar"
import { useGlobalStore } from "@/store/global"
import { Button } from "@/components/ui/button"
import { LogOutIcon } from "lucide-react"
import { useNavigate } from "react-router"
import DiyBreadcrumb from '../components/diy-breadcrumb';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function Header() {
  const { userInfo, removeUserInfo } = useGlobalStore()
  const navigate = useNavigate()

  // 退出请求
  const logoutRequest = async () => {
    const res = await fetch('/api/logout', { method: 'GET' })
    if (res.ok) {
      navigate('/login')
      removeUserInfo()
    }
  }

  return (
    <>
      <div className="flex items-center justify-between px-4 box-border border-be-black dark:border-be-white">
        <SidebarTrigger className="cursor-pointer" />
        <div className="flex justify-start items-center">
          <div className="flex flex-col mr-4">
            <span className="truncate font-medium">{userInfo?.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {userInfo?.email}
            </span>
          </div>
          {userInfo ? <Tooltip>
            <TooltipTrigger render={<Button
              className="cursor-pointer"
              variant="outline"
              size="icon"
              onClick={logoutRequest}>
              <LogOutIcon />
            </Button>} />
            <TooltipContent>
              <p>退出登录</p>
            </TooltipContent>
          </Tooltip> : null}
        </div>
      </div>
      <DiyBreadcrumb className="px-4" />
    </>
  )
}