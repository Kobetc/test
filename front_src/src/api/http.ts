import axios, {
	type AxiosError,
	type AxiosResponse,
	type InternalAxiosRequestConfig,
} from 'axios'
 
import { useLoadingStore } from '@/store/loading'
import type { ApiResponse } from '@/model/api'
import { notifyResponse } from '@/lib/notify'

function handleSuccess<T>(
	response: AxiosResponse<ApiResponse<T>>,
): AxiosResponse<ApiResponse<T>> | Promise<never> {
	useLoadingStore().stop()

	const status= {
		message: response?.data?.message ?? 'Сервер вернул некорректный ответ',
		code: response?.data?.code ?? 500,
	}

	notifyResponse(status.code, status.message)

	if (status.code !== 200) {
		return Promise.reject(status)
	}

	return response
}

function handleError(error: AxiosError<ApiResponse<null>>): Promise<never> {
	useLoadingStore().stop()

	const status= {
		message: error.response?.data?.message ?? error.message ?? 'Сервер недоступен',
		code: error.response?.data?.code ?? error.response?.status ?? 500,
	}

	notifyResponse(status.code, status.message)

	return Promise.reject(status)
}

export const http = axios.create({
	withCredentials: true,
	headers: {
		'Content-Type': 'application/json',
	},
})

http.interceptors.request.use(
	(config: InternalAxiosRequestConfig) => {
		useLoadingStore().start()
		config.headers.set('Accept', 'application/json')
		return config
	},
	(error: AxiosError<ApiResponse<null>>) => handleError(error),
)
http.interceptors.response.use(
	(response: AxiosResponse<ApiResponse<null>>) => handleSuccess(response),
	(error: AxiosError<ApiResponse<null>>) => handleError(error),
)
