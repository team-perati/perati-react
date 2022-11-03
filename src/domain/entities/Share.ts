import { Actions } from './default/actions'

export interface Share extends Actions {
    memberId: string
    amount: number
    id: string
}
