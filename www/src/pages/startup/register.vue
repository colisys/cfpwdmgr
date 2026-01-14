<script setup lang="ts">
import {
  f7Page,
  f7Navbar,
  f7Block,
  f7Link,
  f7List,
  f7ListItem,
  f7Button,
  f7ListInput,
  f7Checkbox,
  f7,
} from 'framework7-vue';
import { computed, inject } from 'vue';
import { ref } from 'vue';
import { useApi } from '../../js/api';
import { useSession } from '../../js/utils/session';
import { useI18n } from 'vue-i18n';
import { useRouter } from '../../js/utils/router';

const { t } = useI18n();

const masterKey = ref('');
const doRegister = () => {
  if (!isRegisterButtonEnabled.value) return;

  useApi()
    .register(masterKey.value)
    .then((result) => {
      const { success, data, error } = result;
      if (success) {
        const { encryptedKey, uuid } = data;
        f7.dialog
          .create({
            title: t('startup.register.successTitle'),
            text: t('startup.register.success', [uuid]),
            buttons: [
              {
                text: t('app.ok'),
                close: true,
                onClick: () => {
                  useRouter().back();
                },
              },
            ],
          })
          .open();
      } else {
        f7.dialog.alert(error, t('startup.register.errorTitle'));
      }
    })
    .finally(() => {
      masterKey.value = '';
      checked1.value = false;
      checked2.value = false;
      checked3.value = false;
    });
};

const checked1 = ref(false);
const checked2 = ref(false);
const checked3 = ref(false);

const isRegisterButtonEnabled = computed(
  () => masterKey.value.length > 0 && checked1.value && checked2.value && checked3.value,
);

const open = (url: string) => window.open(url, '_blank');
</script>

<template>
  <f7-page>
    <f7-navbar :title="$t('startup.register.title')" back-link="Back"></f7-navbar>
    <f7-block>
      <f7-list form small-inset-md>
        <f7-list-input
          :label="$t('startup.masterKey')"
          type="password"
          v-model:value="masterKey"
          outline
          floating-label
        ></f7-list-input>

        <f7-list-item checkbox @update:checked="(val) => (checked1 = val)">
          <p>
            {{ $t('startup.register.agree') }}
            <f7-link
              @click="() => open('/privacy.md')"
              :text="$t('startup.register.agree1')"
            ></f7-link>
          </p>
        </f7-list-item>

        <f7-list-item checkbox @update:checked="(val) => (checked2 = val)">
          <p>
            {{ $t('startup.register.agree') }}
            <f7-link @click="() => open('/tos.md')" :text="$t('startup.register.agree2')"></f7-link>
          </p>
        </f7-list-item>

        <f7-list-item checkbox @update:checked="(val) => (checked3 = val)">
          <p>
            {{ $t('startup.register.agree') }}
            <f7-link
              @click="() => open('/personal.md')"
              :text="$t('startup.register.agree3')"
            ></f7-link>
          </p>
        </f7-list-item>

        <f7ListItem>
          <f7-button
            color="green"
            fill
            :style="{
              'pointer-events': isRegisterButtonEnabled ? '' : 'none',
              opacity: isRegisterButtonEnabled ? 1 : 0.5,
            }"
            @click="doRegister"
            >{{ $t('startup.register.title') }}</f7-button
          >
        </f7ListItem>
      </f7-list>
    </f7-block>
  </f7-page>
</template>
