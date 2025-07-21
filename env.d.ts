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
