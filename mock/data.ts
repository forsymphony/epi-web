import type {
  Account,
  Institution,
  Product,
  Order,
  UserInfo,
} from '../src/types/index'

export const mockInstitutions: Institution[] = [
  {
    id: 1,
    name: '北京健康检测中心',
    contact: '张经理',
    phone: '13800138001',
    address: '北京市朝阳区建国路88号',
    cooperationStartTime: '2024-01-15',
    status: 'enabled',
    orderCount: 12,
    totalAmount: 35600,
    createdAt: '2024-01-10 10:00:00',
  },
  {
    id: 2,
    name: '上海医学检验所',
    contact: '李主任',
    phone: '13900139002',
    address: '上海市浦东新区张江路100号',
    cooperationStartTime: '2024-06-01',
    status: 'enabled',
    orderCount: 8,
    totalAmount: 22400,
    createdAt: '2024-05-28 14:30:00',
  },
  {
    id: 3,
    name: '广州基因检测实验室',
    contact: '王博士',
    phone: '13700137003',
    address: '广州市天河区科学城创新大道66号',
    cooperationStartTime: '2025-01-10',
    status: 'enabled',
    orderCount: 3,
    totalAmount: 8900,
    createdAt: '2025-01-05 09:00:00',
  },
]

export const mockAccounts: Account[] = [
  {
    id: 1,
    username: 'admin',
    role: 'admin',
    status: 'enabled',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 2,
    username: 'marketing',
    role: 'marketing',
    status: 'enabled',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    username: 'partner',
    role: 'partner',
    institutionId: 1,
    institutionName: '北京健康检测中心',
    status: 'enabled',
    createdAt: '2024-01-15 10:00:00',
  },
]

export const mockAccountPasswords: Record<string, string> = {
  admin: '123456',
  marketing: '123456',
  partner: '123456',
}

export const mockProducts: Product[] = [
  {
    id: 1,
    name: '基础基因检测套餐',
    price: 1280,
    stock: 500,
    image: '',
    description: '包含常见遗传病筛查项目',
    status: 'on_shelf',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 2,
    name: '全面健康评估套餐',
    price: 2680,
    stock: 200,
    image: '',
    description: '全面基因位点检测与健康风险评估',
    status: 'on_shelf',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    name: '肿瘤早筛专项套餐',
    price: 3980,
    stock: 100,
    image: '',
    description: '针对常见肿瘤的早筛检测项目',
    status: 'on_shelf',
    createdAt: '2024-03-01 00:00:00',
  },
  {
    id: 4,
    name: '儿童发育基因检测',
    price: 980,
    stock: 0,
    image: '',
    description: '儿童天赋与发育相关基因检测',
    status: 'off_shelf',
    createdAt: '2024-06-01 00:00:00',
  },
]

export const mockOrders: Order[] = [
  {
    id: 1,
    orderNo: 'ORD20250601001',
    amount: 2560,
    source: 'miniprogram',
    status: 'confirmed',
    customerName: '陈先生',
    customerPhone: '13600136001',
    remark: '小程序下单',
    items: [
      { productId: 1, productName: '基础基因检测套餐', price: 1280, quantity: 2 },
    ],
    createdAt: '2025-06-01 09:30:00',
  },
  {
    id: 2,
    orderNo: 'ORD20250602001',
    amount: 2680,
    source: 'institution',
    status: 'pending_marketing_confirm',
    institutionId: 1,
    institutionName: '北京健康检测中心',
    customerName: '刘女士',
    customerPhone: '13500135002',
    remark: '机构代下单',
    items: [
      { productId: 2, productName: '全面健康评估套餐', price: 2680, quantity: 1 },
    ],
    createdAt: '2025-06-02 14:20:00',
  },
  {
    id: 3,
    orderNo: 'ORD20250603001',
    amount: 3980,
    source: 'marketing_manual',
    status: 'confirmed',
    institutionId: 2,
    institutionName: '上海医学检验所',
    customerName: '赵先生',
    customerPhone: '13400134003',
    remark: '市场部手动开单',
    items: [
      { productId: 3, productName: '肿瘤早筛专项套餐', price: 3980, quantity: 1 },
    ],
    createdAt: '2025-06-03 11:00:00',
  },
  {
    id: 4,
    orderNo: 'ORD20250604001',
    amount: 1280,
    source: 'institution',
    status: 'completed',
    institutionId: 1,
    institutionName: '北京健康检测中心',
    customerName: '孙女士',
    customerPhone: '13300133004',
    items: [
      { productId: 1, productName: '基础基因检测套餐', price: 1280, quantity: 1 },
    ],
    createdAt: '2025-05-20 16:45:00',
  },
]

export const mockUsers: Record<string, UserInfo & { password: string }> = {
  admin: {
    id: 1,
    username: 'admin',
    role: 'admin',
    password: '123456',
  },
  marketing: {
    id: 2,
    username: 'marketing',
    role: 'marketing',
    password: '123456',
  },
  partner: {
    id: 3,
    username: 'partner',
    role: 'partner',
    institutionId: 1,
    institutionName: '北京健康检测中心',
    password: '123456',
  },
}

let accountIdCounter = 10
let institutionIdCounter = 10
let productIdCounter = 10
let orderIdCounter = 10

export function nextAccountId() {
  return accountIdCounter++
}

export function nextInstitutionId() {
  return institutionIdCounter++
}

export function nextProductId() {
  return productIdCounter++
}

export function nextOrderId() {
  return orderIdCounter++
}

export function generateOrderNo() {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  const seq = String(orderIdCounter++).padStart(3, '0')
  return `ORD${date}${seq}`
}

export function paginate<T>(list: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
  }
}

export function getTokenUser(authorization?: string): UserInfo | null {
  if (!authorization) return null
  const token = authorization.replace('Bearer ', '')
  const username = token.replace('mock-token-', '')
  const user = mockUsers[username]
  if (!user) return null
  const { password: _, ...info } = user
  return info
}

export function success<T>(data: T) {
  return { code: 0, message: 'success', data }
}

export function fail(message: string, code = 1) {
  return { code, message, data: null }
}
