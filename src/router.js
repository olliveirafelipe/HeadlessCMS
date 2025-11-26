// src/router.js
import { createRouter, createWebHistory } from 'vue-router';

import ReviewList from './views/ReviewList.vue';
import ReviewDetail from './views/ReviewDetail.vue';
import CategoriesView from './views/CategoriesView.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: ReviewList,
  },
  {
    path: '/categories',
    name: 'categories',
    component: CategoriesView,
  },
  {
    path: '/review/:slug',
    name: 'review-detail',
    component: ReviewDetail,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

export default router;
