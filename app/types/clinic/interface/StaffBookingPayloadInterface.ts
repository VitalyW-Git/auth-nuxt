// Соответствует modules/appointment/presentation/dto/staff-booking.dto.ts на сервере.
export interface StaffBookingPayloadInterface {
	doctorId: string
	serviceId: string
	patientName: string
	patientPhone: string
	date: string
	time: string
	patientComment?: string
}
