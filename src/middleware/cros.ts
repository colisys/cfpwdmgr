import { WorkerMiddleware } from '../types';
import { response as rawResponse } from '../util';

export const CROSMiddleware: WorkerMiddleware = (request, response, env, ctx, next) => {
  if (request.method === 'OPTIONS') {
    return rawResponse(null, 204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
  }

  return next(request, response);
};
