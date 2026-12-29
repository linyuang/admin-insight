import { useState } from 'react'
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { UserInfo } from '@/lib/type'
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { sexMap } from "@/utils/base"
import { TrashIcon } from "lucide-react"
import { DiyPagination } from './components/diy-pagination'
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { UsersResponse } from '@/lib/type'


export const UsersRouterConfig = {
  path: '/users',
  Component: Users,
  handle: {
    title: 'Users',
    breadcrumb: 'Users',
  }
}

const usersListKey = ['users'] as const

const usersListQueryOptions = (searchKey: string, page: number, size: number) =>
  queryOptions<UsersResponse>({
    queryKey: [...usersListKey, searchKey, page, size],
    queryFn: async () => {
      const res = await fetch(`/api/users?searchKey=${encodeURIComponent(searchKey)}&page=${page}&size=${size}`)
      return res.json()
    }
  })

export default function Users() {
  const queryClient = useQueryClient()
  const [searchKey, setSearchKey] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<UserInfo | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const { data, isLoading } = useQuery(usersListQueryOptions(searchKey, page, size))

  const { users = [], total = 0 } = data || {}

  const selectAll = users.length > 0 ? selectedRows.size === users.length : false

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(users.map((row) => row.id)))
    } else {
      setSelectedRows(new Set())
    }
  }

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedRows)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedRows(newSelected)
  }

  const deleteMutation = useMutation({
    mutationFn: async (user: UserInfo) => {
      const res = await fetch(`/api/users/delete/${user.id}`, { method: 'DELETE' })
      if (!res.ok) {
        throw new Error('删除用户失败')
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersListKey })
    },
    onError: (error) => {
      console.error(error)
    },
  })

  return (
    <>
      <Field>
        <FieldLabel htmlFor="name">搜索姓名：</FieldLabel>
        <Input
          id="name"
          type="text"
          placeholder="请输入姓名"
          value={searchKey}
          onChange={(e) => setSearchKey(e.target.value)}
        />
        <FieldDescription>
          输入姓名搜索用户
        </FieldDescription>
      </Field>
      {isLoading ? 'Loading...' : users.length === 0 ? 'No users' : null}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8">
              <Checkbox
                id="select-all-checkbox"
                name="select-all-checkbox"
                checked={selectAll}
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>姓名</TableHead>
            <TableHead>邮箱</TableHead>
            <TableHead>年龄</TableHead>
            <TableHead>性别</TableHead>
            <TableHead>操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((row) => (
            <TableRow
              key={row.id}
              data-state={selectedRows.has(row.id) ? "selected" : undefined}
            >
              <TableCell>
                <Checkbox
                  id={`row-${row.id}-checkbox`}
                  name={`row-${row.id}-checkbox`}
                  checked={selectedRows.has(row.id)}
                  onCheckedChange={(checked) =>
                    handleSelectRow(row.id, checked === true)
                  }
                />
              </TableCell>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell>{row.age}</TableCell>
              <TableCell>{sexMap[row.sex || 'null']}</TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    setDeleteTarget(row)
                    setIsDeleteOpen(true)
                  }}>
                  <TrashIcon />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <DiyPagination
        pageSizes={[10, 20, 50]}
        total={total || 0}
        currentPage={page}
        setCurrentPage={setPage}
        pageSize={size}
        setPageSize={setSize}
      />
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除用户「{deleteTarget?.name}」吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget)
                }
                setIsDeleteOpen(false)
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}