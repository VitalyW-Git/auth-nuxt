import type { SessionResponseInterface } from '~/types/auth/interface/SessionResponseInterface'
import type { MessageResponseInterface } from '~/types/shared/interface/MessageResponseInterface'

export type LoginResponseType = SessionResponseInterface | MessageResponseInterface
