import { createRouter, createWebHashHistory } from 'vue-router'
import { constantRoutes } from './routes'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = createRouter({
  history: createWebHashHistory(),
  routes: constantRoutes,
})

const whiteList = ['/login', '/403']

router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore()

  if (whiteList.includes(to.path)) {
    if (to.path === '/login' && userStore.isLoggedIn) {
      next(getDefaultRoute(userStore.role))
      return
    }
    next()
    return
  }

  if (!userStore.isLoggedIn) {
    next('/login')
    return
  }

  if (!userStore.userInfo) {
    try {
      await userStore.fetchUserInfo()
    } catch {
      await userStore.logout()
      next('/login')
      return
    }
  }

  const matched = to.matched[to.matched.length - 1]
  const roles = matched?.meta?.roles
  if (roles && roles.length > 0 && !userStore.hasRole(roles)) {
    ElMessage.warning('无权访问该页面')
    next('/403')
    return
  }

  next()
})

function getDefaultRoute(role?: string) {
  if (role === 'admin') return '/account'
  return '/order'
}

export default router
