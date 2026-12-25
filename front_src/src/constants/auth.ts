

export function getWebSoftLogoutHref(): string {
	return `${window.location.protocol}//fake_login:fake_password@${window.location.hostname}/home`
}
