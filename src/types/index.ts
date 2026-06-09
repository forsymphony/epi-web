export type UserRole = 'admin' | 'marketing' | 'partner'

export type AccountStatus = 'enabled' | 'disabled'

export type InstitutionStatus = 'enabled' | 'disabled'

export type ProductStatus = 'on_shelf' | 'off_shelf'

export type OrderSource = 'miniprogram' | 'institution' | 'marketing_manual'

export type OrderStatus =
  | 'pending_marketing_confirm'
  | 'confirmed'
  | 'completed'
  | 'cancelled'

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface PageParams {
  page: number
  pageSize: number
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface UserInfo {
  id: number
  username: string
  role: UserRole
  institutionId?: number
  institutionName?: string
}

export interface LoginResult {
  token: string
  user: UserInfo
}

export interface Account {
  id: number
  username: string
  role: UserRole
  institutionId?: number
  institutionName?: string
  status: AccountStatus
  createdAt: string
}

export interface AccountForm {
  id?: number
  username: string
  password?: string
  role: UserRole
  institutionId?: number
  status: AccountStatus
}

export interface AccountQuery extends PageParams {
  username?: string
  role?: UserRole
  status?: AccountStatus
}

export interface Institution {
  id: number
  name: string
  contact: string
  phone: string
  address: string
  cooperationStartTime: string
  status: InstitutionStatus
  orderCount: number
  totalAmount: number
  createdAt: string
}

export interface InstitutionForm {
  id?: number
  name: string
  contact: string
  phone: string
  address: string
  cooperationStartTime: string
  status: InstitutionStatus
}

export interface InstitutionQuery extends PageParams {
  name?: string
  status?: InstitutionStatus
}

export interface Product {
  id: number
  name: string
  price: number
  stock: number
  image: string
  description: string
  status: ProductStatus
  createdAt: string
}

export interface ProductForm {
  id?: number
  name: string
  price: number
  stock: number
  image: string
  description: string
  status: ProductStatus
}

export interface ProductQuery extends PageParams {
  name?: string
  status?: ProductStatus
}

export interface OrderItem {
  productId: number
  productName: string
  price: number
  quantity: number
}

export interface Order {
  id: number
  orderNo: string
  amount: number
  source: OrderSource
  status: OrderStatus
  institutionId?: number
  institutionName?: string
  customerName: string
  customerPhone: string
  remark?: string
  items: OrderItem[]
  createdAt: string
}

export interface OrderQuery extends PageParams {
  orderNo?: string
  source?: OrderSource
  status?: OrderStatus
  institutionId?: number
  startTime?: string
  endTime?: string
}

export interface OrderItemForm {
  productId: number
  quantity: number
}

export interface OrderForm {
  institutionId?: number
  items: OrderItemForm[]
  customerName: string
  customerPhone: string
  remark?: string
}

export interface RouteMeta {
  title: string
  icon?: string
  roles?: UserRole[]
  hidden?: boolean
}
