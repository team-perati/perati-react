import { Loan, LoanPayment, LoanPaymentProps } from '../entities/Loan'

export interface LoanRepository {
    AddLoan(payload: Loan): Loan
    UpdateLoan(payload: any): Loan
    GetMemberLoans(id: string): Loan[]
    GetAllMemberLoan(): Loan[]
    RemoveLoan(id: string): string | undefined
    GetLoan(id: string): Loan
    AddLoanPayment(id: string, payload: LoanPayment): Loan | undefined
    UpdateLoanPayment(
        id: string,
        payload: LoanPayment,
        newPendingInterest: number
    ): Loan | undefined

    RemovePayment(loanId: string, paymentId: string): Loan | undefined
}

export type UpdateLoanProp = Partial<Loan> & {
    id: string
}

export interface LoanFirebaseRepository {
    AddLoan(payload: Loan): Promise<Loan | false>
    UpdateLoan(payload: Loan, prevLoan: Loan): Promise<Loan | false>
    GetMemberLoans(payload: {
        memberId: string
        partnerCode: string
    }): Promise<Loan[]>
    GetAllMemberLoan(partnerCode: string): Promise<Loan[]>
    RemoveLoan(id: string): Promise<string | false>
    GetLoan(id: string): Promise<Loan>
    calculateMemberLoan(payload: Loan, remove?: boolean): Promise<boolean>
    AddLoanPayment(
        loan: LoanPaymentProps & {
            id: string
        },
        payload: LoanPayment
    ): Promise<
        | {
              totalInterestPaid: number
              totalPrincipalPaid: number
              remainingBalance: number
              pendingInterest: number
              id: string
          }
        | false
    >
    UpdateLoanPayment(
        previousPayment: LoanPayment,
        payment: LoanPayment,
        loanProp: LoanPaymentProps & {
            id: string
        },
        newPendingInterest: number
    ): Promise<boolean>

    RemovePayment(
        loan: LoanPaymentProps & {
            id: string
        },
        payment: LoanPayment
        // prevPayment: LoanPayment
    ): Promise<
        | {
              totalInterestPaid: number
              totalPrincipalPaid: number
              remainingBalance: number
              pendingInterest: number
              id: string
          }
        | false
    >
    getLoanPayments(loanId: string): Promise<LoanPayment[]>
    // addIncomeToMember(
    //     loan: Loan,
    //     payload: LoanPayment,
    //     remove?: boolean
    // ): Promise<void>
}
