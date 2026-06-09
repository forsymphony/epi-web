import { get, post } from '@/utils/request'
import type { Order, OrderForm, OrderQuery, PageResult } from '@/types'

export function getOrderList(params: OrderQuery) {
  return get<PageResult<Order>>('/orders', params)
}

export function createOrder(data: OrderForm) {
  return post<Order>('/orders', data)
}

export function confirmOrder(id: number) {
  return post<Order>(`/orders/${id}/confirm`)
}

export function completeOrder(id: number) {
  return post<Order>(`/orders/${id}/complete`)
}

export function cancelOrder(id: number) {
  return post<Order>(`/orders/${id}/cancel`)
}
