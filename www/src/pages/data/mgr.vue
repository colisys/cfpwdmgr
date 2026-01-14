<template>
  <f7Page name="data-mgr">
    <f7Navbar>
      <f7NavLeft>
        <f7Link back icon-only icon-f7="arrow_left"></f7Link>
      </f7NavLeft>
      {{ $t('home.dataMgr') }}
    </f7Navbar>

    <f7Block>
      <f7List strong inset>
        <f7ListButton @click="handleImport" color="blue">
          <f7Icon f7="arrow_down_doc"></f7Icon>
          {{ $t('data.manage.import') }}
        </f7ListButton>
        <f7ListItem style="color: #666; font-size: small">
          {{ $t('data.manage.importTip') }}
        </f7ListItem>
      </f7List>
      <f7List strong inset>
        <f7ListButton @click="handleExport" color="blue">
          <f7Icon f7="arrow_up_doc"></f7Icon>
          {{ $t('data.manage.export') }}
        </f7ListButton>
        <f7ListItem style="color: #666; font-size: small">
          {{ $t('data.manage.exportTip') }}
        </f7ListItem>
      </f7List>
    </f7Block>
  </f7Page>
</template>

<script lang="ts" setup>
import {
  f7,
  f7Block,
  f7Icon,
  f7Link,
  f7List,
  f7ListButton,
  f7ListGroup,
  f7ListItem,
  f7Navbar,
  f7NavLeft,
  f7Page,
} from 'framework7-vue';
import { PwdVaultLocal } from '../../js/store';
import { nextTick } from 'vue';
import { useApi } from '../../js/api';
import { useI18n } from 'vue-i18n';
import { EncryptedData, useCrypto } from '../../js/utils/crypto';
import { useSession } from '../../js/utils/session';
import { SESSION_KEY } from '../../js/constants';

const { t } = useI18n();

const doSave = async (
  jsonData: Record<string, { encryptedData: EncryptedData; originKey?: string }>,
) => {
  f7.preloader.show();
  const userInfo = useSession().get(SESSION_KEY)!;

  for (const key in jsonData) {
    const crypto = await useCrypto(userInfo.encryptedKey);
    if (!Object.hasOwn(jsonData, key)) continue;
    const { encryptedData: pwd, originKey } = jsonData[key];
    if (!pwd.iv || !pwd.salt || !pwd.data) continue;

    const { success: raw } = await crypto.decrypt(pwd);
    console.log(pwd, raw);

    await useApi().dataCreate(JSON.stringify(pwd), raw ? undefined : originKey ?? key, true);
  }

  f7.preloader.hide();
  f7.toast.show({
    text: t('data.manage.importSuccess'),
    closeTimeout: 2000,
    position: 'center',
  });
};

const handleImport = () => {
  f7.dialog
    .create({
      title: t('data.manage.chooseImportSource'),
      buttons: [
        {
          text: t('app.cancel'),
          close: true,
        },
        {
          text: t('data.manage.importFromClipboard'),
          color: 'blue',
          close: true,
          onClick: () => {
            navigator.clipboard.readText().then(async (text) => {
              try {
                const jsonData = JSON.parse(text);
                if (typeof jsonData == 'object') await doSave(jsonData);
              } catch (error) {
                console.error(error);
                f7.preloader.hide();
                f7.toast.show({
                  text: t('data.corrupted'),
                  closeTimeout: 2000,
                  position: 'center',
                });
              }
            });
          },
        },
        {
          text: t('data.manage.importFromFile'),
          onClick: () => importFromFile(),
          close: true,
        },
      ],
    })
    .open();
};

const importFromFile = () => {
  // 创建一个隐藏的文件输入框
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const jsonData = JSON.parse(content);
        if (typeof jsonData == 'object') await doSave(jsonData);
      } catch (error) {
        console.error(error);
        f7.preloader.hide();
        f7.toast.show({
          text: t('data.corrupted'),
          closeTimeout: 2000,
          position: 'center',
        });
      }
    };
    reader.readAsText(file);
  };
  input.click();
};

const handleExport = () => {
  // 获取要导出的数据
  const vault = PwdVaultLocal.getters.getVault.value;

  // 将Map转换为普通对象以便序列化
  const exportData: Record<string, any> = {};
  for (let [key, value] of vault.entries()) {
    exportData[key] = {
      encryptedData: value.value.encryptedData,
      originKey: value.value.originKey,
    };
  }

  // 转换为JSON字符串
  const jsonString = JSON.stringify(exportData, null, 0);

  // 创建Blob对象
  const blob = new Blob([jsonString], { type: 'application/json' });

  // 创建下载链接
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pwd_vault_export_${new Date()
    .toISOString()
    .slice(0, 19)
    .replace(/:/g, '-')}.json`;

  // 触发下载
  document.body.appendChild(link);
  nextTick(() => {
    link.click();

    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    console.log('Export completed');
  });

  f7.dialog
    .create({
      title: t('app.success'),
      text: t('data.manage.exportSuccess'),
      buttons: [
        {
          text: t('app.close'),
          close: true,
        },
        {
          text: t('data.manage.exportToClipboard'),
          onClick: () => {
            navigator.clipboard.writeText(jsonString);
            f7.toast.show({
              text: t('app.success'),
              closeTimeout: 2000,
              position: 'center',
            });
          },
          close: true,
        },
      ],
    })
    .open();
};
</script>
