import type { MockMethod } from 'vite-plugin-mock'
import {
  mockUsers,
  mockAccounts,
  mockAccountPasswords,
  mockInstitutions,
  mockProducts,
  mockOrders,
  paginate,
  getTokenUser,
  success,
  fail,
  nextAccountId,
  nextInstitutionId,
  nextProductId,
  generateOrderNo,
} from './data'
import type { UserInfo } from '../src/types/index'

function filterAccounts(query: Record<string, string>) {
  let list = [...mockAccounts]
  if (query.username) {
    list = list.filter((item) => item.username.includes(query.username))
  }
  if (query.role) {
    list = list.filter((item) => item.role === query.role)
  }
  if (query.status) {
    list = list.filter((item) => item.status === query.status)
  }
  return list
}

function filterInstitutions(query: Record<string, string>) {
  let list = [...mockInstitutions]
  if (query.name) {
    list = list.filter((item) => item.name.includes(query.name))
  }
  if (query.status) {
    list = list.filter((item) => item.status === query.status)
  }
  return list
}

function filterProducts(query: Record<string, string>) {
  let list = [...mockProducts]
  if (query.name) {
    list = list.filter((item) => item.name.includes(query.name))
  }
  if (query.status) {
    list = list.filter((item) => item.status === query.status)
  }
  return list
}

function filterOrders(query: Record<string, string>, user: UserInfo | null = null) {
  let list = [...mockOrders]
  if (user?.role === 'partner' && user.institutionId) {
    list = list.filter((item) => item.institutionId === user.institutionId)
  }
  if (query.orderNo) {
    list = list.filter((item) => item.orderNo.includes(query.orderNo))
  }
  if (query.source) {
    list = list.filter((item) => item.source === query.source)
  }
  if (query.status) {
    list = list.filter((item) => item.status === query.status)
  }
  if (query.institutionId) {
    list = list.filter((item) => item.institutionId === Number(query.institutionId))
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function parseIdFromUrl(url: string): number {
  const segments = url.split('/').filter(Boolean)
  for (let i = segments.length - 1; i >= 0; i--) {
    const num = Number(segments[i])
    if (!Number.isNaN(num) && num > 0) return num
  }
  return 0
}

function recalcInstitutionStats(institutionId: number) {
  const inst = mockInstitutions.find((item) => item.id === institutionId)
  if (!inst) return
  const orders = mockOrders.filter(
    (item) => item.institutionId === institutionId && item.status !== 'cancelled',
  )
  inst.orderCount = orders.length
  inst.totalAmount = orders.reduce((sum, item) => sum + item.amount, 0)
}

export default [
  {
    url: '/api/auth/login',
    method: 'post',
    response: ({ body }: { body: { username: string; password: string } }) => {
      const user = mockUsers[body.username]
      if (!user || user.password !== body.password) {
        return fail('账号或密码错误')
      }
      const { password: _, ...info } = user
      return success({
        token: `mock-token-${body.username}`,
        user: info,
      })
    },
  },
  {
    url: '/api/auth/logout',
    method: 'post',
    response: () => success(null),
  },
  {
    url: '/api/auth/me',
    method: 'get',
    response: ({ headers }: { headers: Record<string, string> }) => {
      const user = getTokenUser(headers.authorization)
      if (!user) return fail('未登录', 401)
      return success(user)
    },
  },
  {
    url: '/api/accounts',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const page = Number(query.page || 1)
      const pageSize = Number(query.pageSize || 10)
      return success(paginate(filterAccounts(query), page, pageSize))
    },
  },
  {
    url: '/api/accounts',
    method: 'post',
    response: ({ body }: { body: Record<string, unknown> }) => {
      if (mockAccounts.some((item) => item.username === body.username)) {
        return fail('账号已存在')
      }
      const institution = mockInstitutions.find((item) => item.id === body.institutionId)
      const account = {
        id: nextAccountId(),
        username: body.username as string,
        role: body.role as 'admin' | 'marketing' | 'partner',
        institutionId: body.institutionId as number | undefined,
        institutionName: institution?.name,
        status: body.status as 'enabled' | 'disabled',
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      }
      mockAccounts.push(account)
      if (body.password) {
        mockAccountPasswords[account.username] = body.password as string
      }
      return success(account)
    },
  },
  {
    url: '/api/accounts/:id',
    method: 'put',
    response: ({ body, url }: { body: Record<string, unknown>; url: string }) => {
      const id = parseIdFromUrl(url)
      const index = mockAccounts.findIndex((item) => item.id === id)
      if (index === -1) return fail('账号不存在')
      const institution = mockInstitutions.find((item) => item.id === body.institutionId)
      mockAccounts[index] = {
        ...mockAccounts[index],
        username: body.username as string,
        role: body.role as 'admin' | 'marketing' | 'partner',
        institutionId: body.institutionId as number | undefined,
        institutionName: institution?.name,
        status: body.status as 'enabled' | 'disabled',
      }
      if (body.password) {
        mockAccountPasswords[mockAccounts[index].username] = body.password as string
      }
      return success(mockAccounts[index])
    },
  },
  {
    url: '/api/accounts/:id',
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseIdFromUrl(url)
      const index = mockAccounts.findIndex((item) => item.id === id)
      if (index === -1) return fail('账号不存在')
      if (mockAccounts[index].username === 'admin') {
        return fail('不能删除管理员账号')
      }
      mockAccounts.splice(index, 1)
      return success(null)
    },
  },
  {
    url: '/api/institutions/all',
    method: 'get',
    response: () => success(mockInstitutions.filter((item) => item.status === 'enabled')),
  },
  {
    url: '/api/institutions',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const page = Number(query.page || 1)
      const pageSize = Number(query.pageSize || 10)
      return success(paginate(filterInstitutions(query), page, pageSize))
    },
  },
  {
    url: '/api/institutions',
    method: 'post',
    response: ({ body }: { body: Record<string, unknown> }) => {
      const institution = {
        id: nextInstitutionId(),
        name: body.name as string,
        contact: body.contact as string,
        phone: body.phone as string,
        address: body.address as string,
        cooperationStartTime: body.cooperationStartTime as string,
        status: body.status as 'enabled' | 'disabled',
        orderCount: 0,
        totalAmount: 0,
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      }
      mockInstitutions.push(institution)
      return success(institution)
    },
  },
  {
    url: '/api/institutions/:id',
    method: 'put',
    response: ({ body, url }: { body: Record<string, unknown>; url: string }) => {
      const id = parseIdFromUrl(url)
      const index = mockInstitutions.findIndex((item) => item.id === id)
      if (index === -1) return fail('机构不存在')
      mockInstitutions[index] = {
        ...mockInstitutions[index],
        name: body.name as string,
        contact: body.contact as string,
        phone: body.phone as string,
        address: body.address as string,
        cooperationStartTime: body.cooperationStartTime as string,
        status: body.status as 'enabled' | 'disabled',
      }
      return success(mockInstitutions[index])
    },
  },
  {
    url: '/api/institutions/:id',
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseIdFromUrl(url)
      const index = mockInstitutions.findIndex((item) => item.id === id)
      if (index === -1) return fail('机构不存在')
      mockInstitutions.splice(index, 1)
      return success(null)
    },
  },
  {
    url: '/api/products/all',
    method: 'get',
    response: () => success(mockProducts.filter((item) => item.status === 'on_shelf')),
  },
  {
    url: '/api/products',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const page = Number(query.page || 1)
      const pageSize = Number(query.pageSize || 10)
      return success(paginate(filterProducts(query), page, pageSize))
    },
  },
  {
    url: '/api/products',
    method: 'post',
    response: ({ body }: { body: Record<string, unknown> }) => {
      const product = {
        id: nextProductId(),
        name: body.name as string,
        price: Number(body.price),
        stock: Number(body.stock),
        image: (body.image as string) || '',
        description: (body.description as string) || '',
        status: body.status as 'on_shelf' | 'off_shelf',
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      }
      mockProducts.push(product)
      return success(product)
    },
  },
  {
    url: '/api/products/:id',
    method: 'put',
    response: ({ body, url }: { body: Record<string, unknown>; url: string }) => {
      const id = parseIdFromUrl(url)
      const index = mockProducts.findIndex((item) => item.id === id)
      if (index === -1) return fail('商品不存在')
      mockProducts[index] = {
        ...mockProducts[index],
        name: body.name as string,
        price: Number(body.price),
        stock: Number(body.stock),
        image: (body.image as string) || '',
        description: (body.description as string) || '',
        status: body.status as 'on_shelf' | 'off_shelf',
      }
      return success(mockProducts[index])
    },
  },
  {
    url: '/api/products/:id',
    method: 'delete',
    response: ({ url }: { url: string }) => {
      const id = parseIdFromUrl(url)
      const index = mockProducts.findIndex((item) => item.id === id)
      if (index === -1) return fail('商品不存在')
      mockProducts.splice(index, 1)
      return success(null)
    },
  },
  {
    url: '/api/orders',
    method: 'get',
    response: ({ query, headers }: { query: Record<string, string>; headers: Record<string, string> }) => {
      const user = getTokenUser(headers.authorization)
      if (!user) return fail('未登录', 401)
      const page = Number(query.page || 1)
      const pageSize = Number(query.pageSize || 10)
      return success(paginate(filterOrders(query, user), page, pageSize))
    },
  },
  {
    url: '/api/orders',
    method: 'post',
    response: ({ body, headers }: { body: Record<string, unknown>; headers: Record<string, string> }) => {
      const user = getTokenUser(headers.authorization)
      if (!user) return fail('未登录', 401)

      const items = (body.items as Array<{ productId: number; quantity: number }>) || []
      if (items.length === 0) return fail('请选择商品')

      try {
        const orderItems = items.map((item) => {
          const product = mockProducts.find((p) => p.id === item.productId)
          if (!product) throw new Error('商品不存在')
          if (product.stock < item.quantity) throw new Error(`${product.name} 库存不足`)
          return {
            productId: product.id,
            productName: product.name,
            price: product.price,
            quantity: item.quantity,
          }
        })

        const amount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
        orderItems.forEach((item) => {
          const product = mockProducts.find((p) => p.id === item.productId)!
          product.stock -= item.quantity
        })

        let institutionId = body.institutionId as number | undefined
        let source: 'institution' | 'marketing_manual' = 'marketing_manual'
        let status: 'pending_marketing_confirm' | 'confirmed' = 'confirmed'

        if (user.role === 'partner') {
          institutionId = user.institutionId
          source = 'institution'
          status = 'pending_marketing_confirm'
        } else if (user.role === 'marketing' || user.role === 'admin') {
          source = 'marketing_manual'
          status = 'confirmed'
        }

        const institution = mockInstitutions.find((item) => item.id === institutionId)
        const order = {
          id: mockOrders.length + 1,
          orderNo: generateOrderNo(),
          amount,
          source,
          status,
          institutionId,
          institutionName: institution?.name,
          customerName: body.customerName as string,
          customerPhone: body.customerPhone as string,
          remark: (body.remark as string) || '',
          items: orderItems,
          createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        }
        mockOrders.unshift(order)
        if (institutionId) recalcInstitutionStats(institutionId)
        return success(order)
      } catch (e) {
        return fail(e instanceof Error ? e.message : '创建失败')
      }
    },
  },
  {
    url: '/api/orders/:id/confirm',
    method: 'post',
    response: ({ url, headers }: { url: string; headers: Record<string, string> }) => {
      const user = getTokenUser(headers.authorization)
      if (!user || (user.role !== 'marketing' && user.role !== 'admin')) {
        return fail('无权操作')
      }
      const id = parseIdFromUrl(url)
      const order = mockOrders.find((item) => item.id === id)
      if (!order) return fail('订单不存在')
      if (order.status !== 'pending_marketing_confirm') return fail('订单状态不允许确认')
      order.status = 'confirmed'
      return success(order)
    },
  },
  {
    url: '/api/orders/:id/complete',
    method: 'post',
    response: ({ url }: { url: string }) => {
      const id = parseIdFromUrl(url)
      const order = mockOrders.find((item) => item.id === id)
      if (!order) return fail('订单不存在')
      if (order.status !== 'confirmed') return fail('订单状态不允许完成')
      order.status = 'completed'
      return success(order)
    },
  },
  {
    url: '/api/orders/:id/cancel',
    method: 'post',
    response: ({ url }: { url: string }) => {
      const id = parseIdFromUrl(url)
      const order = mockOrders.find((item) => item.id === id)
      if (!order) return fail('订单不存在')
      if (order.status === 'completed' || order.status === 'cancelled') {
        return fail('订单状态不允许取消')
      }
      order.status = 'cancelled'
      if (order.institutionId) recalcInstitutionStats(order.institutionId)
      return success(order)
    },
  },
  {
    url: '/api/upload',
    method: 'post',
    response: () => success({ url: 'https://placeholder.example.com/image.jpg' }),
  },
] as MockMethod[]
