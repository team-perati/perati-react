import { Actions } from './default/actions'

export interface Share extends Actions {
    memberId: string
    amount: number
    partnerCode: string
    id: string
    memberUid: string
    displayName?: string
}

export interface CalculateShare {
    creation: number
    amount: number
    memberId: string
    partnerCode: string
}
