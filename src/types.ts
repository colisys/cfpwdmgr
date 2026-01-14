type WorkerHandler = (
  request: Request,
  env: Env,
  ctx: WorkerContext,
) =>
  | Promise<ResponseInternal>
  | ResponseInternal
  | Promise<Response>
  | string
  | Record<string, any>
  | Response;
type RestfulMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'DELETE'
  | 'OPTIONS'
  | 'HEAD'
  | 'PATCH'
  | 'CONNECT'
  | 'TRACE';
type WorkerPlugin = {
  [key: string]: any;
  install: (mut: WorkerManipulator, ctx: WorkerContext) => void;
};
type MiddlewareReturns =
  | Promise<Response>
  | string
  | Record<string, any>
  | Response
  | false
  | (() => NestedMiddleware);
type NestedMiddleware = (
  request: Request,
  response: ResponseInternal,
  env: Env,
  ctx: WorkerContext,
) => MiddlewareReturns;
type WorkerMiddleware = (
  request: Request,
  response: ResponseInternal,
  env: Env,
  ctx: WorkerContext,
  next: (request: Request, response: ResponseInternal) => WorkerMiddleware | MiddlewareReturns,
) => MiddlewareReturns;

interface WorkerContext {
  routers: Record<string, WorkerHandler>;
  middlewares: Array<WorkerMiddleware>;
  session: Record<string, any>;
  use: (plugin: WorkerPlugin) => void;
}

interface ResponseInternal {
  status: number;
  headers: Record<string, string>;
  body: any;
}

interface WorkerManipulator {
  addHandler: (
    path: string,
    handler: WorkerHandler,
    method?: RestfulMethod | RestfulMethod[] | '*',
  ) => void;
  addMiddleware: (middleware: WorkerMiddleware) => void;
}

export type {
  WorkerContext,
  WorkerHandler,
  WorkerPlugin,
  WorkerManipulator,
  WorkerMiddleware,
  ResponseInternal,
};
