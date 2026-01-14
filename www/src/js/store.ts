import { createStore, EncryptedPwd } from './types';

export const PwdVaultLocal = createStore<
  {
    pwdVault: Map<string, EncryptedPwd>;
  },
  {
    getVault: Map<string, EncryptedPwd>;
  },
  {
    clear: Function;
    set: (item: EncryptedPwd) => void;
  }
>({
  state: {
    pwdVault: new Map<string, EncryptedPwd>(),
  },
  getters: {
    getVault({ state }) {
      return state.pwdVault;
    },
  },
  actions: {
    clear({ state, dispatch }, ...args) {
      state.pwdVault.clear();
    },
    set({ state, dispatch }, item: EncryptedPwd) {
      state.pwdVault.set(item.key, item);
    },
  },
});

export default createStore<
  {
    data: Record<string, any>;
  },
  {
    data: Record<string, any>;
  },
  {
    set: (item: Record<string, any>) => void;
  }
>({
  state: {
    data: {},
  },
  getters: {
    data({ state }) {
      return state.data;
    },
  },
  actions: {
    set: ({ state }, item: Record<string, any>) => {
      state.data = { ...state.data, ...item };
    },
  },
});
