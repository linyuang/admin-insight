import { Outlet } from 'react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import UserCard from '@/views/components/user-card'
import styles from '@/assets/users.module.scss'
import { type UserInfo } from '@/store/local'

interface UsersResponse {
  users: UserInfo[];
  page: number;
  size: number;
  searchKey: string;
}

export default function Users() {
  const [searchKey, setSearchKey] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)

  const { data, isLoading } = useQuery<UsersResponse>({
    queryKey: ['users', searchKey, page, size],
    queryFn: async () => {
      const res = await fetch(`/api/users?searchKey=${encodeURIComponent(searchKey)}&page=${page}&size=${size}`)
      return res.json()
    },
    select: (res) => {
      console.log('res', res)
      return res
    }
  })

  console.log('data', data, isLoading)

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
      <div className={styles.list}>
        {isLoading ? 'Loading...' : data?.users?.map((user) => <UserCard key={user.id} user={user} />) ?? 'No users'}
      </div>
      <Outlet />
    </>
  )
}