import { API_URL, SESSION_KEY } from './constants';
import { useCrypto } from './utils/crypto';
import { useRequest } from './utils/request';
import { useSession } from './utils/session';

const session = useSession();

export const useApi = (baseUrl = API_URL) => {
  const request = useRequest(baseUrl);
  return {
    salt: (masterKey: string) => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/salt')
          .data({ masterKey: btoa(masterKey) })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    register: (masterKey: string) => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader('Content-Type', 'application/json')
          .uri('/api/register')
          .data({ masterKey: btoa(masterKey) })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    login: (masterKey: string, uuid: string) => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader('Content-Type', 'application/json')
          .uri('/api/login')
          .data({ masterKey: btoa(masterKey), uuid })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    logout: () => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/logout')
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    resetPassword: (newMasterKey: string) => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/reset-password')
          .data({ newMasterKey: btoa(newMasterKey) })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    deregister: (uuid: string, masterKey: string) => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader('Content-Type', 'application/json')
          .uri('/api/deregister')
          .data({ uuid, masterKey: btoa(masterKey) })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    dataFetchList: (page: number = 1, size: number = 10) => {
      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .get()
          .query({ page, size })
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/data')
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    dataCreate: async (value: string, originKey?: string, raw: boolean = false) => {
      let _data: any = value;
      if (!raw) {
        const { success, data, error } = await (
          await useCrypto(session.get(SESSION_KEY)?.encryptedKey!)
        ).encrypt(value);
        if (success) _data = data;
      } else {
        _data = JSON.parse(_data);
      }

      return new Promise<Record<string, any>>((r, e: (response: Response) => void) => {
        request
          .post()
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/data')
          .data({ originKey, encryptedData: _data })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    dataFetch: async (ruid: string) => {
      return new Promise<Record<string, any>>((r, e: (res: Response) => void) => {
        request
          .get()
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/data/one')
          .query({ ruid })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    dataUpdate: async (ruid: string, value: string) => {
      const { data } = await (
        await useCrypto(session.get(SESSION_KEY)?.encryptedKey)
      ).encrypt(value);

      return new Promise<Record<string, any>>((r, e: (res: Response) => void) => {
        request
          .put()
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/data')
          .data({ ruid, encryptedData: data })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
    dataDelete: (uuids: string[]) => {
      return new Promise<Record<string, any>>((r, e: (res: Response) => void) => {
        request
          .delete()
          .addHeader('Content-Type', 'application/json')
          .addHeader(
            'Authorization',
            `${session.get(SESSION_KEY)?.uuid}:${session.get(SESSION_KEY)?.data}`,
          )
          .uri('/api/data')
          .data({ uuids })
          .send()
          .then((res) => {
            if (res.ok) r(res.json());
            else e(res);
          });
      });
    },
  };
};
