import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, UserRole } from '@/types'
import { loginApi, getCurrentUserApi, logoutApi } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserInfo | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => userInfo.value?.role)
  const username = computed(() => userInfo.value?.username || '')

  function setToken(val: string) {
    token.value = val
    localStorage.setItem('token', val)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  function loadFromStorage() {
    const stored = localStorage.getItem('userInfo')
    if (stored) {
      try {
        userInfo.value = JSON.parse(stored)
      } catch {
        userInfo.value = null
      }
    }
  }

  async function login(username: string, password: string) {
    const data = await loginApi({ username, password })
    setToken(data.token)
    setUserInfo(data.user)
    return data
  }

  async function fetchUserInfo() {
    const data = await getCurrentUserApi()
    setUserInfo(data)
    return data
  }

  async function logout() {
    try {
      await logoutApi()
    } finally {
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }

  function hasRole(roles?: UserRole[]) {
    if (!roles || roles.length === 0) return true
    return !!role.value && roles.includes(role.value)
  }

  loadFromStorage()

  return {
    token,
    userInfo,
    isLoggedIn,
    role,
    username,
    login,
    fetchUserInfo,
    logout,
    hasRole,
    setToken,
    setUserInfo,
  }
})
