export const useStorage = (storage: Storage = localStorage) => {
  return {
    has: (key: string) => storage.getItem(key) !== null,
    get: (key: string) => {
      const raw = storage.getItem(key);
      if (raw === null) return null;
      const type = raw.substring(0, 1);
      switch (type) {
        case 'a':
          return JSON.parse(raw.substring(1));
        case 'n':
          return Number(raw.substring(1));
        case 'b':
          return raw.substring(1) === 'true';
        case 'i':
          return BigInt(raw.substring(1));
        case 'y':
          return Symbol.for(raw.substring(1));
        default:
        case 's':
          return raw.substring(1);
      }
    },
    getOrInsert(key: string, value: any) {
      return this.get(key) || this.set(key, value);
    },
    set(key: string, value: any) {
      const type = typeof value;
      switch (type) {
        case 'object':
          value = 'a' + JSON.stringify(value);
          break;
        case 'string':
          value = 's' + value;
          break;
        case 'number':
          value = 'n' + value;
          break;
        case 'boolean':
          value = 'b' + value;
          break;
        case 'bigint':
          value = 'i' + value;
          break;
        case 'symbol':
          value = 'y' + value.toString();
        default:
          throw new Error('Invalid value type');
      }
      storage.setItem(key, value);
      return this;
    },
    remove: (key: string) => {
      storage.removeItem(key);
      return this;
    },
    clear: () => storage.clear(),
  };
};
