import HomePage from '../pages/home.vue';
import { RouterOptions } from './types';

const createRouter = (routerParam: RouterOptions) => routerParam;

var routes = createRouter([
  {
    path: '/',
    component: HomePage,
  },
  {
    path: '/welcome',
    asyncComponent: () => import('../pages/welcome.vue'),
  },
  {
    path: '/about',
    asyncComponent: () => import('../pages/about.vue'),
  },
  {
    path: '/startup/login',
    asyncComponent: () => import('../pages/startup/login.vue'),
  },
  {
    path: '/startup/register',
    asyncComponent: () => import('../pages/startup/register.vue'),
  },
  {
    path: '/data/add',
    asyncComponent: () => import('../pages/data/add.vue'),
  },
  {
    path: '/data/edit',
    asyncComponent: () => import('../pages/data/edit.vue'),
  },
  {
    path: '/data/mgr',
    asyncComponent: () => import('../pages/data/mgr.vue'),
  },
  {
    path: '/user/index',
    asyncComponent: () => import('../pages/user/index.vue'),
  },
  {
    path: '/user/deregister',
    asyncComponent: () => import('../pages/user/deregister.vue'),
  },
  {
    path: '/settings',
    asyncComponent: () => import('../pages/settings.vue'),
  },
]);

export default routes;
