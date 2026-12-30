import { http, HttpResponse } from 'msw'
import type { DashboardStatsResponse, YearlyMonthCount } from '@/lib/type'
import { useAppStore, waitForHydration } from '@/store/persist'
import * as z from 'zod/mini'

// 统计口径：
// - 总用户 / 新增：按用户 createTime（创建时间）划分
// - 活跃：按 loginInfos 中的 loginDate（登录时间）划分
// 环比按月由前端基于多个年份的序列计算，后端只负责按请求的年份聚合返回数量。

// 校验可重复的 year 查询参数（如 ?year=2026&year=2025）
const yearsSchema = z
  .array(z.coerce.number().check(z.int()).check(z.gte(2000)).check(z.lte(2100)))
  .check(z.minLength(1, '至少传入一个 year 参数'))

// 参数顺序为 countFn(timestamps, year) 的月份计数函数类型
type MonthCountFn = (timestamps: number[], year: number) => number[]

// 按年按月直接计数：统计 year 年 1~12 月内各有多少个时间戳
function countByMonth(timestamps: number[], year: number): number[] {
  const counts = Array.from({ length: 12 }, () => 0)
  for (const timestamp of timestamps) {
    const date = new Date(timestamp)
    if (date.getFullYear() === year) {
      counts[date.getMonth()]++
    }
  }
  return counts
}

// 按年按月累计计数：数量为截至每月月底的总数（用于"总用户"）
function cumulativeByMonth(timestamps: number[], year: number): number[] {
  const sorted = [...timestamps].sort((a, b) => a - b)
  const counts: number[] = []
  let pos = 0
  for (let month = 1; month <= 12; month++) {
    // month 月份月底即下月月初这个时间点之前的用户数
    const boundary = new Date(year, month, 1).getTime()
    while (pos < sorted.length && sorted[pos] < boundary) pos++
    counts.push(pos)
  }
  return counts
}

// 生成单个年份的月度序列
function toYearSeries(countFn: MonthCountFn, timestamps: number[], year: number): YearlyMonthCount {
  return { year, counts: countFn(timestamps, year) }
}

// 通用统计接口处理器：校验年份参数 -> 读取对应时间戳 -> 按年聚合返回
function createStatsHandler(path: string, countFn: MonthCountFn, collect: () => number[]) {
  return http.get(path, async ({ request }) => {
    const url = new URL(request.url)
    const yearsResult = yearsSchema.safeParse(url.searchParams.getAll('year'))
    if (!yearsResult.success) {
      return HttpResponse.json({ message: '年份参数不合法' }, { status: 400 })
    }
    // 去重并升序排列，保证响应顺序稳定
    const years = [...new Set(yearsResult.data)].sort((a, b) => a - b)
    await waitForHydration()
    const timestamps = collect()
    const data: YearlyMonthCount[] = years.map((year) => toYearSeries(countFn, timestamps, year))
    return HttpResponse.json({ data } satisfies DashboardStatsResponse)
  })
}

export const dashboardHandlers = [
  // 总用户：按创建时间累计，返回指定年份截至每月月底的累计用户数
  createStatsHandler('/api/dashboard/total-users', cumulativeByMonth, () =>
    useAppStore.getState().users.map((user) => new Date(user.createTime).getTime())
  ),
  // 活跃：按登录时间，返回指定年份每月的登录用户数
  createStatsHandler('/api/dashboard/active-users', countByMonth, () =>
    Object.values(useAppStore.getState().loginInfos).map((info) => new Date(info.loginDate).getTime())
  ),
  // 新增：按创建时间，返回指定年份每月的新增用户数
  createStatsHandler('/api/dashboard/new-users', countByMonth, () =>
    useAppStore.getState().users.map((user) => new Date(user.createTime).getTime())
  ),
]