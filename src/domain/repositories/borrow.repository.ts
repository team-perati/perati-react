import { Borrow } from '../entities/Borrow'

export interface BorrowRepository {
    borrow: (payload: Borrow) => Promise<Borrow>
    deleteBorrower: (payload: Borrow) => Promise<string>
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
}
