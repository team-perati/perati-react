import { Loan, LoanPayment } from '../entities/Loan'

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
    // AddLoanPayment(
    //     id: string,
    //     partnerCode: string,
    //     payload: LoanPayment
    // ): Promise<LoanPayment | false>
    // UpdateLoanPayment(
    //     id: string,
    //     payload: LoanPayment,
    //     newPendingInterest: number
    // ): Promise<boolean>

    // RemovePayment(loanId: string, paymentId: string): Promise<boolean>
    // addIncomeToMember(
    //     loan: Loan,
    //     payload: LoanPayment,
    //     remove?: boolean
    // ): Promise<void>
}
