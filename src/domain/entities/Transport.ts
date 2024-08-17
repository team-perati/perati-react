import { Attendance } from './Attendance'
import { Actions } from './default/actions'

export interface Vehicle extends Actions {
    attendanceId?: string
    attendanceData?: Attendance
    fromReservation?: boolean
    temporaryShiftDetails?: {
        cashCollected: number
        cardRevenue: number
        totalGasCost: number
        totalGasConsumed: number
        dispatchingCost: number
        totalCashReceived: number
        totalExpenses: number
        totalRevenue: number
        notes: number
        totalShort: number
        totalIncentives: number
        history: Vehicle['temporaryShiftDetails'][]
    }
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
    coords: {
        lat: number
        lng: number
    }
    withGps?: boolean
    type: 'jeepney' | 'taxi' | 'bus' | 'van' | 'motorela'
    capacity: number
    totalCost: 0
    initialDownpayment?: 0
    monthlyAmortization?: 0
    monthlyAmortizationDate?: 0
    dailyTripRemittance: number
    estimatedUsefulLife: number
    dateOfLoan: number
    loanAmount: number
    loanInterestRate: number
    monthlyLoanInstallment: number
    monthlyInsuranceExpense: number
    totalRevenue: number
    totalExpenses: number
    totalCashCollected: number
    totalGasCost: number
    totalGasConsumed: number
    reservations: {
        assistantName?: any
        driverName?: any
        driverId?: string
        assistantId?: string
        color: string
        custom: string
        end: string
        id: string
        start: string
        title: string
    }[]
    currentDriverId: string
    currentAssistantId: string
    currentReservationIndex?: number
}

export interface Personnel extends Actions {
    id?: string
    displayName: string
    email: string
    firstName: string
    lastName: string
    activeTeam: string
    dontShowWelcomeMessage: boolean
    myTeams: string[]
     role:
        | 'accounting_manager'
        | 'administrative_staff'
        | 'chairman'
        | 'assistant'
        | 'data_analyst'
        | 'dispatcher'
        | 'driver'
        | 'finance_officer'
        | 'general_manager'
        | 'hr_manager'
        | 'it_support'
        | 'liason'
        | 'maintenance_staff'
        | 'mechanic'
        | 'regular_member'
        | 'secretary'
        | 'taxi_operator'
        | 'ticketing_staff'
        | 'public_assistant_officer'
        | 'puj_operator'
        | 'washer'
        | 'book_keeper'
        | 'payroll_specialist'
        | 'fleet_manager'
    phone: string
    photoUrl: string
    unpaidTrips: []
    idUrl: string
    paidTrips: []
    startDate: number
    partnerCode: string
    gender: 'female' | 'male'
    isPWD: boolean
    isSeniorCitizen: boolean
    emergencyName: string
    emergencyPhone: string
    emergencyContactAddress: string
    birthdate: number
    sss: string
    philhealth: string
    pagibig: string
    hourlyRate: number
    sssDeduction: number
    philhealthDeduction: number
    pagibigDeduction: number
    numberOfHoursPerShift: number
    salary: number
    status: 'active' | 'inactive' | 'resigned' | 'terminated'
    employmentStatus:
        | 'fullTime'
        | 'partTime'
        | 'temporary'
        | 'contractor'
        | 'intern'
        | 'probationary'
        | 'permanent'
        | 'freelancer'

    timeInOfTheDay: number
    timeOutOfTheDay: number
    regularLeaveDays: number
    parentLeaveDays: number
    middleName: number
    address: number
    maritalStatus: number
    highestEducationalAttainment: number
    tinNumber: number
    license: number
    licenseCode: number
    monthlyShareCapitalDeductions: number
    sickLeaveBalance: number
    vacationLeaveBalance: number
    paternityLeaveBalance: number
    maternityLeaveBalance: number
    salaryBalance: number
    dailyAllowance: number
    bondFundAgainstAccident: number
}

export interface Trip extends Actions {
    id?: string
    timeIn?: string
    withAssistant: boolean
    timeOut?: string
    startOvertime?: string
    endOvertime?: string
    date: string
    totalRoundTrips: number
    driverId: string
    assistantId: string
    vehicleId: string
    partnerCode: string
    paymentStatus: 'pending' | 'paid'
    status: 'waiting' | 'active' | 'started' | 'overtime' | 'done' | 'approved'
    notes: string
    amountCollected: number
    driver?: Personnel
    assistant?: Personnel
    driverPayoutStatus: 'pending' | 'paid'
    assistantPayoutStatus: 'pending' | 'paid'
    hours: number
    shiftStartTime: number
    shiftEndTime: number
    totalGasConsumed: number
    totalGasCost: number
    distanceTraveled: number
    totalPassengers: number
    totalExpenses: number
    maintenanceFee: number
    totalRevenue: number
    cashCollected: number
    miscellaneousExpenses: number
    cardRevenue: number
    driverSalary: number
    assistantSalary: number
    dailyQuotaIncentives: number
    dispatchingCost: number
    driverAllowance: number
    assistantAllowance: number
    shiftHistory: Vehicle['temporaryShiftDetails'][]
    totalCashReceived: number
    signatureUrl?: string
    title?: string
    overtimeHours: number
    driverIncentives: number
    driverOvertimeHours: number
    driverOvertimePay: number
    assistantIncentives: number
    assistantOvertimeHours: number
    assistantOvertimePay: number
    attendanceId?: string
    isAssistantHalfDay: boolean
    isDriverHalfDay: boolean
    isEmployeeHalfDay: boolean
    currentOdometer?: number
}
