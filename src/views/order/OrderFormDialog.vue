<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { createOrder } from '@/api/order'
import { getAllInstitutions } from '@/api/institution'
import { getAllProducts } from '@/api/product'
import { useUserStore } from '@/stores/user'
import type { Institution, Product, OrderForm } from '@/types'
import { formatAmount } from '@/utils/permission'

const props = defineProps<{
  visible: boolean
  mode: 'manual' | 'partner'
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
}>()

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const institutionOptions = ref<Institution[]>([])
const productOptions = ref<Product[]>([])

const form = ref<OrderForm>({
  institutionId: undefined,
  items: [{ productId: 0, quantity: 1 }],
  customerName: '',
  customerPhone: '',
  remark: '',
})

const dialogTitle = computed(() =>
  props.mode === 'partner' ? '创建订单' : '手动开单',
)

const isPartner = computed(() => props.mode === 'partner')

const totalAmount = computed(() => {
  return form.value.items.reduce((sum, item) => {
    const product = productOptions.value.find((p) => p.id === item.productId)
    return sum + (product?.price || 0) * item.quantity
  }, 0)
})

const rules: FormRules = {
  institutionId: [
    {
      validator: (_rule, value, callback) => {
        if (!isPartner.value && !value) {
          callback(new Error('请选择合作机构'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
  customerName: [{ required: true, message: '请输入客户姓名', trigger: 'blur' }],
  customerPhone: [
    { required: true, message: '请输入客户手机', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
}

watch(
  () => props.visible,
  async (val) => {
    if (val) {
      await loadOptions()
      resetForm()
    }
  },
)

async function loadOptions() {
  const [institutions, products] = await Promise.all([
    getAllInstitutions(),
    getAllProducts(),
  ])
  institutionOptions.value = institutions
  productOptions.value = products

  if (isPartner.value && userStore.userInfo?.institutionId) {
    form.value.institutionId = userStore.userInfo.institutionId
  }
}

function resetForm() {
  form.value = {
    institutionId: isPartner.value ? userStore.userInfo?.institutionId : undefined,
    items: [{ productId: productOptions.value[0]?.id || 0, quantity: 1 }],
    customerName: '',
    customerPhone: '',
    remark: '',
  }
}

function addItem() {
  form.value.items.push({ productId: productOptions.value[0]?.id || 0, quantity: 1 })
}

function removeItem(index: number) {
  if (form.value.items.length <= 1) {
    ElMessage.warning('至少保留一个商品')
    return
  }
  form.value.items.splice(index, 1)
}

function getProductPrice(productId: number) {
  const product = productOptions.value.find((p) => p.id === productId)
  return product ? formatAmount(product.price) : '-'
}

function getProductStock(productId: number) {
  const product = productOptions.value.find((p) => p.id === productId)
  return product?.stock ?? 0
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  const validItems = form.value.items.filter((item) => item.productId && item.quantity > 0)
  if (validItems.length === 0) {
    ElMessage.warning('请选择商品')
    return
  }

  submitting.value = true
  try {
    await createOrder({ ...form.value, items: validItems })
    ElMessage.success('订单创建成功')
    emit('update:visible', false)
    emit('success')
  } finally {
    submitting.value = false
  }
}

function handleClose() {
  emit('update:visible', false)
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="dialogTitle"
    width="640px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="合作机构" prop="institutionId">
        <el-select
          v-model="form.institutionId"
          placeholder="请选择合作机构"
          style="width: 100%"
          :disabled="isPartner"
        >
          <el-option
            v-for="item in institutionOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="商品明细" required>
        <div class="items-list">
          <div v-for="(item, index) in form.items" :key="index" class="item-row">
            <el-select v-model="item.productId" placeholder="选择商品" style="flex: 1">
              <el-option
                v-for="p in productOptions"
                :key="p.id"
                :label="`${p.name} (${formatAmount(p.price)})`"
                :value="p.id"
              />
            </el-select>
            <el-input-number v-model="item.quantity" :min="1" :max="getProductStock(item.productId)" />
            <span class="item-price">{{ getProductPrice(item.productId) }}</span>
            <el-button :icon="Delete" circle @click="removeItem(index)" />
          </div>
          <el-button type="primary" link :icon="Plus" @click="addItem">添加商品</el-button>
        </div>
      </el-form-item>

      <el-form-item label="客户姓名" prop="customerName">
        <el-input v-model="form.customerName" placeholder="请输入客户姓名" />
      </el-form-item>
      <el-form-item label="客户手机" prop="customerPhone">
        <el-input v-model="form.customerPhone" placeholder="请输入客户手机" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="备注信息" />
      </el-form-item>
      <el-form-item label="订单金额">
        <span class="total-amount">{{ formatAmount(totalAmount) }}</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">提交订单</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.items-list {
  width: 100%;

  .item-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .item-price {
    width: 80px;
    text-align: right;
    color: #606266;
    font-size: 13px;
  }
}

.total-amount {
  font-size: 20px;
  font-weight: 600;
  color: #f56c6c;
}
</style>
