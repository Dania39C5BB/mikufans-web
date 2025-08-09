import { createRouter, createWebHistory } from 'vue-router'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Layout',
      component: () => import('@/views/layout/Layout.vue'),
      children: [
        {
          path: '/',
          name: 'index',
          component: () => import('@/views/index/index.vue')
        },
        {
          path: '/v/:pCategoryCode',
          name: 'CategoryVideo',
          component: () => import('@/views/videoList/CategoryVideo.vue')
        },
        {
          path: '/v/:pCategoryCode/:categoryCode',
          name: 'ChildCategoryVideo',
          component: () => import('@/views/videoList/CategoryVideo.vue')
        },
        {
          path: '/video/:videoId',
          name: 'videoDetail',
          component: () => import('@/views/videoDetail/VideoDetail.vue')
        }
      ]
    }
  ]
})

export default router
