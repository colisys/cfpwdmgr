import { WorkerManipulator, WorkerPlugin } from '../types';
import { apiDeregister, apiLogin, apiLogout, apiRegister, apiResetPassword, apiSalt } from './api';
import { dataCreate, dataUpdate, dataFetchList, dataDelete, dataFetch } from './data';

export default {
  install: (ctx: WorkerManipulator) => {
    ctx.addHandler('/api/register', apiRegister, 'POST');
    ctx.addHandler('/api/login', apiLogin, 'POST');
    ctx.addHandler('/api/logout', apiLogout, 'POST');
    ctx.addHandler('/api/salt', apiSalt, 'POST');
    ctx.addHandler('/api/reset-password', apiResetPassword, 'POST');
    ctx.addHandler('/api/deregister', apiDeregister, 'POST');

    ctx.addHandler('/api/data', dataFetchList, 'GET');
    ctx.addHandler('/api/data', dataCreate, 'POST');
    ctx.addHandler('/api/data', dataUpdate, 'PUT');
    ctx.addHandler('/api/data', dataDelete, 'DELETE');

    ctx.addHandler('/api/data/one', dataFetch, 'GET');
  },
} satisfies WorkerPlugin;
