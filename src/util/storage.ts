export const useStorage = (storage: KVNamespace) => {
  return {
    has: async (key: string) => (await storage.get(key)) !== null,
    list: async (prefix: string) => {
      const list = await storage.list({ prefix });
      return list.keys.map((key) => key.name);
    },
    get: async (key: string) => {
      const raw = await storage.get(key);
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
        case 'u':
          return null;
        default:
        case 's':
          return raw.substring(1);
      }
    },
    async getOrInsert(key: string, value: any) {
      return await (this.get(key) || this.set(key, value));
    },
    async set(key: string, value: any, expired: number | undefined = undefined) {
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
        case 'undefined':
          value = 'u';
        default:
          console.error(value);
          throw new Error('Invalid value type');
      }
      await storage.put(key, value, { expiration: expired });
      return this;
    },
    remove: async (key: string) => {
      await storage.delete(key);
      return this;
    },
  };
};
