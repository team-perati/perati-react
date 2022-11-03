import { Loan, LoanPayment } from '../entities/Loan'
import { LoanRepository } from '../repositories/loan.repository'
// import moment from "moment";

export class LoanService {
    LoanRepo: LoanRepository

    constructor(ir: LoanRepository) {
        this.LoanRepo = ir
    }

    calculateTotalPayment(data: LoanPayment[]): [number, number] {
        let totalInterestPaid = 0
        let totalPrincipalPaid = 0
        data.forEach((loanPayment) => {
            totalInterestPaid += loanPayment.interest
            totalPrincipalPaid += loanPayment.principal
            totalInterestPaid -= loanPayment.paidPendingInterest
        })
        return [totalInterestPaid, totalPrincipalPaid]
    }

    // calculateNextDue(data: LoanPayment[]): number {
    //     const lastPay = data[data.length - 1]
    //     const paymentDate = moment.unix(lastPay.creation)
    //
    //
    //     return 0
    // }

    AddLoan(payload: Loan): Loan {
        return this.LoanRepo.AddLoan(payload)
    }

    GetMemberLoans(payload: string): Loan[] {
        return this.LoanRepo.GetMemberLoans(payload)
        // return loans.map((loan) => {
        //     const [totalInterestPaid, totalPrincipalPaid] =
        //         this.calculateTotalPayment(loan.payments)
        //     return {
        //         ...loan,
        //         totalInterestPaid,
        //         totalPrincipalPaid,
        //         remainingBalance: loan.amount - totalPrincipalPaid,
        //     }
        // })
    }

    RemoveLoan(id: string): string | undefined {
        return this.LoanRepo.RemoveLoan(id)
    }

    GetLoan(id: string): Loan {
        return this.LoanRepo.GetLoan(id)
        // if (!loan) return
        // const [totalInterestPaid, totalPrincipalPaid] =
        //     this.calculateTotalPayment(loan.payments)
        //
        // return {
        //     ...loan,
        //     totalInterestPaid,
        //     totalPrincipalPaid,
        //     remainingBalance: loan.amount - totalPrincipalPaid,
        // }
    }

    UpdateLoan(payload: any): Loan {
        return this.LoanRepo.UpdateLoan(payload)
    }
    GetAllMemberLoan(): Loan[] {
        return this.LoanRepo.GetAllMemberLoan()

        // return loans.map((loan) => {
        //     const [totalInterestPaid, totalPrincipalPaid] =
        //         this.calculateTotalPayment(loan.payments)
        //     return {
        //         ...loan,
        //         totalInterestPaid,
        //         totalPrincipalPaid,
        //         remainingBalance: loan.amount - totalPrincipalPaid,
        //     }
        // })
    }

    AddLoanPayment(id: string, payload: LoanPayment): Loan | undefined {
        return this.LoanRepo.AddLoanPayment(id, payload)
    }

    RemovePayment(loanId: string, paymentId: string): Loan | undefined {
        return this.LoanRepo.RemovePayment(loanId, paymentId)
    }

    UpdateLoanPayment(
        id: string,
        payload: LoanPayment,
        newPendingInterest: number
    ): Loan | undefined {
        return this.LoanRepo.UpdateLoanPayment(id, payload, newPendingInterest)
    }
}
