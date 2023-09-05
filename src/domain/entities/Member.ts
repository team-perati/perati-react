import { Actions } from './default/actions'

export interface Member extends Actions {
    id: string
    firstName: string
    lastName: string
    // middleName: string
    creation: number
    tags: string[]
    name: string
    modified: number
    totalShare: number
    totalLoan: number
    totalIncomeContribution: number
    totalRemainingBalance: number
    accountNumber: string
    phoneNumber?: string
    email?: string
    overallUnpaidInterest: number
    overallLoan: number
    currentSavingsBalance: number
    overallWithdrawals: number
    overallDeposits: number
    dateOfBirth: number
    gender: 'male' | 'female'
    phone: string
    presentAddress: string
    partnerCode: string
    displayName: string
    // weightedMemberShare: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // memberShare: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // memberLoan: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // memberLoanRemainingBalance: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // incomeContribution: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    memberShares: number
    memberPreferredShares: number
    monthlyShareCapitalDeductions: number
    sickLeaveBalance: number
    vacationLeaveBalance: number
    paternityLeaveBalance: number
    maternityLeaveBalance: number
    role: 'regular_member'
}
