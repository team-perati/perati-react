import moment from 'moment'

export const calculateLoanPenalty = (ln: any) => {
    let due = ln.due
    if (!ln.loanPenalty) return

    const daysElapsed = calculateDaysElapsed(due, moment().unix())
    const numberOfMonths = parseInt((daysElapsed / 30).toFixed())
    const payments = []
    let n = 0
    while (n <= numberOfMonths) {
        const loan = {
            ...ln,
        }
        // while (isDue(date)) {
        const latestPay = loan.payments[loan.payments.length - 1]
        const endingBalance = latestPay?.endingBalance || ln.amount
        const interestRate = loan.interest / 100
        const penalty = interestRate * endingBalance
        const newPay = {
            endingBalance: endingBalance,
            beginningBalance: endingBalance,
            principal: 0,
            interest: penalty,
            amountPaid: 0,
            creation: due,
            modified: moment().unix(),
            modifiedBy: 'system',
            paidPendingInterest: 0,
            due,
            pendingInterest: loan.pendingInterest,
            currentInterest: loan.pendingInterest + penalty,
            loanPenalty: loan.loanPenalty,
            isRemoved: false,
        }

        const paymentPayload = {
            loan: {
                id: loan.id as string,
                partnerCode: loan.partnerCode,
                memberId: loan.memberId,
                creation: loan.creation,
            },
            payment: newPay,
        }
        payments.push(paymentPayload)
        // due = moment.unix(due).add(1, 'month').unix()

        n += 1
    }

    return payments
}
export const calculateDaysElapsed = (
    date: number | string,
    paymentDate?: number
): number => {
    let today = paymentDate ? moment.unix(paymentDate) : moment()

    let dueDate = typeof date === 'number' ? moment.unix(date) : moment(date)
    return today.diff(dueDate, 'days')
}
