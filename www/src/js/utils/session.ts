import { useStorage } from './storage';

export const useSession = () => {
  return useStorage(sessionStorage);
};
