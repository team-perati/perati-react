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
}

export interface Attendance extends Actions {
    draggable?: boolean
    date: string
    driverId: any
    assistantId: any
    title: string
    assistantName: string
    driverName: string
    start: string
    end: string
    driverSalary: number
    driverIncentives: number
    driverOvertimeHours: number
    driverOvertimePay: number
    assistantSalary: number
    assistantIncentives: number
    assistantOvertimeHours: number
    assistantOvertimePay: number
    timeIn: number
    timeOut: number
    rfid: string
    vehicleId: string
    tripId: string
    creation: number
    modified: number
    partnerCode: string
    incentives: number
    salary: number
    trip: string
    employeeRole: string
    dispatchingCost: number
    id?: string
    status: 'pending' | 'done' | 'absent'
    currentTripId: string

    shiftStartTime: number
    shiftEndTime: number
    routeName: string
    unit: string
}
