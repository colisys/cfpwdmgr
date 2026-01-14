import handler from './handler';
import middleware from './middleware';
import { ResponseInternal, WorkerContext, WorkerPlugin } from './types';
import { jsonResponse, response as rawResponse } from './util';

const _ctx: WorkerContext = {
  routers: {},
  middlewares: [],
  session: {},

  use: (plugin: WorkerPlugin) => {
    plugin.install(
      {
        addHandler(path, handler, method) {
          let _method: any = method ?? '*';
          if (method instanceof Array) _method = method.join('/');
          _ctx.routers[`${path}||${_method}`] = handler;
        },

        addMiddleware(handler) {
          _ctx.middlewares.push(handler);
        },
      },
      _ctx,
    );
  },
};

const CROS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const response: ResponseInternal = {
      headers: {},
      body: null,
      status: 200,
    };

    let result: any = () => {};
    for (const middleware of _ctx.middlewares) {
      result = await middleware(request, response, env, _ctx, () => result);

      try {
        if (result instanceof Promise) result = await result;
        if (result instanceof Response) {
          for (const key in response.headers) {
            if (!Object.hasOwn(response.headers, key)) continue;
            const header = response.headers[key];
            result.headers.set(key, header);
          }
          return result;
        }
        if (typeof result === 'object') return jsonResponse(result, 200, CROS_HEADERS);
      } catch (error) {
        error && console.error(error);
        return rawResponse('Internal Server Error', 500, CROS_HEADERS);
      }
    }

    return rawResponse(null, 204, CROS_HEADERS);
  },
} satisfies ExportedHandler<Env>;

_ctx.use(handler);
_ctx.use(middleware);
