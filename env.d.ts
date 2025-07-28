/// <reference types="vite/client" />
import axios, { Axios, AxiosResponse, AxiosRequestConfig } from 'axios'
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, any>
  export default component
}

declare module 'axios' {
  //让AxiosResponse 响应的类型添加自定义属性
  interface AxiosResponse<T = any> {
    // 这个地方放属性
    code: number
    info: string
  }
  export function create(config?: AxiosRequestConfig): AxiosInstance
}

declare module 'vue-cookies' {
  const get: (key: string) => any
  const set: (
    key: string,
    value: any,
    expires?: string | number | Date,
    path?: string,
    domain?: string,
    secure?: boolean,
    sameSite?: 'Lax' | 'Strict' | 'None'
  ) => void
  const remove: (key: string) => void
  const isKey: (key: string) => boolean
  const keys: () => string[]
  const install: (app: any) => void
  export { get, set, remove, isKey, keys, install }
}
