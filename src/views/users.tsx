import { Outlet } from 'react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type UsersResponse } from '@/mocks/handler.ts'
export default function Users() {
  const [searchKey, setSearchKey] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)

  const { data, isLoading } = useQuery<unknown, Error, UsersResponse>({
    queryKey: ['users', searchKey, page, size],
    queryFn: () => fetch(`/api/users?searchKey=${encodeURIComponent(searchKey)}&page=${page}&size=${size}`)
  })

  return (
    <>
      <h1>Users</h1>
      <input
        type="text"
        value={searchKey}
        onChange={(e) => setSearchKey(e.target.value)}
      />
      <select name="page" id="" onChange={(e) => setPage(Number(e.target.value))}>
        <option value={1}>1</option>
        <option value={2}>2</option>
        <option value={3}>3</option>
      </select>
      <select name="size" id="" onChange={(e) => setSize(Number(e.target.value))}>
        <option value={10}>10</option>
        <option value={20}>20</option>
        <option value={30}>30</option>
      </select>
      {isLoading ? 'Loading...' : data?.users?.map((user) => user.name).join(', ') ?? 'No users'}
      <Outlet />
    </>
  )
}