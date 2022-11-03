import { Email } from '../entities/default/api'

export interface APIRepository {
    sendMail(payload: Email): Promise<boolean>
}
