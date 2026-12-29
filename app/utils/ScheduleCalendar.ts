export class ScheduleCalendar {
	public static getLocal(instant: string, timezone: string): { date: string; time: string; minutes: number } {
		const parts: Intl.DateTimeFormatPart[] = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(instant))
		const get = (kind: string): string => parts.find(part => part.type === kind)?.value ?? ''
		return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}`, minutes: Number(get('hour'))*60+Number(get('minute')) }
	}
	public static shiftDate(date: string, days: number): string {
		const value: Date = new Date(`${date}T12:00:00Z`)
		value.setUTCDate(value.getUTCDate()+days)
		return value.toISOString().slice(0,10)
	}
	public static formatDate(date: string, short: boolean = false): string {
		const label: string = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', weekday: short ? 'short' : 'long', day: 'numeric', month: short ? 'short' : 'long' }).format(new Date(`${date}T12:00:00Z`))
		return label.charAt(0).toUpperCase()+label.slice(1)
	}
	public static formatCount(count: number, one: string, few: string, many: string): string {
		const category: Intl.LDMLPluralRule = new Intl.PluralRules('ru').select(count)
		return `${count} ${category === 'one' ? one : category === 'few' ? few : many}`
	}
	public static getInitials(name: string): string { return name.split(/\s+/).slice(0,2).map(part => part[0] ?? '').join('').toUpperCase() }
}
