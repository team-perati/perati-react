import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Member } from '../../../domain/entities/Member'
import { memberStateInitialValues } from '../../pages/Member/UpdateMember'
import { ShareService } from '../../../domain/usecases/shares.usecase'
import { Share } from '../../../domain/entities/Share'
import { ShareLocalImplementation } from '../../../data/repositories/shares.local'

interface AddDataSharesType extends Member {
    show: boolean
    showUserSharesBreakdown: boolean
    frequency: string
}
interface InitState {
    showAddModal: boolean
    addData: AddDataSharesType
    shares: Share[]
    ready: boolean
}
const initialState: InitState = {
    showAddModal: false,
    addData: {
        ...memberStateInitialValues,
        show: false,
        showUserSharesBreakdown: false,
        frequency: '',
    },
    shares: [],
    ready: false,
}

const localImpl = new ShareLocalImplementation()

export const addShare = createAsyncThunk(
    'shares/addShare',
    (payload: Share) => {
        const shareService = new ShareService(localImpl)
        return shareService.AddShare(payload)
    }
)

export const getAllMemberShare = createAsyncThunk(
    'shares/getAllMemberShare',
    () => {
        const shareService = new ShareService(localImpl)
        return shareService.GetAllMemberShare()
    }
)

export const getMemberShare = (memberId: string) => {
    const shareService = new ShareService(localImpl)
    return shareService.GetMemberShares(memberId)
}

export const getShare = (shareId: string) => {
    const shareService = new ShareService(localImpl)
    return shareService.GetShare(shareId)
}

export const deleteShare = createAsyncThunk(
    'shares/deleteShare',
    (shareId: string) => {
        const shareService = new ShareService(localImpl)
        return shareService.DeleteShare(shareId)
    }
)

export const updateShare = createAsyncThunk(
    'shares/updateShare',
    (payload: Share) => {
        const shareService = new ShareService(localImpl)
        return shareService.UpdateShare(payload)
    }
)

export const shareSlice = createSlice({
    name: 'shares',
    initialState,
    reducers: {
        updateSharesState: (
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
        builder.addCase(getAllMemberShare.fulfilled, (state, action) => {
            state.shares = action.payload
            state.ready = true
        })
        builder.addCase(getAllMemberShare.pending, (state) => {
            state.ready = false
        })
        builder.addCase(addShare.fulfilled, (state, action) => {
            state.shares = [...state.shares, action.payload]
        })
        builder.addCase(deleteShare.fulfilled, (state, action) => {
            const idx = state.shares.findIndex(
                (share) => share.id === action.payload
            )
            if (idx >= 0) {
                state.shares.splice(idx, 1)
            }
        })
        builder.addCase(updateShare.fulfilled, (state, action) => {
            const idx = state.shares.findIndex(
                (share) => share.id === action?.payload?.id
            )
            if (idx >= 0 && action.payload) {
                state.shares[idx] = action.payload
            }
        })
    },
})

export const { updateSharesState } = shareSlice.actions
