import { Field, FieldLabel } from "@/components/ui/field"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  PaginationLink,
  PaginationEllipsis
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DiyPaginationProps {
  pageSizes: number[],
  total: number,
  currentPage: number,
  pageSize: number,
  setCurrentPage: (page: number) => void,
  setPageSize: (size: number) => void,
}

export function DiyPagination(props: DiyPaginationProps) {
  const { pageSizes, total, currentPage, pageSize, setCurrentPage, setPageSize } = props
  // 分页数组
  const pageArr = new Array(Math.ceil(total / pageSize)).fill(1).map((item, index) => index + item)

  const setPage = (isNext: boolean = true) => {
    if (isNext) { // 下一页
      if (currentPage >= pageArr.length) return
      setCurrentPage(currentPage + 1)
    } else { // 上一页
      if (currentPage <= 0) return
      setCurrentPage(currentPage - 1)
    }
  }

  return (
    <Pagination>
      <Field orientation="horizontal" className="w-fit">
        <FieldLabel htmlFor="select-rows-per-page" className="w-15">每页数量</FieldLabel>
        <Select
          value={pageSize.toString()}
          onValueChange={(value) => setPageSize(Number(value))}
        >
          <SelectTrigger className="w-20" id="select-rows-per-page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              {pageSizes.map(item => (
                <SelectItem
                  key={item}
                  value={item.toString()}
                >{item}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            text="上一页"
            onClick={() => setPage(false)}
          />
        </PaginationItem>
        {/* 前3位分页 */}
        {
          pageArr.slice(0, 3).map(item => (
            <PaginationItem key={item}>
              <PaginationLink
                isActive={item === currentPage}
                onClick={() => setCurrentPage(item)}
              >{item}</PaginationLink>
            </PaginationItem>
          ))
        }
        {pageArr.length > 5 ? (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        ) : null}
        {/* 后两位分页 */}
        {
          pageArr.length > 3 ? pageArr.slice(-2).map(item => (
            <PaginationItem key={item}>
              <PaginationLink
                isActive={item === currentPage}
                onClick={() => setCurrentPage(item)}
              >{item}</PaginationLink>
            </PaginationItem>
          )) : null
        }
        <PaginationItem>
          <PaginationNext
            text="下一页"
            onClick={() => setPage(true)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
