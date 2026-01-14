export const useRequest = (baseUrl: string | undefined = undefined, options: RequestInit = {}) => {
  let _url = baseUrl ?? '';
  let _query: string[] = [];
  let _options = options;

  return {
    get() {
      _options.method = 'GET';
      return this;
    },
    post() {
      _options.method = 'POST';
      return this;
    },
    put() {
      _options.method = 'PUT';
      return this;
    },
    delete() {
      _options.method = 'DELETE';
      return this;
    },
    patch() {
      _options.method = 'PATCH';
      return this;
    },
    preflight: () => {
      _options.method = 'OPTIONS';
      return fetch(_url, _options);
    },
    addHeader(key: string, value: string) {
      _options.headers = {
        ..._options.headers,
        [key]: value,
      };
      return this;
    },
    addHeaders(headers: HeadersInit) {
      _options.headers = {
        ..._options.headers,
        ...headers,
      };
      return this;
    },
    setHeaders(headers: HeadersInit) {
      _options.headers = headers;
      return this;
    },
    uri(uri: string) {
      _url = `${_url}/${uri}`.replaceAll('//', '/').replace(':/', '://');
      return this;
    },
    query(query: { [key: string]: any }) {
      for (const key in query) {
        if (!Object.hasOwn(query, key)) continue;
        const element = query[key];
        _query.push(encodeURI(key) + '=' + encodeURI(element));
      }
      return this;
    },
    data(data: any) {
      _options.headers = {
        ..._options.headers,
        'Content-Type': 'application/json',
      };
      _options.body = JSON.stringify(data);
      return this;
    },
    setOptions(options: RequestInit) {
      _options = options;
      return this;
    },
    send: async () => {
      const promise = fetch(`${_url}?${_query.join('&')}`, _options);
      _url = baseUrl ?? '';
      _options = options;
      return promise;
    },
    json: async () => {
      const response = await fetch(_url, _options);
      _url = baseUrl ?? '';
      _options = options;
      return await response.json();
    },
  };
};
