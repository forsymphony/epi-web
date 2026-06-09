import { post, get } from '@/utils/request'
import type { LoginResult, UserInfo } from '@/types'

export function loginApi(data: { username: string; password: string }) {
  return post<LoginResult>('/auth/login', data)
}

export function logoutApi() {
  return post<void>('/auth/logout')
}

export function getCurrentUserApi() {
  return get<UserInfo>('/auth/me')
}
