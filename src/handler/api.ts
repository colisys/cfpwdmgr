import { WorkerHandler } from '../types';
import { errorResponse, getEnv, getKv, getUserInfo, jsonResponse } from '../util';
import { EncryptedData, useCrypto } from '../util/crypto';
import { useStorage } from '../util/storage';

const getEncryptedKey = async (masterKey: string, salt: string) => {
  const hasher = await useCrypto(masterKey);
  const {
    success: keySuccess,
    data: encryptedKey,
    error: keyError,
  } = await hasher.hash(`${masterKey}:${salt}`);
  return encryptedKey;
};

export const apiRegister: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  let { masterKey } = ((await request.json()) satisfies {
    masterKey: string;
  }) ?? { masterKey: '' };
  if (!masterKey) return errorResponse('Missing masterKey', 401);
  masterKey = atob(masterKey);

  const encryptedKey = await getEncryptedKey(masterKey, getEnv(env, 'SALT')!);
  if (!encryptedKey) return errorResponse('Invalid masterKey', 401);

  const storage = useStorage(getKv(env, 'MASTERKEYS')!);
  const uuid = crypto.randomUUID().substring(0, 8);
  await storage.set(`${encryptedKey}:${uuid}`, { encryptedKey });
  return jsonResponse({ encryptedKey, uuid });
};

export const apiResetPassword: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  let { newMasterKey } = ((await request.json()) satisfies {
    masterKey: string;
    newMasterKey: string;
  }) ?? {
    masterKey: '',
    newMasterKey: '',
  };

  const { uuid, encryptedKey } = await getUserInfo(request, env);
  const storage = useStorage(getKv(env, 'MASTERKEYS')!);
  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);
  newMasterKey = atob(newMasterKey);

  const newEncryptedKey = await getEncryptedKey(newMasterKey, getEnv(env, 'SALT')!);
  if (!newEncryptedKey) return errorResponse('Invalid masterKey', 401);

  await storage.set(`${newEncryptedKey}:${uuid}`, { encryptedKey: newEncryptedKey });
  await storage.remove(`${encryptedKey}:${uuid}`);

  return jsonResponse('Ok');
};

export const apiDeregister: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  let { masterKey, uuid } = ((await request.json()) satisfies {
    masterKey: string;
    uuid: string;
  }) ?? {
    masterKey: null,
    uuid: null,
  };

  if (!masterKey) return errorResponse('Missing masterKey', 401);
  masterKey = atob(masterKey);

  const encryptedKey = await getEncryptedKey(masterKey, getEnv(env, 'SALT')!);
  if (!encryptedKey) return errorResponse('Invalid masterKey', 401);

  const pwdKv = useStorage(getKv(env, 'MASTERKEYS')!);
  const tokenKv = useStorage(getKv(env, 'TOKENS')!);
  const vaultKv = useStorage(getKv(env, 'PWDVAULT')!);

  if (!(await pwdKv.has(`${encryptedKey}:${uuid}`))) {
    return errorResponse('Invalid masterKey', 401);
  }

  await Promise.all((await vaultKv.list(`${uuid}/`)).map(async (pwd) => vaultKv.remove(pwd)));
  await Promise.all((await tokenKv.list(`${uuid}:`)).map(async (token) => tokenKv.remove(token)));
  await Promise.all((await pwdKv.list(`${encryptedKey}:`)).map(async (pwd) => pwdKv.remove(pwd)));

  return jsonResponse('Ok');
};

export const apiSalt: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  let { masterKey } = ((await request.json()) as any) ?? { masterKey: null };
  if (!masterKey) return errorResponse('Missing masterKey', 401);

  masterKey = atob(masterKey);
  const salt = await getEncryptedKey(masterKey, getEnv(env, 'SALT')!);
  return jsonResponse({ salt });
};

export const apiLogin: WorkerHandler = async (request, env, ctx) => {
  if (request.headers.get('Content-Type') !== 'application/json') {
    return errorResponse('Invalid Content-Type', 400);
  }

  let { masterKey, uuid } = ((await request.json()) as any) ?? {
    masterKey: null,
    uuid: null,
  };

  if (!masterKey) return errorResponse('Missing masterKey', 401);
  masterKey = atob(masterKey);

  const mkeyKv = useStorage(getKv(env, 'MASTERKEYS')!);
  const tokenKv = useStorage(getKv(env, 'TOKENS')!);
  const hasher = await useCrypto(masterKey);

  const timestamp = Date.now();
  const expired = timestamp + 1000 * 60 * 60 * 24 * 7; // 7 days

  const encryptedKey = await getEncryptedKey(masterKey, getEnv(env, 'SALT')!);
  const list = await mkeyKv.list(`${encryptedKey!}`);

  if (!list.length) return errorResponse('Invalid masterKey', 401);
  console.log(list);

  if (list.length > 1) {
    if (!list.includes(`${encryptedKey}:${uuid}`)) {
      return errorResponse('Require uid', 401);
    }
  } else {
    uuid = list[0].split(':')[1];
  }

  const {
    success: tokenSuccess,
    data: token,
    error: tokenError,
  } = await hasher.encrypt(`${encryptedKey}:${uuid}:${timestamp}:${expired}`);
  if (!tokenSuccess) return errorResponse(tokenError ?? 'Invalid masterKey or uid', 401);
  await tokenKv.set(
    `${uuid}:${token?.data!}`,
    { expired, uuid, encryptedKey, timestamp },
    expired / 1000,
  );
  return jsonResponse({ ...token, encryptedKey, uuid });
};

export const apiLogout: WorkerHandler = async (request, env, ctx) => {
  const tokenKv = useStorage(getKv(env, 'TOKENS')!);
  const token = request.headers.get('Authorization');

  if (!token) return errorResponse('Missing token', 401);

  await tokenKv.remove(token);
  return jsonResponse('Logout success');
};
