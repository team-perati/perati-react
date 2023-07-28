export const SHARES_REPOSITORY = 'shares'
export const SAVINGS_REPOSITORY = 'savings'
export const EXPENSE_REPOSITORY = 'expense'
export const VEHICLE_REPOSITORY = 'vehicles'
export const PAYROLLS_REPOSITORY = 'payrolls'
export const DRIVERS_REPOSITORY = 'drivers'
export const TRIPS_REPOSITORY = 'trips'
export const LOANS_REPOSITORY = 'loans'
export const TEAM_REPOSITORY = 'team'
export const USERS_REPOSITORY = 'users'
export const PAYMENTS_REPOSITORY = 'payments'
export const BORROWERS_REPOSITORY = 'borrowers'
export const paymentMethods = [
    {
        label: 'Cash',
        description: 'Payment made in physical currency',
        value: 'cash',
    },
    {
        label: 'Bank Transfer',
        description: 'Payment made through electronic funds transfer',
        value: 'bank_transfer',
    },
    {
        label: 'Check',
        description: 'Payment made using a physical or digital check',
        value: 'check',
    },
    {
        label: 'Credit Card',
        description: 'Payment made using a credit card',
        value: 'credit_card',
    },
    // Add more payment methods as needed
]
