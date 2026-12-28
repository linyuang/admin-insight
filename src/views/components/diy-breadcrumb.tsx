import { useMatches } from "react-router"
import { useEffect, Fragment } from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { isRouteHandle } from "@/lib/type"

interface BreadcrumbItem {
  pathname: string
  breadcrumb: string
}

interface DiyBreadcrumbProps {
  className?: string
}

export default function DiyBreadcrumb(props: DiyBreadcrumbProps) {
  const { className } = props
  const matches = useMatches()

  useEffect(() => {
    const handle = matches[matches.length - 1]?.handle
    if (isRouteHandle(handle) && handle.title) {
      document.title = handle.title
    }
  }, [matches])

  const breadcrumbData = matches.reduce<BreadcrumbItem[]>((acc, match) => {
    if (isRouteHandle(match.handle) && match.handle.breadcrumb) {
      acc.push({
        pathname: match.pathname,
        breadcrumb: match.handle.breadcrumb,
      })
    }
    return acc
  }, [])

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {
          breadcrumbData.slice(0, -1).map(item => {
            return (
              <Fragment key={item.pathname}>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<a href={item.pathname} />}>{item.breadcrumb}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            )
          })
        }
        {
          <BreadcrumbItem>
            <BreadcrumbPage>{breadcrumbData.slice(-1)[0].breadcrumb}</BreadcrumbPage>
          </BreadcrumbItem>
        }
      </BreadcrumbList>
    </Breadcrumb>
  )
}