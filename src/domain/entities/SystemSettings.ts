import { Actions } from './default/actions'

export type Frequency = 'monthly' | 'yearly'
export type DividendFrequency = 'monthly' | 'annually' | 'quarterly'
export type DeductionFrequency = 'equal' | 'percentage' | 'reversePercentage'
// | 'biweekly'
// | 'quarterly'
interface PayrollAddons {
    title: string
    data: number
    value: string
    key: string
    isEditing: boolean
    isChecked: boolean
}
export interface SystemSettings {
    shareStartDate: string
    shareDurationInDays: number
    loanInterestRate: number
    minimumLoanAmount: number
    maximumLoanAmount: number
    minimumBalance: number
    maximumBalance: number
    hr?: {
        firstShiftIn?: string
        firstShiftOut?: string
        officeShiftOut?: string
        officeShiftIn?: string
    }
    payroll: {
        earnings: PayrollAddons[]
        deductions: PayrollAddons[]
    }
    paymentFrequency: Frequency
    shareDividendFrequency: DividendFrequency
    deductionFrequency: DividendFrequency
    deductionFormula: DeductionFrequency
    shareDepositStartDate: number // get date and time only, year is excluded
    shareDepositDeadlineInHours: number
    shareMinDeposit: number
    shareMaxDeposit: number
    sharePenalty: number
    overallShares: number
    currency: string
    showNewExpense: boolean
    expenseState: any
    loanCategories: string[]
    expenseCategories: string[]
    collectionCategories: string[]
    capExCategories: string[]
    routeNames: string[]
    currentYear: string
    expenses: Expense[]
    notice: {
        type: string
        description: string
        message: string
        show: boolean
    }
    uniformLoanInterest: boolean
    withInitialLoanPayment: boolean
    compoundInterest: 'fix' | 'continuous'
    loanPenalty: boolean
    // weightedMemberShares: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // memberShares: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // overallLoan: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // overallIncome: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // overallPrincipal: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // remainingBalance: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // overallUnpaidInterest: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    // overallExpenses: {
    //     [key: string]: {
    //         [key: string]: number
    //         Annual: number
    //     }
    // }
    financialPerformance: {
        remainingBalance: number
        overallLoan: number
        overallUnpaidInterest: number
        totalPaymentsReceived: number
        overallIncome: number
        overallPrincipal: number
        totalExpense: number
        memberShares: number
        memberPreferredShares: number
        totalCollection: number
    }
    bankingPerformance: {
        totalAccounts: number
        totalDeposits: number
        totalWithdrawals: number
        totalInterestEarned: number
        averageBalance: number
        highestBalance: number
        lowestBalance: number
    }
    transportPerformance: {
        totalAssistantSalary: number
        totalCardRevenue: number
        totalCashCollected: number
        totalDriverSalary: number
        totalExpense: number
        totalQuotaIncentives: number
        totalRevenue: number
    }
    // loanPenaltyUniformity: boolean
}

export interface Expense extends Actions {
    amount: number
    title: string
    purpose: string
    releaseDate: number
    requestDate: number
    category: string
    id?: string
    partnerCode: string
    status: 'draft' | 'approved'
    approvedDate: number
    referenceNumber: string
    type: 'payable' | 'receivable'
    chequeNumber: string
    isCapEx?: boolean
    quantity?: number
    productHistory?: {
        date: number
        numberOfProductsReduced: number
        notes: string
    }[]
    remainingQuantity?: number
}

export interface Collection extends Actions {
    amount: number
    purpose: string
    releaseDate: number
    requestDate: number
    category: string
    id?: string
    partnerCode: string
    status: 'draft' | 'approved'
    approvedDate: number
    referenceNumber: string
    type: 'receivable'
    title: string
    chequeNumber: string
}
