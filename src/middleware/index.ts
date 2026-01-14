import { WorkerPlugin } from '../types';
import { AuthMiddleware } from './auth';
import { CoreMiddleware } from './core';
import { CROSMiddleware } from './cros';

export default {
  install(mut) {
    mut.addMiddleware((request, response, env, ctx, next) => {
      response.headers = {
        ...response.headers,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      };

      return next(request, response);
    });
    mut.addMiddleware(CROSMiddleware);
    mut.addMiddleware(AuthMiddleware);
    mut.addMiddleware(CoreMiddleware);
  },
} satisfies WorkerPlugin;
