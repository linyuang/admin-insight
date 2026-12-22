import { http, HttpResponse, delay } from 'msw'

export interface UsersResponse {
  searchKey: string
  users: { name: string }[]
  page: number
  size: number
}

export const handlers = [
  http.get('/api/users', async ({ request }) => {
    const url = new URL(request.url)
    const searchKey = url.searchParams.get('searchKey') ?? ''
    const page = Number(url.searchParams.get('page') ?? 1)
    const size = Number(url.searchParams.get('size') ?? 10)
    await delay(1000) // 延时1s
    return HttpResponse.json({
      searchKey,
      users: [],
      page,
      size
    })
  })
]