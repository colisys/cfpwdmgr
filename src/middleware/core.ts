import { WorkerMiddleware } from '../types';
import { response as rawResponse } from '../util';

const CROS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export const CoreMiddleware: WorkerMiddleware = (request, response, env, _ctx, next) => {
  const url = new URL(request.url);
  const method = request.method;

  const matchedRouter = Object.entries(_ctx.routers).filter(([path, _]) => {
    const [p] = path.split('||', 2);
    return url.pathname == p;
  });

  for (const [path, handler] of matchedRouter) {
    const [p, m] = path.split('||', 2);
    const methods = [];
    if (m.includes('/')) {
      m.split('/').forEach((a) => methods.push(a));
    } else if (m === '*') {
      'PUT|POST|GET|DELETE|PATCH|HEAD|CONNECT|TRACE'.split('|').forEach((a) => methods.push(a));
    } else {
      methods.push(m);
    }

    if (methods.includes(method)) return handler(request, env, _ctx);
  }

  if (matchedRouter.length) return rawResponse('Method Not Allowed', 405, CROS_HEADERS);
  return rawResponse('Not Found', 404, CROS_HEADERS);
};
