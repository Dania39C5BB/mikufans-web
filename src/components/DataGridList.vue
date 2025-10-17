<template>
  <div v-if="dataSource?.list != null && dataSource.list.length == 0">
    <no-data msg="空空如也"></no-data>
  </div>
  <div
    class="data-list"
    :style="{
      'grid-template-columns': `repeat(${gridCount} , 1fr)`
    }"
  >
    <template v-for="(item, index) in dataSource?.list" :key="index">
      <slot :data="item"></slot>
    </template>
  </div>
  <div class="pagination" v-if="showPagination && dataSource.pageTotal >= 1">
    <el-pagination
      background
      :total="dataSource.totalCount"
      :current-page.sync="dataSource.pageNo"
      layout="prev,pager,next"
      @current-change="handlePageNoChange"
      :page-size="dataSource.pageSize"
    ></el-pagination>
  </div>
</template>

<script setup lang="ts">
import { ref, withDefaults } from 'vue'

const props = withDefaults(
  defineProps<{
    dataSource: any
    gridCount?: number
    showPagination?: boolean
  }>(),
  {
    dataSource: {},
    gridCount: 5,
    showPagination: true
  }
)
const emits = defineEmits(['loadData'])
const handlePageNoChange = (pageNo: number) => {
  props.dataSource.pageNo = pageNo
  emits('loadData')
}
</script>

<style lang="less" scoped>
.data-list {
  display: grid;
  grid-gap: 20px;
}
.pagination {
  margin-top: 20px;
  padding: 10px 0px 5px 0px;
  text-align: center;
  overflow: hidden;
  height: 50px;
  display: flex;
  justify-content: left;
}
</style>
