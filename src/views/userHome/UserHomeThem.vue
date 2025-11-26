<template>
  <div class="theme-body">
    <el-drawer lock-scroll v-model="showDrawer" title="选择背景" direction="btt" size="45%">
      <el-scrollbar height="100%">
        <div class="theme-grid-list">
          <div
            class="grid-item"
            v-for="(item, index) in themeCount"
            :key="index"
            @click="switchTheme(item)"
          >
            <img :src="getLocalImage('uhome-bg/' + item + '.png')" alt="" />
            <div class="checked iconfont icon-checked" v-if="currentTheme == item"></div>
          </div>
        </div>
      </el-scrollbar>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { uHomeEditTheme } from '@/services/api/uHome'
import { getLocalImage } from '@/utils/utilsFun'
import { ref, reactive, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

const emit = defineEmits(['changeTheme'])

const showDrawer = ref(false)

const themeCount = ref(10)
const currentTheme = ref(0)

//修改主题
const switchTheme = async (item: number) => {
  currentTheme.value = item

  await uHomeEditTheme(item)
  showDrawer.value = false
  emit('changeTheme', item)
}

const show = (theme: number) => {
  showDrawer.value = true
  currentTheme.value = theme
}

defineExpose({
  show
})
</script>

<style lang="less" scoped>
.theme-body {
  :deep(.el-drawer__body) {
    padding: 0px;
  }
  :deep(.el-drawer__header) {
    margin-bottom: 0px;
  }
  .theme-grid-list {
    margin: 0 auto;
    width: 1400px;
    display: grid;
    grid-gap: 20px;
    grid-template-columns: repeat(5, 1fr);
    .grid-item {
      position: relative;
      cursor: pointer;
      .checked {
        position: absolute;
        top: 0;
        right: 0;
        font-size: 30px;
        color: var(--blue);
      }

      img {
        width: 100%;
        object-fit: fill;
        border: 2px solid #ddd;
        &:hover {
          border: 2px solid var(--blue);
        }
      }
    }
  }
}
</style>
