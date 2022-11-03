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
