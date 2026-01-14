import { useStorage } from './storage';

export function jsonResponse(data: any, status = 200, headers: Record<string, string> = {}) {
  return response(JSON.stringify({ success: true, data }), status, headers);
}

export function errorResponse(message: string, status = 200, headers: Record<string, string> = {}) {
  return response(JSON.stringify({ success: false, error: message }), status, headers);
}

export function response(data: any, status = 200, headers: Record<string, string> = {}) {
  return new Response(data, {
    status,
    headers,
  });
}

export function getKv(env: Cloudflare.Env, key: string): KVNamespace | undefined {
  /** @ts-ignore */
  return env[key] as KVNamespace;
}

export function getEnv(env: Cloudflare.Env, key: string): string | undefined {
  /** @ts-ignore */
  return env[key];
}

export const getUserInfo = async (
  request: Request,
  env: Cloudflare.Env,
): Promise<{
  expired: number;
  uuid: string;
  encryptedKey: string;
  timestamp: number;
}> => {
  const token = request.headers.get('Authorization');
  return await useStorage(getKv(env, 'TOKENS')!).get(token!);
};
