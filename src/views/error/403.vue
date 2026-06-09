<script setup lang="ts">
</script>

<template>
  <div class="error-page">
    <el-result icon="warning" title="403" sub-title="抱歉，您无权访问此页面">
      <template #extra>
        <el-button type="primary" @click="$router.push('/order')">返回首页</el-button>
      </template>
    </el-result>
  </div>
</template>

<style scoped>
.error-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
</style>
