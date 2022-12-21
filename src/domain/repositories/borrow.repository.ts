import { Borrow, BorrowerPayment } from '../entities/Borrow'

export interface BorrowRepository {
    borrow: (payload: Borrow) => Promise<Borrow>
    deleteBorrower: (payload: Borrow) => Promise<string>
    deleteBorrowerPayment: (payload: {
        borrowerId: string
        payment: BorrowerPayment
    }) => Promise<string>
    getBorrowers: (
        payload:
            | {
                  partnerCode: string
              }
            | string
    ) => Promise<Borrow[]>
    updateBorrower: (
        id: string,
        payload: Partial<Borrow>
    ) => Promise<
        Borrow & {
            id: string
        }
    >
    payBorrower: (payload: BorrowerPayment) => Promise<boolean>
    getPayments: (id: string) => Promise<BorrowerPayment[]>
}
