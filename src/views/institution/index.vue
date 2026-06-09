<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  getInstitutionList,
  createInstitution,
  updateInstitution,
  deleteInstitution,
} from '@/api/institution'
import type { Institution, InstitutionForm, InstitutionQuery } from '@/types'
import { INSTITUTION_STATUS_LABELS, formatAmount, calcCooperationDuration } from '@/utils/permission'

const loading = ref(false)
const tableData = ref<Institution[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const dialogTitle = ref('新增机构')
const formRef = ref<FormInstance>()

const query = reactive<InstitutionQuery>({
  page: 1,
  pageSize: 10,
  name: '',
  status: undefined,
})

const defaultForm = (): InstitutionForm => ({
  name: '',
  contact: '',
  phone: '',
  address: '',
  cooperationStartTime: '',
  status: 'enabled',
})

const form = ref<InstitutionForm>(defaultForm())

const rules: FormRules = {
  name: [{ required: true, message: '请输入机构名称', trigger: 'blur' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
  cooperationStartTime: [{ required: true, message: '请选择合作开始时间', trigger: 'change' }],
}

async function fetchList() {
  loading.value = true
  try {
    const data = await getInstitutionList(query)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.name = ''
  query.status = undefined
  query.page = 1
  fetchList()
}

function handleAdd() {
  dialogTitle.value = '新增机构'
  form.value = defaultForm()
  dialogVisible.value = true
}

function handleEdit(row: Institution) {
  dialogTitle.value = '编辑机构'
  form.value = { ...row }
  dialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (form.value.id) {
    await updateInstitution(form.value.id, form.value)
    ElMessage.success('更新成功')
  } else {
    await createInstitution(form.value)
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  fetchList()
}

async function handleDelete(row: Institution) {
  await ElMessageBox.confirm(`确定删除机构「${row.name}」吗？`, '提示', { type: 'warning' })
  await deleteInstitution(row.id)
  ElMessage.success('删除成功')
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div class="page-container">
    <div class="search-bar">
      <el-input v-model="query.name" placeholder="机构名称" clearable style="width: 200px" />
      <el-select v-model="query.status" placeholder="状态" clearable style="width: 120px">
        <el-option
          v-for="(label, key) in INSTITUTION_STATUS_LABELS"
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
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增机构</el-button>
    </div>

    <el-table v-loading="loading" :data="tableData" border stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="机构名称" min-width="160" />
      <el-table-column prop="contact" label="联系人" width="100" />
      <el-table-column prop="phone" label="联系电话" width="130" />
      <el-table-column prop="address" label="地址" min-width="180" show-overflow-tooltip />
      <el-table-column prop="cooperationStartTime" label="合作开始时间" width="130" />
      <el-table-column label="合作时长" width="110">
        <template #default="{ row }">{{ calcCooperationDuration(row.cooperationStartTime) }}</template>
      </el-table-column>
      <el-table-column prop="orderCount" label="合作单数" width="90" align="center" />
      <el-table-column label="合作金额" width="120" align="right">
        <template #default="{ row }">{{ formatAmount(row.totalAmount) }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">
            {{ INSTITUTION_STATUS_LABELS[row.status as keyof typeof INSTITUTION_STATUS_LABELS] }}
          </el-tag>
        </template>
      </el-table-column>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="机构名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入机构名称" />
        </el-form-item>
        <el-form-item label="联系人" prop="contact">
          <el-input v-model="form.contact" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="合作开始时间" prop="cooperationStartTime">
          <el-date-picker
            v-model="form.cooperationStartTime"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="enabled">启用</el-radio>
            <el-radio value="disabled">停用</el-radio>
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
