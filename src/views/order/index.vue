<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getOrderList, confirmOrder, completeOrder, cancelOrder } from '@/api/order'
import { getAllInstitutions } from '@/api/institution'
import { useUserStore } from '@/stores/user'
import type { Order, OrderQuery, Institution, OrderSource, OrderStatus } from '@/types'
import {
  ORDER_SOURCE_LABELS,
  ORDER_STATUS_LABELS,
  formatAmount,
} from '@/utils/permission'
import OrderFormDialog from './OrderFormDialog.vue'

const userStore = useUserStore()
const loading = ref(false)
const tableData = ref<Order[]>([])
const total = ref(0)
const institutionOptions = ref<Institution[]>([])
const orderDialogVisible = ref(false)
const orderDialogMode = ref<'manual' | 'partner'>('manual')

const query = reactive<OrderQuery>({
  page: 1,
  pageSize: 10,
  orderNo: '',
  source: undefined,
  status: undefined,
  institutionId: undefined,
})

const canManualCreate = computed(
  () => userStore.role === 'admin' || userStore.role === 'marketing',
)

const canPartnerCreate = computed(() => userStore.role === 'partner')

const canConfirm = computed(
  () => userStore.role === 'admin' || userStore.role === 'marketing',
)

const canManageStatus = computed(() => userStore.role === 'admin')

async function fetchList() {
  loading.value = true
  try {
    const data = await getOrderList(query)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

async function fetchInstitutions() {
  if (userStore.role === 'admin' || userStore.role === 'marketing') {
    institutionOptions.value = await getAllInstitutions()
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.orderNo = ''
  query.source = undefined
  query.status = undefined
  query.institutionId = undefined
  query.page = 1
  fetchList()
}

function openManualDialog() {
  orderDialogMode.value = 'manual'
  orderDialogVisible.value = true
}

function openPartnerDialog() {
  orderDialogMode.value = 'partner'
  orderDialogVisible.value = true
}

async function handleConfirm(row: Order) {
  await ElMessageBox.confirm(`确定确认订单「${row.orderNo}」吗？`, '确认订单', {
    type: 'warning',
  })
  await confirmOrder(row.id)
  ElMessage.success('订单已确认')
  fetchList()
}

async function handleComplete(row: Order) {
  await ElMessageBox.confirm(`确定完成订单「${row.orderNo}」吗？`, '完成订单', {
    type: 'warning',
  })
  await completeOrder(row.id)
  ElMessage.success('订单已完成')
  fetchList()
}

async function handleCancel(row: Order) {
  await ElMessageBox.confirm(`确定取消订单「${row.orderNo}」吗？`, '取消订单', {
    type: 'warning',
  })
  await cancelOrder(row.id)
  ElMessage.success('订单已取消')
  fetchList()
}

function showConfirmBtn(row: Order) {
  return (
    canConfirm.value &&
    row.status === 'pending_marketing_confirm' &&
    row.source === 'institution'
  )
}

function getStatusType(status: OrderStatus) {
  const map: Record<OrderStatus, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    pending_marketing_confirm: 'warning',
    confirmed: '',
    completed: 'success',
    cancelled: 'info',
  }
  return map[status]
}

onMounted(() => {
  fetchList()
  fetchInstitutions()
})
</script>

<template>
  <div class="page-container">
    <div class="search-bar">
      <el-input v-model="query.orderNo" placeholder="订单号" clearable style="width: 180px" />
      <el-select v-model="query.source" placeholder="订单来源" clearable style="width: 140px">
        <el-option
          v-for="(label, key) in ORDER_SOURCE_LABELS"
          :key="key"
          :label="label"
          :value="key as OrderSource"
        />
      </el-select>
      <el-select v-model="query.status" placeholder="订单状态" clearable style="width: 140px">
        <el-option
          v-for="(label, key) in ORDER_STATUS_LABELS"
          :key="key"
          :label="label"
          :value="key as OrderStatus"
        />
      </el-select>
      <el-select
        v-if="institutionOptions.length"
        v-model="query.institutionId"
        placeholder="合作机构"
        clearable
        style="width: 180px"
      >
        <el-option
          v-for="item in institutionOptions"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="table-toolbar">
      <span>共 {{ total }} 条</span>
      <div>
        <el-button v-if="canManualCreate" type="primary" :icon="Plus" @click="openManualDialog">
          手动开单
        </el-button>
        <el-button v-if="canPartnerCreate" type="primary" :icon="Plus" @click="openPartnerDialog">
          创建订单
        </el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="orderNo" label="订单号" min-width="160" />
      <el-table-column label="金额" width="110" align="right">
        <template #default="{ row }">{{ formatAmount(row.amount) }}</template>
      </el-table-column>
      <el-table-column prop="createdAt" label="下单时间" width="170" />
      <el-table-column prop="source" label="订单来源" width="120">
        <template #default="{ row }">{{ ORDER_SOURCE_LABELS[row.source as OrderSource] }}</template>
      </el-table-column>
      <el-table-column prop="status" label="订单状态" width="120">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ ORDER_STATUS_LABELS[row.status as OrderStatus] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="institutionName" label="合作机构" min-width="150">
        <template #default="{ row }">{{ row.institutionName || '-' }}</template>
      </el-table-column>
      <el-table-column prop="customerName" label="客户姓名" width="100" />
      <el-table-column prop="customerPhone" label="客户手机" width="130" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button v-if="showConfirmBtn(row)" type="primary" link @click="handleConfirm(row)">
            确认订单
          </el-button>
          <el-button
            v-if="canManageStatus && row.status === 'confirmed'"
            type="success"
            link
            @click="handleComplete(row)"
          >
            完成
          </el-button>
          <el-button
            v-if="canManageStatus && !['completed', 'cancelled'].includes(row.status)"
            type="danger"
            link
            @click="handleCancel(row)"
          >
            取消
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="fetchList"
      />
    </div>

    <OrderFormDialog
      v-model:visible="orderDialogVisible"
      :mode="orderDialogMode"
      @success="fetchList"
    />
  </div>
</template>
