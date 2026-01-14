import { WorkerMiddleware } from '../types';
import { getKv, response as rawResponse } from '../util';
import { useStorage } from '../util/storage';

const noAuthPaths = ['/', '/api/register', '/api/login', '/api/deregister'];

export const AuthMiddleware: WorkerMiddleware = async (request, response, env, ctx, next) => {
  const url = new URL(request.url);

  if (!noAuthPaths.includes(url.pathname)) {
    const token = request.headers.get('Authorization');
    if (!token) return rawResponse('Missing Authorization', 401);

    const storage = useStorage(getKv(env, 'TOKENS')!);
    const result = await storage.get(token);
    if (!result) return rawResponse('Invalid Authorization', 401);

    const { expired } = result;
    if (expired < Date.now()) {
      await storage.remove(token);
      return rawResponse('Authorization expired', 401);
    }
  }

  return next(request, response);
};
