import { createAsyncThunk } from '@reduxjs/toolkit'
import { BorrowFirebaseImplementation } from '../../../data/repositories/borrow/borrow.firebase'
import { Borrow } from '../../../domain/entities/Borrow'
import { BorrowService } from '../../../domain/usecases/borrow.usecase'

export const borrow = createAsyncThunk(
    'borrow/borrow',
    async (payload: Borrow) => {
        const repo = new BorrowFirebaseImplementation()
        const service = new BorrowService(repo)
        return await service.borrow(payload)
    }
)

export const getBorrowers = createAsyncThunk(
    'borrow/getBorrowers',
    async (
        payload:
            | {
                  partnerCode: string
              }
            | string
    ) => {
        const repo = new BorrowFirebaseImplementation()
        const service = new BorrowService(repo)
        return await service.getBorrowers(payload)
    }
)

export const updateBorrower = createAsyncThunk(
    'borrow/updateBorrower',
    async (payload: { id: string; borrower: Partial<Borrow> }) => {
        const repo = new BorrowFirebaseImplementation()
        const service = new BorrowService(repo)
        return await service.updateBorrower(payload.id, payload.borrower)
    }
)

export const deleteBorrower = createAsyncThunk(
    'borrow/deleteBorrower',
    async (payload: Borrow) => {
        const repo = new BorrowFirebaseImplementation()
        const service = new BorrowService(repo)
        return await service.deleteBorrower(payload)
    }
)
