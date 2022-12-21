import { Actions } from './default/actions'

export interface Borrow extends Actions {
    id?: string
    title: string
    amount: number
    borrowingDate: number
    note: string
    remainingBalance: number
    partnerCode: string
    payments: BorrowerPayment[]
    totalInterestPaid: number
    totalPrincipalPaid: number
}

export interface BorrowerPayment {
    beginningBalance: number
    interest: number
    principal: number
    endingBalance: number
    amountPaid: number
    modified: number
    modifiedBy: string
    isRemoved: boolean
    id: string
    creation: number
    partnerCode: string
}
