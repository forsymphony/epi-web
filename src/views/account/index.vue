<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getAccountList, createAccount, updateAccount, deleteAccount } from '@/api/account'
import { getAllInstitutions } from '@/api/institution'
import type { Account, AccountForm, AccountQuery, Institution, UserRole } from '@/types'
import { ROLE_LABELS, ACCOUNT_STATUS_LABELS } from '@/utils/permission'

const loading = ref(false)
const tableData = ref<Account[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('新增账号')
const formRef = ref<FormInstance>()
const institutionOptions = ref<Institution[]>([])

const query = reactive<AccountQuery>({
  page: 1,
  pageSize: 10,
  username: '',
  role: undefined,
  status: undefined,
})

const defaultForm = (): AccountForm => ({
  username: '',
  password: '',
  role: 'marketing',
  institutionId: undefined,
  status: 'enabled',
})

const form = ref<AccountForm>(defaultForm())

const rules = computed<FormRules>(() => ({
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: form.value.id
    ? []
    : [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  institutionId: [
    {
      validator: (_rule, value, callback) => {
        if (form.value.role === 'partner' && !value) {
          callback(new Error('合作机构角色必须选择关联机构'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
}))

async function fetchList() {
  loading.value = true
  try {
    const data = await getAccountList(query)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

async function fetchInstitutions() {
  institutionOptions.value = await getAllInstitutions()
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.username = ''
  query.role = undefined
  query.status = undefined
  query.page = 1
  fetchList()
}

function handleAdd() {
  dialogTitle.value = '新增账号'
  form.value = defaultForm()
  dialogVisible.value = true
}

function handleEdit(row: Account) {
  dialogTitle.value = '编辑账号'
  form.value = {
    id: row.id,
    username: row.username,
    role: row.role,
    institutionId: row.institutionId,
    status: row.status,
  }
  dialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (form.value.id) {
    await updateAccount(form.value.id, form.value)
    ElMessage.success('更新成功')
  } else {
    await createAccount(form.value)
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  fetchList()
}

async function handleDelete(row: Account) {
  await ElMessageBox.confirm(`确定删除账号「${row.username}」吗？`, '提示', { type: 'warning' })
  await deleteAccount(row.id)
  ElMessage.success('删除成功')
  fetchList()
}

function handleRoleChange() {
  if (form.value.role !== 'partner') {
    form.value.institutionId = undefined
  }
}

onMounted(() => {
  fetchList()
  fetchInstitutions()
})
</script>

<template>
  <div class="page-container">
    <div class="search-bar">
      <el-input v-model="query.username" placeholder="账号" clearable style="width: 180px" />
      <el-select v-model="query.role" placeholder="角色" clearable style="width: 140px">
        <el-option v-for="(label, key) in ROLE_LABELS" :key="key" :label="label" :value="key" />
      </el-select>
      <el-select v-model="query.status" placeholder="状态" clearable style="width: 120px">
        <el-option
          v-for="(label, key) in ACCOUNT_STATUS_LABELS"
          :key="key"
          :label="label"
          :value="key"
        />
      </el-select>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="table-toolbar">
      <span>共 {{ total }} 条</span>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增账号</el-button>
    </div>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="username" label="账号" min-width="120" />
      <el-table-column prop="role" label="角色" width="120">
        <template #default="{ row }">{{ ROLE_LABELS[row.role as UserRole] }}</template>
      </el-table-column>
      <el-table-column prop="institutionName" label="关联机构" min-width="160">
        <template #default="{ row }">{{ row.institutionName || '-' }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">
            {{ ACCOUNT_STATUS_LABELS[row.status as keyof typeof ACCOUNT_STATUS_LABELS] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="170" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="480px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" placeholder="请输入账号" />
        </el-form-item>
        <el-form-item label="密码" prop="password" :required="!form.id">
          <el-input
            v-model="form.password"
            type="password"
            :placeholder="form.id ? '留空则不修改' : '请输入密码'"
            show-password
          />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width: 100%" @change="handleRoleChange">
            <el-option v-for="(label, key) in ROLE_LABELS" :key="key" :label="label" :value="key" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.role === 'partner'" label="关联机构" prop="institutionId">
          <el-select v-model="form.institutionId" placeholder="请选择机构" style="width: 100%">
            <el-option
              v-for="item in institutionOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="enabled">启用</el-radio>
            <el-radio value="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
