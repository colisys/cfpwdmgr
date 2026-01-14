import { Component } from 'vue';
import { EncryptedData } from './utils/crypto';
import { createStore as _createStore } from 'framework7/lite';

export type PlainPwd = {
  title: string;
  username: string;
  password: string;
  website: string;
  description: string;
};

export type EncryptedPwd = {
  key: string;
  value: {
    encryptedData: EncryptedData;
    created: string;
    title: string;
    website: string;
    username: string;
    originKey?: string;
  };
  from: 'self' | 'other';
};

export type DecryptedPwd = {
  key: string;
  value: {
    encryptedData: EncryptedData;
    decrypted: PlainPwd;
    created: string;
  };
  from: 'self' | 'other';
};

export type GroupedPwd =
  | {
      title: string;
      website: string;
      username: string;
    }
  | {
      firstLetter: string;
    };

export type RouterOptions = {
  path: string;
  component?: Component;
  asyncComponent?: () => Promise<Component>;
  props?: Record<string, any>;
}[];

type StoreOptions<T, G, A> = {
  state: T;
  getters?: { [K in keyof G]: ({ state }: { state: T }) => G[K] };
  actions?: {
    [K in keyof A]: (
      {
        state,
        dispatch,
      }: {
        state: T;
        dispatch: (name: keyof A, data: any) => any;
      },
      ...args: any[]
    ) => any;
  };
};

interface StoreObject<T, G> {
  state: T;
  getters: { [K in keyof G]: StoreGetterValue<G[K]> };
  dispatch: (name: string, data: any) => Promise<any>;
  __removeCallback: (callback: any) => void;
}

interface StoreGetterValue<T> {
  /**
   * The value of the getter
   */
  value: T;
  /**
   * Callback to be called when the value of the getter changes
   *
   * @param value
   * @returns
   */
  onUpdated: (value: any) => any;
  /**
   * This is used when need change the value of the getter
   *
   * @internal
   * @param value
   * @returns
   */
  __callback: (value: any) => void;
}

interface CreateStore {
  <T, G, A>(storeParameters: StoreOptions<T, G, A>): StoreObject<T, G>;
}

export const createStore: CreateStore = <
  T = Record<string, any>,
  G = Record<string, any>,
  A = Record<string, Function>,
  Ae = Record<
    string,
    (
      {
        state,
        dispatch,
      }: {
        state: T;
        dispatch: (name: keyof A, data: any) => any;
      },
      ...args: any[]
    ) => any
  >,
>(
  options: StoreOptions<T, G, Ae>,
) => _createStore(options as any);
