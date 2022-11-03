import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Loan, LoanPayment } from '../../../domain/entities/Loan'
import { LoanService } from '../../../domain/usecases/loan.usecase'
import { LoanLocalImplementation } from '../../../data/repositories/loan.local'

export interface ViewLoan extends Loan {
    show: boolean
    showLoanStatus: boolean
    name: string
}
interface InitState {
    loans: Array<Loan>
    memberLoans: Array<Loan>
    memberLoanData: ViewLoan
    ready: boolean
    showSelectMember: boolean
}
export const initialLoansState: InitState = {
    loans: [],
    memberLoanData: {
        memberId: '',
        payments: [],
        amount: 0,
        interest: 0,
        termYears: 0,
        termMonths: 0,
        payback: 'monthly',
        creation: 0,
        modified: 0,
        modifiedBy: '',
        show: false,
        monthlyPayment: 0,
        showLoanStatus: false,
        id: '',
        compound: '',
        title: '',
        name: '',
        totalInterestPaid: 0,
        totalPrincipalPaid: 0,
        remainingBalance: 0,
        due: 0,
        pendingInterest: 0,
        loanPenalty: true,
    },
    memberLoans: [],
    ready: false,
    showSelectMember: false,
}

const localImpl = new LoanLocalImplementation()

export const addLoan = createAsyncThunk('loans/addLoan', (payload: any) => {
    const loanService = new LoanService(localImpl)
    return loanService.AddLoan(payload)
})

export const getLoan = (payload: string) => {
    const loanService = new LoanService(localImpl)
    return loanService.GetLoan(payload)
}
//
// export const updateLoan = (loanId: string, payload: any) => {
//     const loanService = new LoanService(localImpl)
//     return loanService.UpdateLoan(loanId, payload)
// }

export const payLoan = createAsyncThunk(
    'loans/payLoan',
    (payload: { loanId: string; payment: LoanPayment }): Loan | undefined => {
        const loanService = new LoanService(localImpl)
        return loanService.AddLoanPayment(payload.loanId, payload.payment)
    }
)

export const updateLoan = createAsyncThunk(
    'loans/updateLoan',
    (payload: Loan): Loan => {
        const loanService = new LoanService(localImpl)
        return loanService.UpdateLoan(payload)
    }
)

export const updateLoanPayment = createAsyncThunk(
    'loans/updateLoanPayment',
    (payload: {
        loanId: string
        payment: LoanPayment
        newPendingInterest: number
    }): Loan | undefined => {
        const loanService = new LoanService(localImpl)
        return loanService.UpdateLoanPayment(
            payload.loanId,
            payload.payment,
            payload.newPendingInterest
        )
    }
)

export const removeLoanPayment = createAsyncThunk(
    'loans/removeLoanPayment',
    (payload: { loanId: string; paymentId: string }): Loan | undefined => {
        const loanService = new LoanService(localImpl)
        return loanService.RemovePayment(payload.loanId, payload.paymentId)
    }
)

export const deleteLoan = createAsyncThunk(
    'loans/deleteLoan',
    (payload: string): string | undefined => {
        const loanService = new LoanService(localImpl)
        return loanService.RemoveLoan(payload)
    }
)

export const getMemberLoans = createAsyncThunk(
    'loans/getMemberLoans',
    (payload: string): Loan[] => {
        const loanService = new LoanService(localImpl)
        return loanService.GetMemberLoans(payload)
    }
)

export const getAllMemberLoans = createAsyncThunk(
    'loans/getAllMemberLoans',
    (): Loan[] => {
        const loanService = new LoanService(localImpl)
        return loanService.GetAllMemberLoan()
    }
)

export const loansSlice = createSlice({
    name: 'loans',
    initialState: initialLoansState,
    reducers: {
        updateLoanState: (
            state: { [key: string]: any },
            action: PayloadAction<{
                name: string
                value: any
            }>
        ) => {
            state[action.payload.name] = action.payload.value
        },
    },

    extraReducers: (builder) => {
        builder.addCase(getMemberLoans.fulfilled, (state, action) => {
            state.memberLoans = action.payload
            state.ready = true
        })
        builder.addCase(getMemberLoans.pending, (state) => {
            state.ready = false
        })
        builder.addCase(getAllMemberLoans.pending, (state) => {
            state.ready = false
        })
        builder.addCase(getAllMemberLoans.fulfilled, (state, action) => {
            state.loans = action.payload
            state.ready = true
        })
        builder.addCase(addLoan.fulfilled, (state, action) => {
            state.loans = [...state.loans, action.payload]
        })
        builder.addCase(deleteLoan.fulfilled, (state, action) => {
            if (action.payload) {
                const idx = state.loans.findIndex(
                    (loan) => loan.id === action.payload
                )
                if (idx >= 0) {
                    state.loans.splice(idx, 1)
                }

                const memberloansIdx = state.memberLoans.findIndex(
                    (loan) => loan.id === action.payload
                )
                if (memberloansIdx >= 0) {
                    state.memberLoans.splice(memberloansIdx, 1)
                }
            }
        })
        builder.addCase(updateLoan.fulfilled, (state, action) => {
            if (action.payload) {
                const idx = state.loans.findIndex(
                    (loan) => loan.id === action.payload.id
                )
                if (idx >= 0) {
                    state.loans[idx] = action.payload
                }

                const memberloansIdx = state.memberLoans.findIndex(
                    (loan) => loan.id === action.payload.id
                )
                if (memberloansIdx >= 0) {
                    state.memberLoans[memberloansIdx] = action.payload
                }
            }
        })
        builder.addCase(updateLoanPayment.fulfilled, (state, action) => {
            if (action.payload) {
                const idx = state.loans.findIndex(
                    (loan) => loan.id === action?.payload?.id
                )
                if (idx >= 0) {
                    state.loans[idx] = action.payload
                }

                const memberloansIdx = state.memberLoans.findIndex(
                    (loan) => loan.id === action.payload?.id
                )
                if (memberloansIdx >= 0) {
                    state.memberLoans[memberloansIdx] = action.payload
                }
            }
        })
        builder.addCase(removeLoanPayment.fulfilled, (state, action) => {
            if (action.payload) {
                const idx = state.loans.findIndex(
                    (loan) => loan.id === action.payload?.id
                )
                if (idx >= 0) {
                    state.loans[idx] = action.payload
                }

                const memberloansIdx = state.memberLoans.findIndex(
                    (loan) => loan.id === action.payload?.id
                )
                if (memberloansIdx >= 0) {
                    state.memberLoans[memberloansIdx] = action.payload
                }
            }
        })
        builder.addCase(payLoan.fulfilled, (state, action) => {
            if (action.payload) {
                const idx = state.loans.findIndex(
                    (loan) => loan.id === action.payload?.id
                )
                if (idx >= 0) {
                    state.loans[idx] = action.payload
                }

                const memberloansIdx = state.memberLoans.findIndex(
                    (loan) => loan.id === action.payload?.id
                )
                if (memberloansIdx >= 0) {
                    state.memberLoans[memberloansIdx] = action.payload
                }
            }
        })
    },
})

export const { updateLoanState } = loansSlice.actions
