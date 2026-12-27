interface RouteHandle {
  title?: string
  breadcrumb?: string
}

export function isRouteHandle(handle: unknown): handle is RouteHandle {
  return typeof handle === "object" && handle !== null && "title" in handle
}

export type NullableRecord<T extends keyof any | null, V> = Record<Exclude<T, null>, V> & { null: V }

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
  introduction: string;
  phone: string;
  address: string;
  wechat: string;
  id: string;
  createTime: string;
  updateTime?: string;
}

export interface UsersResponse {
  searchKey: string
  users: UserInfo[]
  page: number
  size: number
  total: number
}