<script setup lang="ts">
import {
  f7Page,
  f7Button,
  f7List,
  f7ListInput,
  f7ListItem,
  f7LoginScreenTitle,
  f7Link,
  f7,
  f7Block,
} from 'framework7-vue';
import { ref, nextTick } from 'vue';
import { useRouter } from '../../js/utils/router';
import { useApi } from '../../js/api';
import { useSession } from '../../js/utils/session';
import { useI18n } from 'vue-i18n';
import { SESSION_KEY } from '../../js/constants.js';

const { t } = useI18n();

const masterKey = ref('');
const rotationAngle = ref(0);
const uid = ref('');

const handleKeyInput = async (event: Event) => {
  masterKey.value = (event.target as any).value;
  const randomAngle = (Math.random() * 100 > 50 ? 1 : -1) * Math.floor(Math.random() * 145);
  rotationAngle.value += randomAngle;
  await nextTick();
  document
    .querySelector('.vault-container')
    ?.setAttribute('style', `--rotationAngle: ${rotationAngle.value}deg`);
};

const login = () => {
  f7.preloader.show();

  useApi()
    .login(masterKey.value, uid.value)
    .then((result) => {
      const { data } = result;
      useSession().set(SESSION_KEY, data);
      f7.toast
        .create({
          text: t('startup.login.successTitle'),
          position: 'center',
          closeTimeout: 2000,
          on: {
            open: () => {
              useRouter().redirect('/');
            },
          },
        })
        .open();
    })
    .catch(async (result) => {
      if (result instanceof Response) {
        const { error } = await result.json();
        f7.dialog.alert(error, t('startup.login.errorTitle'));
      }
    })
    .finally(() => {
      f7.preloader.hide();
    });
};
</script>

<template>
  <f7-page login-screen>
    <f7-login-screen-title>{{ $t('startup.login.title') }}</f7-login-screen-title>

    <f7-list form>
      <f7-list-input
        :label="$t('startup.uid')"
        type="text"
        v-model="uid"
        outline
        floating-label
        v-model:value="uid"
      >
      </f7-list-input>
      <f7-list-input
        :label="$t('startup.masterKey')"
        type="password"
        @input="handleKeyInput"
        outline
        floating-label
      ></f7-list-input>
      <f7ListItem>
        <f7-link href="/startup/register">{{ $t('startup.register.title') }}</f7-link>
        <f7-button color="green" fill round large @click="login">{{
          $t('startup.login.title')
        }}</f7-button>
      </f7ListItem>
    </f7-list>
  </f7-page>
</template>

<style scoped>
.vault-container {
  display: flex;
  justify-content: center;
}
</style>
