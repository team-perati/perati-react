import { createSlice } from '@reduxjs/toolkit'
import { Driver, Trip, Vehicle } from '../../../domain/entities/Transport'

interface InitState {
    tripSchedules: any[]
    activeTrip?: Trip & {
        id: string
    }
    drivers: Driver[]
    vehicles: Vehicle[]
}
const initialState: InitState = {
    tripSchedules: [],
    drivers: [],
    vehicles: [],
}

export const transportSlice = createSlice({
    name: 'transport',
    initialState,
    reducers: {
        updateTransportState: (
            state,
            action: {
                payload: Partial<InitState>
            }
        ) => {
            return {
                ...state,
                ...action.payload,
            }
        },
    },
})

export const { updateTransportState } = transportSlice.actions
