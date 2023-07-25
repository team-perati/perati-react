import { Frequency } from './SystemSettings'
import { Actions } from './default/actions'
import { AmortizationSchedule } from '../../app/pages/Member/loans/ApplyLoan'
import { Team } from './Team'

export const loanPayBackValues = [
    // {
    //     value: 'weekly',
    //     label: 'Weekly',
    // },
    {
        value: 'monthly',
        label: 'Monthly',
    },
    {
        value: 'quarterly',
        label: 'Quarterly',
    },
    {
        value: 'semiannually',
        label: 'Semi-anually',
    },
    {
        value: 'yearly',
        label: 'Yearly',
    },
]
export const compoundInterestTypeValues = [
    {
        value: 'fix',
        label: 'Fix',
    },
    {
        value: 'continuous',
        label: 'Continuous/Diminishing Balance',
    },
]

export interface Loan extends Actions {
    amortization: AmortizationSchedule
    memberId: string
    id?: string
    payments: string[]
    amount: number
    interest: number
    termYears: number
    termMonths: number
    payback: Frequency
    monthlyPayment: number
    compound: 'fix' | 'continuous'
    title: string
    name?: string
    totalInterestPaid: number
    totalPrincipalPaid: number
    remainingBalance: number
    due: number
    numberOfPaymentsMade: number
    pendingInterest: number
    loanPenalty: boolean
    partnerCode: string
    isRemoved: boolean
    dueHistory?: {
        [key: string]: {
            penalty: boolean
            interestPaid?: number
        }
    }
    approvalDate: number
    disbursementDate: number
    files?: any[]
    withInitialLoanPayment: boolean
    type:
        | 'personal'
        | 'business'
        | 'agricultural'
        | 'housing'
        | 'emergency'
        | 'microfinance'
    loanInterestType?: Team['loanInterestType']
    lastPaymentDate: number
    unpaidInterest: number
}
export type UpdateLoanType = Omit<Loan, 'memberId' | 'id'>

export interface LoanProps {
    amount: number
    interest: number
    termYears: number
    termMonths: number
    payback: Frequency
    compound: string
    creation: number
    amortization: Loan['amortization']
}

export interface LoanTerms {
    termYears: number
    termMonths: number
    payback: Frequency
    compound: string
}

export interface LoanPayment extends Actions {
    loanId: string
    memberId: string
    beginningBalance: number
    interest: number
    principal: number
    endingBalance: number
    amountPaid: number
    id?: string
    paidPendingInterest: number
    due: number
    pendingInterest: number
    currentInterest: number
    loanPenalty: boolean
    partnerCode: string
    paymentDate: number
    previousPaymentDate: number
}

export const paymentMapping = {
    weekly: 4 * 12,
    monthly: 12,
}

export type CalculateLoan = {
    creation: number
    amount: number
    remainingBalance: number
    partnerCode: string
    payments: Loan['payments']
    memberId: string
} & {
    id: string
}

export type LoanPaymentProps = Pick<
    Loan,
    'creation' | 'memberId' | 'partnerCode'
>
