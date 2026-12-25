import { http } from '@/api/http'
import { API_URL } from '@/constants/api'
import type { ApiListRequestParams, ApiObjectRequest, ApiRequest, ApiResponse } from '@/model/api'

export async function apiListCall<T>(
	body: ApiRequest<ApiListRequestParams> 
): Promise<ApiResponse<T[]>> {
 
	const response = await http.post<ApiResponse<T[]>>(API_URL, body)

	return response.data
}

export async function apiObjectCall<T>(
	body: ApiRequest<ApiObjectRequest<object>>,
): Promise<ApiResponse<T>> {

	const response = await http.post<ApiResponse<T>>(API_URL, body)

	return response.data
}
