import type { LocationQuery } from 'vue-router'

export function getRouteQueryParam(query: LocationQuery, key: string): string | null {
	const raw = query[key]

	if (typeof raw === 'string' && raw !== '') {
		return raw
	}

	if (Array.isArray(raw)) {
		const first = raw[0]

		if (typeof first === 'string' && first !== '') {
			return first
		}
	}

	return null
}