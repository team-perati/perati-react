import { Actions } from './default/actions'

export interface Reservation {
    draggable?: boolean
    date: string
    driverId: any
    assistantId: any
    title: string
    assistantName: string
    driverName: string
    start: string
    end: string
    color?: string
}

export interface Attendance extends Actions {
    draggable?: boolean
    withAssistant: boolean
    employeeEmail?: string
    date: string
    driverId?: any
    assistantId?: any
    title?: string
    assistantName?: string
    driverName?: string
    employeeId?: string
    start?: string
    end?: string
    isAssistantHalfDay: boolean
    isDriverHalfDay: boolean
    isEmployeeHalfDay: boolean
    timeIn: number
    timeOut: number
    timeLogs?: number[]
    rfid?: string
    vehicleId?: string
    tripId?: string
    creation: number
    modified: number
    partnerCode: string
    overtimePay: number
    overtimeHours: number
    incentives: number
    salary: number
    trip?: string
    employeeRole: string
    hoursRendered?: number
    minutesLate?: number
    dispatchingCost?: number
    id?: string
    paymentStatus: 'pending' | 'paid'
    status: 'pending' | 'done' | 'absent'
    currentTripId?: string
    shiftStartTime?: number
    shiftEndTime?: number
    routeName?: string
    unit?: string
    totalCashReceived?: number
    totalExpenses?: number
    totalGasConsumed?: number
    totalGasCost?: number
    totalPassengers?: number
    totalRevenue?: number
    totalRoundTrips?: number
    cardRevenue?: number
    cashCollected?: number
    signatureUrl?: string
    assistantSss?: string
    assistantPhilhealth?: string
    assistantPagibig?: string
    driverSss?: string
    driverPhilhealth?: string
    driverPagibig?: string
    driverSalary?: number
    driverIncentives?: number
    driverOvertimeHours?: number
    driverOvertimePay?: number
    assistantSalary?: number
    assistantIncentives?: number
    assistantOvertimeHours?: number
    assistantOvertimePay?: number
    driverStatus: 'pending' | 'done' | 'absent'
    assistantStatus: 'pending' | 'done' | 'absent'
    employeeStatus: 'pending' | 'done' | 'absent'
    miscellaneousExpenses?: number
}
