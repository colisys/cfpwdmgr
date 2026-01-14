<template>
  <f7-app v-bind="f7params">
    <f7-view main class="safe-areas" url="/"></f7-view>
  </f7-app>
</template>
<script>
import { f7App, f7ready, f7View, f7 } from 'framework7-vue';

import routes from '../js/routes.js';
import store, { PwdVaultLocal } from '../js/store';
import { inject, onMounted, provide } from 'vue';
import { useSession } from '../js/utils/session.js';
import { SESSION_KEY } from '../js/constants.js';

export default {
  components: {
    f7App,
    f7View,
  },

  setup() {
    const session = useSession();

    const f7params = {
      name: 'Vault',
      theme: 'auto',
      store: {
        store,
        PwdVaultLocal,
      },
      routes: routes,
    };

    onMounted(() => {
      const token = session.get(SESSION_KEY);
      f7ready(() => {
        if (!token)
          f7.view.current.router.navigate({
            path: '/welcome',
          });
      });
    });

    return {
      f7params,
    };
  },
};
</script>
