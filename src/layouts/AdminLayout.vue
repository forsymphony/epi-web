<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router'
import { asyncRoutes } from '@/router/routes'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import {
  User,
  OfficeBuilding,
  Document,
  Goods,
  Bell,
  Fold,
  Expand,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()

const iconMap: Record<string, typeof User> = {
  User,
  OfficeBuilding,
  Document,
  Goods,
  Bell,
}

function resolveMenuPath(item: RouteRecordRaw) {
  const path = item.path.startsWith('/') ? item.path : `/${item.path}`
  return path
}

const menuRoutes = computed(() =>
  asyncRoutes
    .filter((item) => userStore.hasRole(item.meta?.roles))
    .map((item) => ({
      ...item,
      menuPath: resolveMenuPath(item),
    })),
)

const activeMenu = computed(() => route.path)

function handleMenuSelect(index: string) {
  if (index === route.path) return
  router.push(index)
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <el-container class="admin-layout">
    <el-aside :width="appStore.sidebarCollapsed ? '64px' : '220px'" class="sidebar">
      <div class="logo-area">
        <span v-if="!appStore.sidebarCollapsed">EPI 管理后台</span>
        <span v-else>EPI</span>
      </div>
      <el-menu
        :key="activeMenu"
        :default-active="activeMenu"
        :collapse="appStore.sidebarCollapsed"
        background-color="#001529"
        text-color="#ffffffa6"
        active-text-color="#fff"
        @select="handleMenuSelect"
      >
        <el-menu-item v-for="item in menuRoutes" :key="item.menuPath" :index="item.menuPath">
          <el-icon>
            <component :is="iconMap[item.meta?.icon || 'Document']" />
          </el-icon>
          <template #title>{{ item.meta?.title }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="appStore.toggleSidebar">
            <Fold v-if="!appStore.sidebarCollapsed" />
            <Expand v-else />
          </el-icon>
          <span class="page-title">{{ route.meta.title }}</span>
        </div>
        <div class="header-right">
          <span class="username">{{ userStore.username }}</span>
          <el-button type="primary" link @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view :key="route.fullPath" />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped lang="scss">
.admin-layout {
  min-height: 100vh;
  min-width: 1280px;
}

.sidebar {
  background: #001529;
  transition: width 0.3s;
  overflow: hidden;

  .logo-area {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    border-bottom: 1px solid #ffffff1a;
    white-space: nowrap;
    overflow: hidden;
  }

  .el-menu {
    border-right: none;
  }
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  padding: 0 20px;

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .collapse-btn {
    font-size: 20px;
    cursor: pointer;
    color: #606266;

    &:hover {
      color: #409eff;
    }
  }

  .page-title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 12px;

    .username {
      color: #606266;
      font-size: 14px;
    }
  }
}

.main-content {
  background: #f5f7fa;
  padding: 20px;
}
</style>
