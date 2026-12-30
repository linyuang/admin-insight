interface RouteHandle {
  title?: string
  breadcrumb?: string
}

export type Role = 'admin' | 'editor' | 'viewer';
export type UserStatus = 'active' | 'disabled';

export function isRouteHandle(handle: unknown): handle is RouteHandle {
  return typeof handle === "object" && handle !== null && "title" in handle
}

export type NullableRecord<T extends PropertyKey | null, V> = Record<Exclude<T, null>, V> & { null: V }

// 性别, 0: 男, 1: 女, null: 未知
export type Sex = 0 | 1 | null
// 学历, 0:小学, 1:初中, 2:高中, 3:大专, 4:本科, 5:硕士, 6:博士, 7:其他
export type Education = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | null

export interface UserInfo {
  name: string;
  age: number;
  email: string;
  sex: Sex;
  education: Education;
  job: string;
  phone: string;
  address: string;
  wechat: string;
  id: string;
  createTime: string;
  updateTime?: string;

  role: Role;
  status: UserStatus;
  dept: string;
  joinedAt: string; // 加入工作时间
  city: string;
  bio: string; // 个人简介
  tags: string[];
  avatar: string; // 头像
}

export interface UsersResponse {
  searchKey: string
  users: UserInfo[]
  page: number
  size: number
  total: number
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number
}
export interface Metric {
  key: string;
  label: string;
  value: number;
  delta: number
}   // delta 为环比，可正负
export interface TrendPoint {
  date: string;
  value: number
}
export interface YearlyMonthCount {
  year: number;
  // 长度固定为 12，下标 0 对应 1 月，依次类推
  counts: number[];
}
export interface DashboardStatsResponse {
  // 请求时通过重复的 year 参数指定年份，这里返回对应年份的月度序列
  data: YearlyMonthCount[];
}
export interface UserLog {
  id: string; // log id
  userId: UserInfo['id']; // 用户 id
  action: string; // 操作内容
  at: string; // 操作时间
}