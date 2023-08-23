// @ts-nocheck
import { LoanRepository } from '../../../domain/repositories/loan.repository'
import { Loan, LoanPayment } from '../../../domain/entities/Loan'
import { MemberLocalImplementation } from '../team/member.localImp'
import moment from 'moment'
import { Member } from '../../../domain/entities/Member'
import { message } from 'antd'
// import { SystemSettings } from '../../domain/entities/SystemSettings'

export class LoanLocalImplementation
    extends MemberLocalImplementation
    implements LoanRepository
{
    setStorage(key: string, data: any) {
        localStorage.setItem(key, JSON.stringify(data))
    }
    getStorage(key: string): undefined | any {
        const item = localStorage.getItem(key)
        if (item) {
            return JSON.parse(item)
        } else {
            return undefined
        }
    }
    // removeUnpaidInterest(loan: Loan, remove?: boolean) {
    //     const key = 'system-settings'
    //     const sysData: SystemSettings = this.getStorage(key)
    //     const yearOfLoan = moment.unix(loan.creation).format('YYYY')
    //     if (sysData) {
    //         if (remove) {
    //             sysData.overallUnpaidInterest[yearOfLoan] -=
    //                 loan.pendingInterest
    //         } else {
    //             sysData.overallUnpaidInterest[yearOfLoan] +=
    //                 loan.pendingInterest
    //         }
    //         this.setStorage(key, sysData)
    //     }
    // }
    // addIncomeToSystem(yearOfPayment: string, amount: number) {
    //     const key = 'system-settings'
    //     const sysData: SystemSettings = this.getStorage(key)
    //     if (sysData) {
    //         if (!sysData.overallIncome[yearOfPayment]) {
    //             sysData.overallIncome[yearOfPayment] = 0
    //         }
    //         sysData.overallIncome[yearOfPayment] += amount
    //         this.setStorage(key, sysData)
    //     }
    // }
    addIncomeToMember(loan: Loan, payload: LoanPayment, remove?: boolean) {
        const income = payload.interest - payload.paidPendingInterest
        const principalPayment = payload.principal
        const monthOfPayment = moment.unix(payload.creation).format('MMMM')
        const yearOfPayment = moment.unix(payload.creation).format('YYYY')

        const member = this.findMember(loan.memberId)
        if (member) {
            const memberIncomeContribution: Member['incomeContribution'] = {
                ...member.incomeContribution,
            }
            if (!memberIncomeContribution[yearOfPayment]) {
                memberIncomeContribution[yearOfPayment] = {
                    Annual: 0,
                }
            }

            if (!memberIncomeContribution[yearOfPayment][monthOfPayment]) {
                memberIncomeContribution[yearOfPayment][monthOfPayment] = 0
            }

            if (!remove) {
                memberIncomeContribution[yearOfPayment]['Annual'] += income
                memberIncomeContribution[yearOfPayment][monthOfPayment] +=
                    income
                member.totalIncomeContribution += income
                this.addIncomeToSystem(
                    yearOfPayment,
                    income,
                    principalPayment,
                    -principalPayment
                )
            } else {
                memberIncomeContribution[yearOfPayment]['Annual'] -= income
                memberIncomeContribution[yearOfPayment][monthOfPayment] -=
                    income
                member.totalIncomeContribution -= income

                this.addIncomeToSystem(
                    yearOfPayment,
                    -income,
                    -principalPayment,
                    principalPayment
                )
            }
            member.incomeContribution = memberIncomeContribution
            const resp = this.UpdateMember(member)
            if (resp) return true
        }
    }
    // addLoanToSystem(amount: number) {
    //     const key = 'system-settings'
    //     const sysData: SystemSettings = this.getStorage(key)
    //     if (sysData) {
    //         sysData.overallLoans += amount
    //         this.setStorage(key, sysData)
    //     } else {
    //         this.setStorage(key, {
    //             loanStartDate: '01/02',
    //             loanDurationInDays: 52 * 7,
    //             loanInterestRate: 5,
    //             loanFrequency: 'monthly',
    //             loanDepositStartDate: 10,
    //             loanDepositDeadlineInHours: 6 * 24,
    //             loanMinDeposit: 260,
    //             loanMaxDeposit: 260,
    //             loanPenalty: 0,
    //             overallLoans: 0,
    //         })
    //     }
    // }
    // addLoanToMember(id: string, amount: number): boolean {
    //     const member = this.findMember(id)
    //     if (member) {
    //         member.totalLoan =
    //             member.totalLoan === null ? amount : member.totalLoan + amount
    //         this.addLoanToSystem(amount)
    //         this.UpdateMember(member)
    //         return true
    //     }
    //     return false
    // }
    AddLoan(payload: Loan) {
        // const res = this.addLoanToMember(payload.memberId, payload.amount)
        // if (!res)
        //     throw `Loan unsuccessfully added to member: ${payload.memberId}`
        const key = 'loans'
        let loans = this.getStorage(key)
        if (!loans) {
            loans = []
        }

        loans.push(payload)
        this.setStorage(key, loans)
        try {
            const noPayment: any = {
                ...payload,
                payments: [],
            }
            this.calculateMemberLoan(noPayment)
            if (payload.payments[0]) {
                this.addIncomeToMember(payload, payload.payments[0])
            }
        } catch (err) {
            if (err instanceof Error) {
                message.error(err.message)
            } else {
                message.error('An unknown error occurred.')
            }
        }
        return payload
    }
    GetMemberLoans(id: string) {
        const key = 'loans'
        const loans: Loan[] = this.getStorage(key)
        if (loans) return loans.filter((loan) => loan.memberId === id)
        return []
    }
    RemoveLoan(id: string) {
        const key = 'loans'
        const loans = this.getStorage(key)
        if (loans) {
            const idx = loans.findIndex((loan: Loan) => loan.id === id)
            const loan = loans.splice(idx, 1)[0]
            this.calculateMemberLoan(loan, true)
            const yearOfLoan = moment.unix(loan.creation).format('YYYY')
            this.addUnpaidInterestToSystem(
                yearOfLoan,
                loan.pendingInterest,
                true
            )
            this.addRemainingBalanceToSystem(
                yearOfLoan,
                -loan.totalPrincipalPaid
            )
            this.setStorage(key, loans)
            return id
        }
        return undefined
    }
    UpdateLoan(payload: Loan) {
        const key = 'loans'
        const loans = this.getStorage(key)
        if (loans) {
            const idx = loans.findIndex((loan: Loan) => loan.id === payload.id)
            if (idx >= 0) {
                const prevLoan = loans[idx]
                if (
                    prevLoan.amount !== payload.amount ||
                    prevLoan.interest !== payload.interest
                ) {
                    this.calculateMemberLoan(prevLoan, true)
                    this.calculateMemberLoan(payload)
                }

                loans[idx] = {
                    ...loans[idx],
                    ...payload,
                }
                this.setStorage(key, loans)
                return loans[idx]
            }
        }
    }
    GetLoan(id: string) {
        const key = 'loans'
        const loans = this.getStorage(key)
        if (loans) {
            const idx = loans.findIndex((loan: Loan) => loan.id === id)
            return loans[idx]
        }
    }
    GetAllMemberLoan(): Loan[] {
        const key = 'loans'
        const loans: Loan[] = this.getStorage(key)
        if (loans) {
            return loans
        }
        return []
    }

    AddLoanPayment(loanId: string, payload: LoanPayment) {
        const key = 'loans'
        const loans: Loan[] = this.getStorage(key)
        if (loans) {
            const idx = loans.findIndex((loan: Loan) => loan.id === loanId)
            if (loans[idx]) {
                const loanData = loans[idx]

                loanData.payments.push(payload)

                let newPendingInterest = 0

                const totalInterest = payload.currentInterest
                const totalInterestPayment = payload.interest
                if (totalInterest) {
                    if (payload.pendingInterest < totalInterestPayment) {
                        newPendingInterest =
                            payload.pendingInterest -
                            payload.paidPendingInterest
                    } else {
                        newPendingInterest =
                            totalInterest - totalInterestPayment
                    }
                }

                loanData.totalInterestPaid +=
                    payload.interest - payload.paidPendingInterest
                loanData.totalPrincipalPaid += payload.principal
                loanData.remainingBalance -= payload.principal
                loanData.pendingInterest = parseFloat(
                    newPendingInterest.toFixed(2)
                )
                if (payload.modifiedBy === 'system') {
                    const yearOfPayment = moment
                        .unix(payload.creation)
                        .format('YYYY')
                    this.addUnpaidInterestToSystem(
                        yearOfPayment,
                        payload.interest
                    )
                    loanData.due = moment
                        .unix(payload.due)
                        .add(1, 'month')
                        .unix()
                    loanData.pendingInterest += payload.interest
                }

                loans[idx] = loanData
                this.setStorage(key, loans)
                this.addIncomeToMember(loanData, payload)

                const yearOfPayment = moment
                    .unix(payload.creation)
                    .format('YYYY')
                this.addUnpaidInterestToSystem(
                    yearOfPayment,
                    payload.paidPendingInterest,
                    true
                )
                return loanData
            }
        }
        return undefined
    }

    UpdateLoanPayment(
        loanId: string,
        payload: LoanPayment,
        newPendingInterest: number
    ) {
        const key = 'loans'
        const loans: Loan[] = this.getStorage(key)
        if (loans) {
            const idx = loans.findIndex((loan: Loan) => loan.id === loanId)
            if (loans[idx]) {
                const loan = loans[idx]
                const payments = loan.payments
                const paymentIdx = payments.findIndex(
                    (payment) => payment.id === payload.id
                )
                if (payments[paymentIdx]) {
                    const prevPayment = payments[paymentIdx]
                    if (prevPayment.amountPaid !== payload.amountPaid) {
                        this.addIncomeToMember(loans[idx], prevPayment, true)
                        const yearOfPayment = moment
                            .unix(prevPayment.creation)
                            .format('YYYY')
                        this.addUnpaidInterestToSystem(
                            yearOfPayment,
                            prevPayment.interest,
                            true
                        )

                        const newPayment = {
                            ...prevPayment,
                            ...payload,
                        }
                        loans[idx].payments[paymentIdx] = newPayment
                        loans[idx].pendingInterest = newPendingInterest

                        loans[idx].totalInterestPaid +=
                            payload.interest - prevPayment.interest
                        loans[idx].totalPrincipalPaid +=
                            payload.principal - prevPayment.principal
                        loans[idx].remainingBalance -=
                            payload.principal + prevPayment.principal

                        this.addIncomeToMember(loans[idx], newPayment)
                        const newYearOfPay = moment
                            .unix(newPayment.creation)
                            .format('YYYY')
                        this.addUnpaidInterestToSystem(
                            newYearOfPay,
                            newPayment.interest
                        )
                    }

                    this.setStorage(key, loans)
                    return loans[idx]
                }
            }
        }

        return undefined
    }

    RemovePayment(loanId: string, paymentId: string): Loan | undefined {
        const loanKey = 'loans'
        const loans: Loan[] = this.getStorage(loanKey)
        if (loans) {
            const loanIdx = loans.findIndex((loan) => loan.id === loanId)
            if (loans[loanIdx]) {
                try {
                    // const payments = loans[loanIdx].payments
                    // const paymentIdx = payments.findIndex(
                    //     (payment) => payment.id === paymentId
                    // )
                    // if (!payments[paymentIdx]) return undefined
                    // const prevPayment = payments[paymentIdx]
                    // payments.splice(paymentIdx, 1)
                    // loans[loanIdx].totalInterestPaid -=
                    //     prevPayment.interest - prevPayment.paidPendingInterest
                    // if (
                    //     prevPayment.modifiedBy !== 'system' &&
                    //     prevPayment.loanPenalty
                    // ) {
                    //     loans[loanIdx].pendingInterest += prevPayment.interest

                    //     const newYearOfPay = moment
                    //         .unix(prevPayment.creation)
                    //         .format('YYYY')
                    //     this.addUnpaidInterestToSystem(
                    //         newYearOfPay,
                    //         prevPayment.interest
                    //     )
                    // }
                    // loans[loanIdx].totalPrincipalPaid -= prevPayment.principal
                    // loans[loanIdx].remainingBalance += prevPayment.principal
                    loans[loanIdx].payments = []
                    this.setStorage(loanKey, loans)

                    this.addIncomeToMember(
                        loans[loanIdx],
                        {} as LoanPayment,
                        true
                    )
                    return loans[loanIdx]
                } catch (err) {
                    if (err instanceof Error) {
                        message.error(err.message)
                    } else {
                        message.error('An unknown error occurred.')
                    }
                }
            }
        }
        return undefined
    }
}
