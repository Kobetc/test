import { apiListCall, apiObjectCall } from '@/api/client'
import type { ApiExportRequestParams, ApiListRequestParams, ApiResponse, ExcelFile } from '@/model/api'
import type { BudgetTransfer, BudgetTransferFilters } from '@/model/budget'

export function getTransfersData(
	request: ApiListRequestParams<BudgetTransferFilters>,
): Promise<ApiResponse<BudgetTransfer[]>> {
	return apiListCall<BudgetTransfer>({
		class: 'budgets',
		action: 'getTransfersData',
		data: request,
	})
}

export function getTransferFilters(): Promise<ApiResponse<BudgetTransferFilters>> {
	return apiObjectCall<BudgetTransferFilters>({
		class: 'budgets',
		action: 'getTransferFilters',
	})
}

export function exportTransfersExcel(
	request: ApiExportRequestParams<BudgetTransferFilters>,
): Promise<ApiResponse<ExcelFile>> {
	return apiObjectCall<ExcelFile>({
		class: 'budgets',
		action: 'exportTransfersExcel',
		data: request,
	})
}
