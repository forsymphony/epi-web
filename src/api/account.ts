import { get, post, put, del } from '@/utils/request'
import type { Account, AccountForm, AccountQuery, PageResult } from '@/types'

export function getAccountList(params: AccountQuery) {
  return get<PageResult<Account>>('/accounts', params)
}

export function createAccount(data: AccountForm) {
  return post<Account>('/accounts', data)
}

export function updateAccount(id: number, data: AccountForm) {
  return put<Account>(`/accounts/${id}`, data)
}

export function deleteAccount(id: number) {
  return del<void>(`/accounts/${id}`)
}
