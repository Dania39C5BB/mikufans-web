import { ElLoading } from 'element-plus'
import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosRequestHeaders,
  InternalAxiosRequestConfig,
  AxiosResponse
} from 'axios'
import axios from 'axios'
import { localCache } from '@/utils/cache'
import message from '@/utils/message'
import type { RequestConfig } from './types/requestType'

// interface CustomAxiosResponse<T = any, R = any> extends AxiosResponse<T, R> {
//   code: number // 这是一个自定义属性，可以是任何你想要的类型
//   // 注意：不要在这里重新定义 status，因为它已经存在于 AxiosResponse 中
// }
class RequestHttp {
  instance: AxiosInstance
  // 拦截器对象
  // interceptorsObj?: RequestInterceptors
  public constructor(config: AxiosRequestConfig) {
    // 实例化axios
    this.instance = axios.create(config)

    /**
     * @description 请求拦截器
     * 客户端发送请求 -> [请求拦截器] -> 服务器
     * token校验(JWT) : 接受服务器返回的token,存储到vuex/pinia/本地储存当中
     */
    this.instance.interceptors.request.use(
      //版本原因:AxiosRequestConfig 类型不能给config了
      //需要改用 InternalAxiosRequestConfig 类型  但是里面参数会有变化
      //所以暂时不使用 AxiosRequestConfig 类型
      (config: InternalAxiosRequestConfig) => {
        // 如果数据是 FormData 类型，不设置 Content-Type，浏览器会自动处理
        if (!(config.data instanceof FormData)) {
          config.headers['Content-Type'] = 'application/json'
        }
        const token = localCache.getCache('token') || ''
        //设置请求头
        ;(config.headers as AxiosRequestHeaders)['token'] = token
        return config
      },
      (err: any) => {
        console.log('全局请求拦截器失败', err)
        message.error('请求发送失败')
        return Promise.reject('请求发送失败')
      }
    )

    /**
     * @description 响应拦截器
     *  服务器换返回信息 -> [拦截统一处理] -> 客户端JS获取到信息
     */
    this.instance.interceptors.response.use(
      (res) => {
        //获取res的请求配置信息
        const data = res.config && typeof res.config.data === 'string' ? res.config.data : '{}'
        switch (res.data.code) {
          case 902:
          case 903:
          case 904:
          case 600: {
            message.error(res.data.info)
            return Promise.reject(res.data)
          }
        }
        return res.data
      },
      (err) => {
        console.log('全局响应拦截器失败', err)
        message.error('请求发送失败')
        return Promise.reject('全局响应拦截器失败')
      }
    )
  }

  request<T>(config: RequestConfig<T>) {
    return new Promise<T>((resolve, reject) => {
      this.instance
        .request<any, T>(config)
        .then((res) => {
          resolve(res)
        })
        .catch((err: any) => {
          reject(err)
        })
    })
  }

  get<T>(config: RequestConfig<T>) {
    return this.instance.request<T>({ ...config, method: 'GET' })
  }

  post<T>(config: RequestConfig<T>) {
    return this.instance.request<T>({ ...config, method: 'POST' })
  }

  delete<T = any>(config: RequestConfig<T>) {
    return this.instance.request<T>({ ...config, method: 'DELETE' })
  }

  patch<T = any>(config: RequestConfig<T>) {
    return this.instance.request<T>({ ...config, method: 'PATCH' })
  }

  put<T = any>(config: RequestConfig<T>) {
    if (config.data instanceof FormData) {
      config.headers = {
        ...config.headers,
        'Content-Type': 'multipart/form-data'
      }
    }
    return this.instance.request<T>({ ...config, method: 'PUT' })
  }
}

export default RequestHttp
