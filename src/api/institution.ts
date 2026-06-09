import { get, post, put, del } from '@/utils/request'
import type { Institution, InstitutionForm, InstitutionQuery, PageResult } from '@/types'

export function getInstitutionList(params: InstitutionQuery) {
  return get<PageResult<Institution>>('/institutions', params)
}

export function getAllInstitutions() {
  return get<Institution[]>('/institutions/all')
}

export function createInstitution(data: InstitutionForm) {
  return post<Institution>('/institutions', data)
}

export function updateInstitution(id: number, data: InstitutionForm) {
  return put<Institution>(`/institutions/${id}`, data)
}

export function deleteInstitution(id: number) {
  return del<void>(`/institutions/${id}`)
}
