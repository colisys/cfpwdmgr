<script setup lang="ts">
import {
  f7Button,
  f7Navbar,
  f7Page,
  f7List,
  f7ListItem,
  f7ListInput,
  f7TextEditor,
  f7,
  f7ListButton,
  f7NavLeft,
  f7Link,
} from 'framework7-vue';
import { useApi } from '../../js/api';
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from '../../js/utils/router';
import { PlainPwd } from '../../js/types';
import { useCrypto } from '../../js/utils/crypto';
import { useSession } from '../../js/utils/session';
import { SESSION_KEY } from '../../js/constants';

const { t } = useI18n();
const props = defineProps<{
  uuid: string;
  f7router: typeof f7.view.current.router;
}>();

const dataV1 = reactive<PlainPwd>({
  title: '',
  username: '',
  password: '',
  website: '',
  description: '',
});

const handleSubmit = () => {
  f7.preloader.show();
  useApi()
    .dataUpdate(props.uuid, JSON.stringify(dataV1))
    .then((_) => {
      f7.toast.show({
        text: t('app.success'),
        closeTimeout: 2000,
        position: 'center',
      });
      useRouter().back(undefined, {
        ignoreCache: true,
        force: true,
      });
    })
    .catch(async (err) => {
      if (err instanceof Response) {
        f7.dialog
          .create({
            title: t('app.error'),
            text: await err.text(),
            buttons: [
              {
                text: t('app.ok'),
                close: true,
              },
            ],
          })
          .open();
      }
    })
    .finally(() => {
      f7.preloader.hide();
    });
};

const handleDecryption = () => {
  f7.preloader.show();
  useApi()
    .dataFetch(props.uuid)
    .then(async (res) => {
      let { success, data, error }: { success: boolean; data?: string; error?: string } = await (
        await useCrypto(useSession().get(SESSION_KEY)!.encryptedKey)
      ).decrypt(res.data);
      if (success) {
        let pwd = JSON.parse(data!) as Record<string, any>;
        for (const key in pwd) {
          if (!Object.hasOwn(pwd, key)) continue;
          const element = pwd[key]!;
          (dataV1 as Record<string, any>)[key] = element;
        }
      } else {
        console.error(error);
        f7.toast.show({
          text: t('app.error'),
          closeTimeout: 2000,
          position: 'center',
        });
        useRouter().back();
      }
    })
    .catch((error) => {
      console.error(error);
      f7.toast.show({
        text: t('app.error'),
        closeTimeout: 2000,
        position: 'center',
      });
      useRouter().back();
    })
    .finally(() => {
      f7.preloader.hide();
    });
};
</script>

<template>
  <f7Page name="data-add" @page:afterin="handleDecryption">
    <f7Navbar>
      <f7NavLeft>
        <f7Link back icon-only icon-f7="arrow_left"></f7Link>
        {{ $t('data.edit') }}
      </f7NavLeft>
    </f7Navbar>
    <f7List>
      <f7ListInput
        v-model:value="dataV1.title"
        :label="$t('data.form.title')"
        floating-label
        outline
      ></f7ListInput>
      <f7ListInput
        v-model:value="dataV1.username"
        :label="$t('data.form.username')"
        floating-label
        outline
      ></f7ListInput>
      <f7ListInput
        v-model:value="dataV1.password"
        :label="$t('data.form.password')"
        floating-label
        outline
      ></f7ListInput>
      <f7ListInput
        v-model:value="dataV1.website"
        :label="$t('data.form.website')"
        floating-label
        outline
      ></f7ListInput>
      <f7ListInput
        v-model:value="dataV1.description"
        :label="$t('data.form.description')"
        floating-label
        outline
        type="textarea"
      ></f7ListInput>
      <f7ListButton @click="handleSubmit">
        {{ $t('data.form.submit') }}
      </f7ListButton>
    </f7List>
  </f7Page>
</template>
