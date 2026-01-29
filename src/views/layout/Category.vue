<template>
  <div class="category" v-show="showType == 0">
    <router-link class="hot" to="/hot" target="_blank">
      <div class="iconfont icon-hot"></div>
      <div class="info">热门</div>
    </router-link>
    <!-- 骨架屏 -->
    <div class="category-skeleton" v-if="loading">
      <!-- <div class="hot-skeleton">
        <div class="icon-skeleton"></div>
        <div class="info-skeleton"></div>
      </div> -->
      <div
        class="category-list-skeleton"
        :style="{
          'grid-template-columns': `repeat(${gridNum},1fr)`
        }"
      >
        <div v-for="n in skeletonItemCount" :key="n" class="category-item-skeleton"></div>
      </div>
    </div>
    <div
      v-else
      class="category-list"
      :style="{
        'grid-template-columns': `repeat(${gridNum},1fr)`
      }"
    >
      <template v-for="index in showItemCount" :key="index">
        <el-popover
          :width="187"
          trigger="hover"
          :show-arrow="false"
          :offset="5"
          :placement="index <= showItemCount ? 'top' : 'bottom'"
          v-if="
            categoryStore.categoryList[index - 1].children &&
            categoryStore.categoryList[index - 1].children!.length > 0
          "
        >
          <template #reference>
            <router-link
              :class="[
                'category-item',
                categoryStore.categoryList[index - 1].categoryCode == route.params.pCategoryCode
                  ? 'active'
                  : ''
              ]"
              :to="`/v/${categoryStore.categoryList![index - 1].categoryCode}`"
              >{{ categoryStore.categoryList[index - 1].categoryIdName }}</router-link
            >
          </template>
          <div class="child-list">
            <router-link
              class="child"
              v-for="sub in categoryStore.categoryList![index - 1].children"
              :key="sub.categoryId"
              :to="`/v/${categoryStore.categoryList[index - 1].categoryCode}/${sub.categoryCode}`"
            >
              {{ sub.categoryIdName }}</router-link
            >
          </div>
        </el-popover>
        <router-link
          v-else
          :class="[
            'category-item',
            categoryStore.categoryList[index - 1].categoryCode == route.params.pCategoryCode
              ? 'active'
              : ''
          ]"
          :to="`/v/${categoryStore.categoryList![index - 1].categoryCode}`"
          >{{ categoryStore.categoryList[index - 1].categoryIdName }}</router-link
        >
      </template>
      <template v-if="categoryStore.categoryList.length > gridNum * 2">
        <el-popover :width="187" trigger="hover" :show-arrow="false" :offset="5" placement="bottom">
          <template #reference>
            <div class="category-item btn-category-more">
              更多<span class="iconfont icon-more"></span>
            </div>
          </template>
          <div class="child-list">
            <router-link
              class="child"
              v-for="item in categoryStore.categoryList.slice(
                gridNum * 2 - 1,
                categoryStore.categoryList.length
              )"
              :key="item.categoryId"
              :title="item.categoryIdName"
              :to="`/v${item.categoryCode}`"
              target="_blank"
            >
              {{ item.categoryIdName }}</router-link
            >
          </div>
        </el-popover>
      </template>
    </div>
  </div>
  <!-- 固定在顶部 -->
  <div :class="['category', mouseOver ? '' : 'category-out']" v-show="showType == 1">
    <router-link class="hot hot-out" to="/hot" target="_blank">
      <div class="iconfont icon-hot"></div>
      <div class="info">热门</div>
    </router-link>
    <!-- 骨架屏 -->
    <div class="category-skeleton" v-if="loading">
      <div
        class="category-list-skeleton"
        :style="{
          'grid-template-columns': `repeat(${gridNum},1fr)`
        }"
      >
        <div v-for="n in skeletonItemCount / 2" :key="n" class="category-item-skeleton"></div>
      </div>
    </div>
    <div
      v-else
      class="category-list"
      :style="{
        'grid-template-columns': `repeat(${gridNum},1fr)`
      }"
    >
      <template v-for="item in categoryStore.categoryList" :key="item.categoryId">
        <router-link class="category-item" :to="`/v/${item.categoryCode}`" target="_blank">
          {{ item.categoryIdName }}
        </router-link>
      </template>
    </div>
    <div
      :class="['category-op iconfont', mouseOver ? 'icon-up' : 'icon-down']"
      v-show="categoryStore.categoryList.length > gridNum"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useCategoryStore } from '@/stores/category'
import { useRoute } from 'vue-router'

const route = useRoute()
const categoryStore = useCategoryStore()
const props = withDefaults(
  defineProps<{
    showType?: number
    mouseOver?: boolean
  }>(),
  {
    showType: 0,
    mouseOver: false
  }
)

const loading = ref(true)
const gridNum = ref(10)
// 骨架屏显示的项目数量
const skeletonItemCount = computed(() => {
  return gridNum.value * 2
})

const showItemCount = computed(() => {
  let count = categoryStore.categoryList?.length
  console.log(count, '分类数量')
  if (categoryStore.categoryList!.length > gridNum.value * 2) {
    count = gridNum.value * 2 - 1
  }
  return count || 0
})

// 监听分类数据加载状态
watch(
  () => categoryStore.categoryList,
  (newList) => {
    // 如果有数据了，关闭加载状态
    if (newList && newList.length > 0) {
      // 添加一点延迟让动画更自然
      setTimeout(() => {
        loading.value = false
      }, 300)
    }
  },
  { immediate: true }
)

// 组件挂载后，如果一段时间后数据还没加载，也关闭加载状态（防止长时间显示骨架屏）
onMounted(() => {
  // setTimeout(() => {
  //   if (loading.value && categoryStore.categoryList.length === 0) {
  //     loading.value = false
  //   }
  // }, 3000) // 3秒超时
})
</script>

<style lang="less" scoped>
/* 骨架屏样式 */
.category-skeleton {
  width: 100%;
  display: flex;
  align-items: flex-start;

  .hot-skeleton {
    text-align: center;
    margin-right: 40px;

    .icon-skeleton {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      margin: 0 auto;
    }

    .info-skeleton {
      width: 40px;
      height: 16px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      border-radius: 4px;
      margin: 8px auto 0;
    }
  }

  .category-list-skeleton {
    width: 100%;
    flex: 1;
    display: grid;
    gap: 10px;

    .category-item-skeleton {
      height: 33px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
      border-radius: 6px;
      margin-right: 10px;
    }
  }
}

/* 骨架屏动画 */
@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.category {
  display: flex;
  align-items: center;
  .hot {
    text-align: center;
    margin-right: 40px;
    text-decoration: none;
    color: var(--text);
    .icon-hot {
      width: 46px;
      height: 46px;
      background: #f07775;
      color: #fff;
      font-size: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .info {
      margin-top: 8px;
    }
  }
  .category-list {
    width: 100%;
    display: grid;
    .category-item {
      line-height: 30px;
      padding: 0px 5px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      letter-spacing: 2px;
      border: 1px solid #f1f2f3;
      border-radius: 6px;
      background-color: #f6f7f8;
      color: #61666d;
      text-align: center;
      font-weight: 400;
      text-decoration: none;
      margin: 0 10px 10px 0;
      &:hover {
        background: #e1e3e5;
      }
    }
    .active {
      color: var(--blue);
    }
    .btn-category-more {
      .iconfont {
        font-size: 12px;
      }
      .icon-up {
        display: none;
      }
    }
    //展示更多
    .category-more {
      margin-left: 5px;
    }
  }
  .category-op {
    float: right;
    margin-left: 5px;
    margin-top: 7px;
  }
  //鼠标移除只展示一行
  .hot-out {
    width: 80px;
    height: 30px;
    display: flex;
    align-items: center;
    .icon-hot {
      width: 30px;
      font-size: 25px;
      height: auto;
      background: none;
      color: #61666d;
    }
    .info {
      margin-top: 0px;
      font-size: 15px;
      color: #61666d;
    }
  }
}

.category-out {
  overflow: hidden;
  height: 32px;
}
.child-list {
  display: flex;
  flex-wrap: wrap;
  .child {
    text-decoration: none;
    color: #61666d;
    padding: 5px;
    width: 80px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    &:hover {
      background: #e5e5e5;
      border-radius: 3px;
    }
  }
}
</style>
