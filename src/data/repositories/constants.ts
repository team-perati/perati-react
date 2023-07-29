export const SHARES_REPOSITORY = 'shares'
export const SAVINGS_REPOSITORY = 'savings'
export const EXPENSE_REPOSITORY = 'expense'
export const VEHICLE_REPOSITORY = 'vehicles'
export const PAYROLLS_REPOSITORY = 'payrolls'
export const DRIVERS_REPOSITORY = 'drivers'
export const PERSONNEL_REPOSITORY = 'personnel'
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

export const managementRoles = [
    {
        label: 'Driver',
        value: 'Driver',
    },
    {
        label: 'Assistant',
        value: 'Assistant',
    },
    {
        label: 'Helper',
        value: 'Helper',
    },
    {
        label: 'Dispatcher',
        value: 'Dispatcher',
    },
    {
        label: 'Management Staff',
        value: 'Management-staff',
    },
]

export const employeeStatus = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'onLeave', label: 'On Leave' },
    { value: 'resigned', label: 'Resigned' },
    { value: 'terminated', label: 'Terminated' },
  ];

  
export const employmentStatusOptions = [
    { value: 'fullTime', label: 'Full-Time' },
    { value: 'partTime', label: 'Part-Time' },
    { value: 'temporary', label: 'Temporary' },
    { value: 'contractor', label: 'Contractor' },
    { value: 'intern', label: 'Intern' },
    { value: 'probationary', label: 'Probationary' },
    { value: 'permanent', label: 'Permanent' },
    { value: 'freelancer', label: 'Freelancer' },
  ];