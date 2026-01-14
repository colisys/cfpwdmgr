<template>
  <f7Page>
    <f7Navbar>
      <f7NavLeft>
        <f7Link back icon-only icon-f7="arrow_left"></f7Link>
      </f7NavLeft>
      {{ $t('user.deregister') }}
    </f7Navbar>

    <f7Block strong inset>
      <p style="color: #f00">{{ $t('user.deregisterTip') }}</p>
      <f7Button strong fill v-if="userInfo" href="/data/mgr">{{ $t('home.dataMgr') }}</f7Button>
    </f7Block>

    <f7List strong inset>
      <f7ListItem>{{ $t('user.deregister') }}</f7ListItem>
      <f7ListInput
        autocomplete="off"
        :label="$t('startup.uid')"
        floating-label
        outline
        v-model:value="form.uid"
      ></f7ListInput>
      <f7ListInput
        autocomplete="off"
        :label="$t('startup.masterKey')"
        type="password"
        floating-label
        outline
        v-model:value="form.masterKey"
      ></f7ListInput>
      <f7ListButton color="red" @click="handleDeregister">
        <f7Icon f7="person_badge_minus"></f7Icon>
        {{ $t('user.deregister') }}
      </f7ListButton>
    </f7List>
  </f7Page>
</template>

<script setup lang="ts">
import {
  f7Link,
  f7Block,
  f7List,
  f7ListButton,
  f7ListInput,
  f7Navbar,
  f7NavLeft,
  f7Page,
  f7BlockTitle,
  f7ListItem,
  f7Button,
  f7Icon,
  f7,
} from 'framework7-vue';
import { useI18n } from 'vue-i18n';
import { useSession } from '../../js/utils/session';
import { SESSION_KEY } from '../../js/constants';
import { reactive } from 'vue';
import { useApi } from '../../js/api';
import { useRouter } from '../../js/utils/router';

const { t } = useI18n();

const handleDeregister = () => {
  f7.dialog.create({
    title: t('user.deregister'),
    text: t('user.deregisterConfirm'),
    buttons: [
      {
        text: t('app.yes'),
        onClick: () => {
          useApi()
            .deregister(form.uid, form.masterKey)
            .then((_) => {
              f7.toast.show({
                text: t('app.success'),
                closeTimeout: 2000,
                position: 'center',
              });
              useSession().remove(SESSION_KEY);
              useRouter().redirect('/welcome');
            })
            .catch((err) => {
              console.error(err);
              f7.toast.show({
                text: t('app.error'),
                closeTimeout: 2000,
                position: 'center',
              });
            });
        },
      },
      {
        text: t('app.no'),
        close: true,
        strong: true,
      },
    ],
  }).open();
};
const userInfo = useSession().get(SESSION_KEY);
const form = reactive({
  uid: '',
  masterKey: '',
});
</script>
