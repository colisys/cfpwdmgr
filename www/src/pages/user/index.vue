<template>
  <f7Page name="user-center">
    <f7Navbar>
      <f7NavLeft>
        <f7Link back icon-only icon-f7="arrow_left"></f7Link>
      </f7NavLeft>
      {{ $t('user.title') }}
    </f7Navbar>

    <f7Block>
      <f7Card>
        <f7CardHeader>
          {{ $t('user.you') }}
        </f7CardHeader>
        <f7CardContent>
          <f7Block>
            <div class="grid grid-cols-2 grid-gap">
              <div>{{ $t('data.form.username') }}</div>
              <div>{{ userInfo?.uuid }}</div>
            </div>
          </f7Block>
        </f7CardContent>
      </f7Card>

      <f7List inset strong>
        <f7ListItem accordion-item :title="$t('user.changePassword')">
          <f7AccordionContent>
            <f7Block>
              <p style="color: #f00">{{ $t('user.changePasswordTip') }}</p>
            </f7Block>
            <f7List form>
              <f7ListInput
                type="password"
                outline
                floating-label
                :label="$t('user.newPassword')"
                autocomplete="off"
                v-model:value="form.newMasterKey"
              ></f7ListInput>
              <f7ListButton color="green" @click="handleResetPassword">
                {{ $t('data.form.submit') }}
              </f7ListButton>
            </f7List>
          </f7AccordionContent>
        </f7ListItem>
      </f7List>

      <f7List inset strong>
        <f7ListButton color="red" @click="useRouter().navigate('/user/deregister')">
          <f7Icon f7="person_badge_minus"></f7Icon>
          {{ $t('user.deregister') }}
        </f7ListButton>
        <f7ListItem color="red" style="font-size: small">
          {{ $t('user.deregisterTip') }}
        </f7ListItem>
      </f7List>
    </f7Block>
  </f7Page>
</template>

<script lang="ts" setup>
import {
  f7AccordionContent,
  f7AccordionToggle,
  f7Block,
  f7BlockTitle,
  f7Card,
  f7CardContent,
  f7CardHeader,
  f7Icon,
  f7Link,
  f7List,
  f7ListButton,
  f7ListInput,
  f7ListItem,
  f7Navbar,
  f7NavLeft,
  f7Page,
  f7,
} from 'framework7-vue';
import { useSession } from '../../js/utils/session';
import { SESSION_KEY } from '../../js/constants';
import { useRouter } from '../../js/utils/router';
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { useApi } from '../../js/api';

const { t } = useI18n();

const userInfo = useSession().get(SESSION_KEY)!;
const form = reactive({
  newMasterKey: '',
});
const handleResetPassword = () => {
  f7.dialog.create({
    title: t('user.changePassword'),
    buttons: [
      {
        text: t('app.yes'),
        onClick: () => {
          f7.preloader.show();
          useApi()
            .resetPassword(form.newMasterKey)
            .then(() => {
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
            })
            .finally(() => {
              f7.preloader.hide();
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
</script>
