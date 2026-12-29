export interface ClinicSummaryInterface {
	id: string
	name: string
	timezone: string
	role: 'OWNER' | 'ADMIN' | 'DOCTOR'
}
