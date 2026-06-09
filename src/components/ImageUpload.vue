<script setup lang="ts">
import { ref, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const previewUrl = ref(props.modelValue)

watch(
  () => props.modelValue,
  (val) => {
    previewUrl.value = val
  },
)

function handleFileChange(file: { raw?: File }) {
  if (!file.raw) return
  if (!file.raw.type.startsWith('image/')) {
    ElMessage.warning('请上传图片文件')
    return
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    const url = e.target?.result as string
    previewUrl.value = url
    emit('update:modelValue', url)
    ElMessage.success('图片已选择（本地预览，OSS 上传待接入）')
  }
  reader.readAsDataURL(file.raw)

  // TODO: 接入 OSS 上传时，替换为以下逻辑：
  // const formData = new FormData()
  // formData.append('file', file.raw)
  // const { url } = await post<{ url: string }>('/upload', formData)
  // emit('update:modelValue', url)
}

function handleRemove() {
  previewUrl.value = ''
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="image-upload">
    <el-upload
      class="uploader"
      :show-file-list="false"
      :auto-upload="false"
      accept="image/*"
      @change="handleFileChange"
    >
      <img v-if="previewUrl" :src="previewUrl" class="preview" alt="商品图片" />
      <el-icon v-else class="uploader-icon"><Plus /></el-icon>
    </el-upload>
    <el-button v-if="previewUrl" type="danger" link size="small" @click="handleRemove">
      移除图片
    </el-button>
    <div class="tip">支持本地预览，OSS 上传接口已预留</div>
  </div>
</template>

<style scoped lang="scss">
.image-upload {
  .uploader {
    :deep(.el-upload) {
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      width: 120px;
      height: 120px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;

      &:hover {
        border-color: #409eff;
      }
    }
  }

  .preview {
    width: 120px;
    height: 120px;
    object-fit: cover;
  }

  .uploader-icon {
    font-size: 28px;
    color: #8c939d;
  }

  .tip {
    margin-top: 4px;
    font-size: 12px;
    color: #909399;
  }
}
</style>
