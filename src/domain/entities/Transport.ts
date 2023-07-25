import { Actions } from './default/actions'

export interface Vehicle extends Actions {
    id?: string
    title: string
    plate: string
    routeName: string
    running: boolean
    serviceStartDate: number
    partnerCode: string
    activeTripId?: string
    activeTrip?: Trip
    status: 'available' | 'occupied' | 'repair'
}

export interface Driver extends Actions {
    id?: string
    displayName: string
    firstName: string
    lastName: string
    role: 'Driver' | 'Assistant'
    phone: string
    photoUrl: string
    unpaidTrips: []
    paidTrips: []
    startDate: number
    partnerCode: string
    gender: 'female' | 'male'
    isPWD: boolean
    isSeniorCitizen: boolean
}

export interface Trip extends Actions {
    id?: string
    timeIn: string
    timeOut: string
    startOvertime: string
    endOvertime: string
    date: string
    totalRoundTrips: number
    driverId: string
    assistantId: string
    vehicleId: string
    partnerCode: string
    paymentStatus: 'pending' | 'paid'
    status: 'waiting' | 'active' | 'started' | 'overtime' | 'done'
    notes: string
    amountCollected: number
    driver?: Driver
    assistant?: Driver
    driverPayoutStatus: 'pending' | 'paid'
    assistantPayoutStatus: 'pending' | 'paid'
}

export interface Reservation {
    id?: string
    date: number
    driverId: string
    vehicleId: string
    partnerCode: string
}
