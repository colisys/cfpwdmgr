import { f7 } from 'framework7-vue';
import { Router } from 'framework7/types';

export const useRouter = () => {
  const instance = f7.view.current.router;
  return {
    navigate: (url: string, options?: Router.RouteOptions | undefined) => {
      instance.navigate(url, options);
    },
    back: (
      url: string | undefined = undefined,
      options: Router.RouteOptions | undefined = undefined,
    ) => {
      instance.back(url, options);
    },
    redirect: (url: string, options?: Router.RouteOptions | undefined) => {
      instance.navigate(url, {
        ...options,
        clearPreviousHistory: true,
        ignoreCache: true,
      });
    },
    refreshPage: () => {
      instance.refreshPage();
    },
    getInstance: () => instance,
  };
};
