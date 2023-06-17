import { Actions } from './default/actions'
import { Frequency } from './SystemSettings'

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

export interface Savings extends Actions {
    accountNumber: string;
    accountHolder: string;
    openingDate: string;
    openingBalance: number
    currentBalance: number
    interestRate: number
    interestEarned: number
    deposits: number
    withdrawals: number
    interestPostingFrequency: Frequency
}