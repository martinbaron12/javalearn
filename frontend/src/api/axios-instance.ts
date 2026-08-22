import axios, { type AxiosRequestConfig } from "axios";

export const AXIOS_INSTANCE = axios.create({
  baseURL: "",
});

AXIOS_INSTANCE.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Použijeme Record alebo unknown namiesto 'any' pre splnenie ESLint pravidiel
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  body?: unknown;
}

export const customInstance = <T>(
  config: CustomAxiosRequestConfig | string,
  options?: CustomAxiosRequestConfig,
): Promise<T> => {
  const requestConfig: CustomAxiosRequestConfig =
    typeof config === "string"
      ? { url: config, ...options }
      : { ...config, ...options };

  // Premapovanie 'body' na 'data' pre Axios
  if (Object.prototype.hasOwnProperty.call(requestConfig, "body")) {
    requestConfig.data = requestConfig.body;
    delete requestConfig.body;
  }

  const source = axios.CancelToken.source();
  const promise = AXIOS_INSTANCE({
    ...requestConfig,
    cancelToken: source.token,
  }).then(({ data }) => data as T);

  // @ts-expect-error - Axios CancelToken promise extension
  promise.cancel = () => {
    source.cancel("Query was cancelled");
  };

  return promise as Promise<T> & { cancel: () => void };
};

export default customInstance;
