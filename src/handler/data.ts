import { WorkerHandler } from '../types';
import { errorResponse, getKv, getUserInfo, jsonResponse } from '../util';
import { useStorage } from '../util/storage';

export const dataFetchList: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  // const url = new URL(request.url);
  // let page = Math.max(Number(url.searchParams.get('page')) || 1, 1);
  // let size = Math.max(Number(url.searchParams.get('size')) || 1, 1);

  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);
  const { uuid } = await getUserInfo(request, env);
  const list = await vaultKv.list(`${uuid}/`);

  // list = list.slice((page - 1) * size, size * page)

  const result = await Promise.all(
    list.map(async (key) => {
      const item = await vaultKv.get(key);
      return {
        key,
        value: item,
      };
    }),
  );

  return jsonResponse(result.filter((r) => r.value));
};

export const dataFetch: WorkerHandler = async (request, env, ctx) => {
  const url = new URL(request.url);
  const [uid, ruid] = (url.searchParams.get('ruid') ?? '').split('/', 2);

  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);
  const { uuid } = await getUserInfo(request, env);
  if (uid != uuid) return errorResponse('Not resource owner', 401);

  const data = await vaultKv.get(`${uid}/${ruid}`);
  return jsonResponse(data?.encryptedData);
};

export const dataCreate: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  const { encryptedData, originKey } = ((await request.json()) satisfies {
    encryptedData: string;
    originKey?: string;
  }) ?? {
    encryptedData: '',
    originKey: null,
  };

  if (!encryptedData) {
    return errorResponse('Invalid data', 400);
  }

  const { uuid } = await getUserInfo(request, env);
  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);
  const saveData = { encryptedData, originKey, created: Date.now() };
  await vaultKv.set(`${uuid}/${crypto.randomUUID()}`, saveData);
  return jsonResponse(saveData);
};

export const dataUpdate: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  const { ruid, encryptedData } = ((await request.json()) satisfies {
    ruid: string;
    encryptedData: string;
  }) ?? {
    ruid: '',
    encryptedData: '',
  };

  if (!ruid || !encryptedData) return errorResponse('Invalid data', 400);

  let [uid, _] = ruid.split('/', 2);
  const { uuid } = await getUserInfo(request, env);
  if (uid != uuid) return errorResponse('Not resource owner', 401);

  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);
  const saveData = { encryptedData, created: Date.now() };
  await vaultKv.set(ruid, saveData);
  return jsonResponse(saveData);
};

export const dataDelete: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  const { uuids } = ((await request.json()) satisfies { uuids: string[] }) ?? {
    uuids: [],
  };

  if (!uuids.length) return jsonResponse('Ok');

  const { uuid: uid } = await getUserInfo(request, env);
  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);
  await Promise.all(uuids.map(async (uuid) => await vaultKv.remove(`${uid}/${uuid}`)));
  return jsonResponse('Ok');
};
