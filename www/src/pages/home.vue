<script setup lang="ts">
import {
  f7Navbar,
  f7Page,
  f7NavRight,
  f7Link,
  f7Panel,
  f7Block,
  f7NavLeft,
  f7Subnavbar,
  f7List,
  f7ListItem,
  f7Icon,
  f7ListIndex,
  f7ListGroup,
  f7Searchbar,
  f7,
  f7SwipeoutActions,
  f7SwipeoutButton,
  f7Popup,
  f7View,
  f7Input,
  f7TextEditor,
  f7ListInput,
  f7BlockTitle,
  useStore,
  f7Badge,
} from 'framework7-vue';
import { useRouter } from '../js/utils/router';
import { nextTick, Ref, ref } from 'vue';
import { useApi } from '../js/api';
import { useSession } from '../js/utils/session';
import { SESSION_KEY } from '../js/constants';
import { useI18n } from 'vue-i18n';
import { DecryptedPwd, EncryptedPwd } from '../js/types';
import { useCrypto } from '../js/utils/crypto';
import { PwdVaultLocal } from '../js/store';

const { t } = useI18n();
const isOpened = ref(false);
const isSearchbar = ref(false);
const groupedList: any = ref({});
const listLength = ref(0);
const userInfo = useSession().get(SESSION_KEY)!;
const currentPwd: Ref<DecryptedPwd | null> = ref(null);
const visible = ref(false);

const doLoad = async () => {
  f7.preloader.show();
  isSearchbar.value = false;
  try {
    PwdVaultLocal.dispatch('clear', null);
    listLength.value = 0;
    const result = await useApi().dataFetchList();
    groupedList.value = {};
    const { data }: { data: Array<EncryptedPwd> } = result as any satisfies {
      data: Array<EncryptedPwd>;
    };
    listLength.value = data.length;
    let finalList: Record<string, Array<EncryptedPwd>> = {};
    const hasher = await useCrypto(userInfo.encryptedKey);

    const decrypted = await Promise.all(
      data
        .filter((a) => a.value)
        .map(async (a) => {
          PwdVaultLocal.dispatch('set', { ...a });
          const { success, data } = await hasher.decrypt(a.value.encryptedData);

          if (!success)
            a.value.originKey = a.key;

          return {
            key: a.key,
            value: {
              ...a.value,
              decrypted: !a.value.originKey
                ? JSON.parse(data!)
                : {
                    title: `${a.value.originKey.substring(0, 8)}`,
                    username: `${a.value.originKey.substring(9)}`,
                    website: '',
                  },
            },
            from: a.value.originKey ? 'other' : 'self',
          };
        }),
    );

    decrypted
      .sort((a, b) => {
        if (a.value.originKey) return 1;
        if (b.value.originKey) return -1;
        return a.value.decrypted.title.charCodeAt(0) - b.value.decrypted.title.charCodeAt(0);
      })
      .forEach((item) => {
        const { title, username, website } = item.value.decrypted;
        if (!finalList[title.charAt(0)]) finalList[title.charAt(0)] = [];
        finalList[title.charAt(0)].push({
          key: item.key,
          value: {
            encryptedData: item.value.encryptedData,
            created: item.value.created,
            title,
            username,
            website,
          },
          from: item.from as 'self' | 'other',
        });
      });

    groupedList.value = finalList;
  } catch (error) {
    console.error(error);
    f7.toast.show({
      text: t('session.expired'),
      position: 'center',
      closeTimeout: 2000,
    });
    useSession().remove(SESSION_KEY);
    useRouter().redirect('/welcome');
  }

  nextTick(() => {
    isSearchbar.value = true;
    f7.preloader.hide();
  });
};
const handleLoad = (done: Function) => {
  doLoad().finally(() => done());
};

const handleView = async (pwd: EncryptedPwd) => {
  const session = useSession().get(SESSION_KEY)!;
  const { success, data, error } = await (
    await useCrypto(session.encryptedKey)
  ).decrypt(pwd.value.encryptedData);
  if (success) {
    currentPwd.value = {
      key: pwd.key,
      value: {
        encryptedData: pwd.value.encryptedData,
        decrypted: JSON.parse(data!),
        created: pwd.value.created,
      },
      from: pwd.from,
    };
    f7.popup.get('.pwd-detail').open();
  } else {
    f7.dialog.create({
      title: t('app.error'),
      text: t('data.corrupted'),
      buttons: [
        {
          text: t('app.ok'),
          close: true,
        },
      ],
    });
  }
};

const handleMigrate = async (pwd: undefined | null | DecryptedPwd) => {
  if (!pwd) return;
  f7.dialog.password(t('startup.masterKey'), t('data.migrate'), (password) => {
    useApi()
      .salt(password)
      .then(async (data) => {
        console.log(data);
        const { salt } = data.data;
        const { success, data: decryptedData } = await (
          await useCrypto(salt)
        ).decrypt(pwd.value.encryptedData);
        if (success) {
          await useApi().dataCreate(decryptedData!, undefined, false);
          await useApi().dataDelete([pwd.key.substring(9)]);
          await doLoad();
          f7.toast.show({
            text: t('data.migrateSuccess'),
            closeTimeout: 2000,
            position: 'center',
          });
        } else {
          f7.toast.show({
            text: t('data.migrateFailed'),
            closeTimeout: 2000,
            position: 'center',
          });
        }
      });
  });
};

const handleEdit = async (pwd: EncryptedPwd) => {
  useRouter().navigate('/data/edit', { props: { uuid: pwd.key } });
};

const handleDelete = (pwd: EncryptedPwd) => {
  f7.dialog
    .create({
      title: t('app.confirm'),
      text: t('home.deleteConfirm'),
      buttons: [
        {
          text: t('app.yes'),
          color: 'red',
          close: true,
          onClick: async () => {
            const [uid, uuid] = pwd.key.split('/');
            useApi()
              .dataDelete([uuid!])
              .then(() => {
                f7.toast.show({
                  text: t('app.success'),
                  closeTimeout: 2000,
                  position: 'center',
                });
              })
              .catch((err) => {
                f7.toast.show({
                  text: t('app.error'),
                  closeTimeout: 2000,
                  position: 'center',
                });
                console.error(err);
              })
              .finally(() => {
                doLoad();
              });
          },
        },
        {
          text: t('app.no'),
          close: true,
          strong: true,
        },
      ],
    })
    .open();
};

const handleCopy = (str: string) => {
  f7.toast.show({
    text: t('app.success'),
    closeTimeout: 2000,
    position: 'center',
  });
  navigator.clipboard.writeText(str);
};

const handleOpen = (_url: string) => {
  try {
    const url = new URL(_url);
    window.open(url, '_blank');
  } catch {
    f7.toast.show({ text: t('app.error'), closeTimeout: 2000 });
  }
};

const handleLogout = () => {
  f7.dialog
    .create({
      title: t('session.logout'),
      text: t('session.logoutConfirm'),
      backdrop: true,
      closeByBackdropClick: false,
      buttons: [
        {
          text: t('app.yes'),
          close: true,
          color: 'red',
          onClick: () => {
            useApi()
              .logout()
              .finally(() => {
                f7.toast.show({
                  text: t('app.success'),
                  closeTimeout: 2000,
                  position: 'center',
                });
                useSession().remove(SESSION_KEY);
                useRouter().redirect('/welcome', { reloadAll: true });
              });
          },
        },
        {
          text: t('app.no'),
          close: true,
          strong: true,
        },
      ],
    })
    .open();
};
</script>

<template>
  <f7-page
    name="home"
    ptr
    ptr-mousewheel
    @ptr:refresh="handleLoad"
    @page:afterin="doLoad"
    @page:mounted="doLoad"
  >
    <f7-navbar>
      <f7-nav-left>
        <f7-link icon-only icon-f7="menu" @click="() => (isOpened = true)"></f7-link>
      </f7-nav-left>
      <f7-subnavbar :inner="false">
        <f7-searchbar
          init
          class="password-searchbar"
          search-container=".password-list"
          search-in=".item-title"
          :placeholder="$t('home.search')"
        ></f7-searchbar>
        <f7-link
          icon-only
          icon-f7="plus"
          @click="() => useRouter().navigate('/data/add')"
        ></f7-link>
      </f7-subnavbar>
      <f7-nav-right>
        <f7-link href="/user/index" icon-f7="person" icon-only />
      </f7-nav-right>
    </f7-navbar>

    <f7-panel class="menu-panel" v-model:opened="isOpened" side="left" floating cover>
      <f7-navbar :title="$t('app.title')">
        <f7-nav-right>
          <f7-link
            icon-only
            icon-f7="arrow_left_to_line"
            @click="() => (isOpened = false)"
          ></f7-link>
        </f7-nav-right>
      </f7-navbar>

      <f7-block>
        <f7BlockTitle>{{ $t('settings.group.general.text') }}</f7BlockTitle>
        <f7-list strong inset>
          <f7-list-item link="/data/mgr" panel-close=".menu-panel">
            <template #media>
              <f7-icon f7="layers_alt"></f7-icon>
            </template>
            {{ $t('home.dataMgr') }}
          </f7-list-item>
          <f7-list-item link="/settings" panel-close=".menu-panel">
            <template #media>
              <f7-icon f7="gear"></f7-icon>
            </template>
            {{ $t('home.settings') }}
          </f7-list-item>
        </f7-list>
      </f7-block>

      <f7-block>
        <f7-list strong inset>
          <f7-list-item link @click="handleLogout" panel-close=".menu-panel">
            <template #media>
              <f7-icon f7="lock_slash"></f7-icon>
            </template>
            {{ $t('session.logout') }}
          </f7-list-item>
        </f7-list>
      </f7-block>
    </f7-panel>

    <f7-list-index indexes="auto" list-el=".password-list" scroll-list label></f7-list-index>

    <f7-list class="password-list searchbar-found" contacts-list>
      <f7-list-group v-for="(item, index) in groupedList" :key="index">
        <f7-list-item :title="index" group-title />
        <f7-list-item
          swipeout
          v-for="(pwd, i) in item"
          :title="pwd.value.title"
          :header="pwd.value.username"
          :footer="pwd.value.website"
          :checked="pwd.checked"
          :key="pwd.key"
          @change="(val) => (pwd.checked = val)"
          style="user-select: none"
        >
          <f7Badge v-if="pwd.from == 'other'" color="green">{{ $t('data.migratable') }}</f7Badge>
          <f7-swipeout-actions right>
            <template v-if="pwd.from == 'self'">
              <f7-swipeout-button confirm-text="" bg-color="green" close @click="handleView(pwd)">{{
                $t('data.quickView')
              }}</f7-swipeout-button>
              <f7-swipeout-button
                confirm-text="edit"
                bg-color="blue"
                close
                @click="handleEdit(pwd)"
                >{{ $t('data.edit') }}</f7-swipeout-button
              >
            </template>
            <template v-else>
              <f7-swipeout-button bg-color="blue" close @click="handleMigrate(pwd)">
                {{ $t('data.migrate') }}
              </f7-swipeout-button>
            </template>
            <f7-swipeout-button @click="handleDelete(pwd)" bg-color="red">{{
              $t('data.delete')
            }}</f7-swipeout-button>
          </f7-swipeout-actions>
        </f7-list-item>
      </f7-list-group>
    </f7-list>

    <f7-popup push swipe-to-close class="pwd-detail" @popup:closed="() => (currentPwd = null)">
      <f7-view>
        <f7-page>
          <f7-navbar style="user-select: none" :title="currentPwd?.value.decrypted.title ?? ''">
            <f7-nav-right>
              <f7-link icon-only icon-f7="multiply" popup-close=".pwd-detail"></f7-link>
            </f7-nav-right>
          </f7-navbar>

          <template v-if="currentPwd">
            <f7Block>
              <f7Link no-link-class @click="handleCopy(currentPwd.key)"
                >Key: {{ currentPwd.key }}</f7Link
              >
            </f7Block>

            <f7List style="pointer-events: all">
              <f7ListInput
                :value="currentPwd.value.decrypted.title"
                :label="$t('data.form.title')"
                floating-label
                outline
                disabled
              >
                <template #content-end>
                  <f7-block style="margin: 0; pointer-events: all">
                    <div class="grid grid-cols-2 grid-gap">
                      <span></span>
                      <f7-link
                        icon-only
                        icon-f7="doc_on_clipboard"
                        @click="handleCopy(currentPwd.value.decrypted.title)"
                      />
                    </div>
                  </f7-block>
                </template>
              </f7ListInput>
              <f7ListInput
                :value="currentPwd.value.decrypted.username"
                :label="$t('data.form.username')"
                floating-label
                outline
                disabled
              >
                <template #content-end>
                  <f7-block style="margin: 0; pointer-events: all">
                    <div class="grid grid-cols-2 grid-gap">
                      <span></span>
                      <f7-link
                        icon-only
                        icon-f7="doc_on_clipboard"
                        @click="handleCopy(currentPwd.value.decrypted.username)"
                      />
                    </div>
                  </f7-block>
                </template>
              </f7ListInput>
              <f7ListInput
                :value="currentPwd.value.decrypted.password"
                :label="$t('data.form.password')"
                :type="visible ? 'text' : 'password'"
                floating-label
                outline
                disabled
              >
                <template #content-end>
                  <f7-block style="margin: 0; pointer-events: all">
                    <div class="grid grid-cols-2 grid-gap">
                      <f7-link
                        icon-only
                        :icon-f7="visible ? 'eye_fill' : 'eye'"
                        @click="() => (visible = !visible)"
                      ></f7-link>
                      <f7-link
                        icon-only
                        icon-f7="doc_on_clipboard"
                        @click="handleCopy(currentPwd.value.decrypted.password)"
                      />
                    </div>
                  </f7-block>
                </template>
              </f7ListInput>
              <f7-list-input
                :value="currentPwd.value.decrypted.website"
                :label="$t('data.form.website')"
                floating-label
                outline
                disabled
              >
                <template #content-end>
                  <f7-block style="margin: 0; pointer-events: all">
                    <div class="grid grid-cols-2 grid-gap">
                      <f7-link
                        icon-only
                        icon-f7="location"
                        @click="handleOpen(currentPwd.value.decrypted.website)"
                      ></f7-link>
                      <f7-link
                        icon-only
                        icon-f7="doc_on_clipboard"
                        @click="handleCopy(currentPwd.value.decrypted.website)"
                      />
                    </div>
                  </f7-block>
                </template>
              </f7-list-input>
              <f7-list-input
                :value="currentPwd.value.decrypted.description"
                :label="$t('data.form.description')"
                floating-label
                outline
                disabled
                type="textarea"
              >
                <template #content-end>
                  <f7-block style="margin: 0; pointer-events: all">
                    <div class="grid grid-cols-2 grid-gap">
                      <span></span>
                      <f7-link
                        icon-only
                        icon-f7="doc_on_clipboard"
                        @click="handleCopy(currentPwd.value.decrypted.description)"
                      />
                    </div>
                  </f7-block>
                </template>
              </f7-list-input>
            </f7List>
          </template>
        </f7-page>
      </f7-view>
    </f7-popup>

    <!-- Deprecated -->
    <!-- <f7-actions id="user">
      <f7-actions-group>
        <f7-actions-label>{{ $t("session.title") }}</f7-actions-label>
        <f7-actions-button @click="useRouter().navigate('/user/index')">
          {{ $t("user.title") }}
        </f7-actions-button>
        <f7-actions-button color="red" close @click="handleLogout">
          {{ $t("session.logout") }}
        </f7-actions-button>
      </f7-actions-group>
      <f7-actions-group>
        <f7-actions-button strong close>{{
          $t("app.close")
        }}</f7-actions-button>
      </f7-actions-group>
    </f7-actions> -->
  </f7-page>
</template>
