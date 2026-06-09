import type { RouteRecordRaw } from 'vue-router'
import type { UserRole } from '@/types'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    roles?: UserRole[]
    hidden?: boolean
  }
}

export const asyncRoutes: RouteRecordRaw[] = [
  {
    path: 'account',
    name: 'Account',
    component: () => import('@/views/account/index.vue'),
    meta: { title: '账号管理', icon: 'User', roles: ['admin'] },
  },
  {
    path: 'institution',
    name: 'Institution',
    component: () => import('@/views/institution/index.vue'),
    meta: { title: '合作机构管理', icon: 'OfficeBuilding', roles: ['admin'] },
  },
  {
    path: 'order',
    name: 'Order',
    component: () => import('@/views/order/index.vue'),
    meta: { title: '订单管理', icon: 'Document', roles: ['admin', 'marketing', 'partner'] },
  },
  {
    path: 'product',
    name: 'Product',
    component: () => import('@/views/product/index.vue'),
    meta: { title: '商品管理', icon: 'Goods', roles: ['admin'] },
  },
  {
    path: 'report-log',
    name: 'ReportLog',
    component: () => import('@/views/report-log/index.vue'),
    meta: { title: '报告通知日志', icon: 'Bell', roles: ['admin'] },
  },
]

export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Login.vue'),
    meta: { hidden: true },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { hidden: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/order',
    children: asyncRoutes,
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/order',
  },
]
