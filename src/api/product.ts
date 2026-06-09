import { get, post, put, del } from '@/utils/request'
import type { Product, ProductForm, ProductQuery, PageResult } from '@/types'

export function getProductList(params: ProductQuery) {
  return get<PageResult<Product>>('/products', params)
}

export function getAllProducts() {
  return get<Product[]>('/products/all')
}

export function createProduct(data: ProductForm) {
  return post<Product>('/products', data)
}

export function updateProduct(id: number, data: ProductForm) {
  return put<Product>(`/products/${id}`, data)
}

export function deleteProduct(id: number) {
  return del<void>(`/products/${id}`)
}
