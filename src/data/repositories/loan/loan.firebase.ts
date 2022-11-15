// import { SystemSettings } from '../../domain/entities/SystemSettings'

import { message } from 'antd'
import {
    addDoc,
    arrayRemove,
    arrayUnion,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    increment,
    query,
    updateDoc,
    where,
} from 'firebase/firestore'
import moment from 'moment'
import { auth, db } from '../../../app/boot'
import {
    Loan,
    LoanPayment,
    LoanPaymentProps,
} from '../../../domain/entities/Loan'
import { LoanFirebaseRepository } from '../../../domain/repositories/loan.repository'
import { LOANS_REPOSITORY, PAYMENTS_REPOSITORY } from '../constants'
import { getErrorMessage } from '../default'
import { TeamFirebaseImplementation } from '../team/team.firebase'

export class LoanFirebaseImplementation
    extends TeamFirebaseImplementation
    implements LoanFirebaseRepository
{
    // setStorage(key: string, data: any) {
    //     localStorage.setItem(key, JSON.stringify(data))
    // }
    // getStorage(key: string): undefined | any {
    //     const item = localStorage.getItem(key)
    //     if (item) {
    //         return JSON.parse(item)
    //     } else {
    //         return undefined
    //     }
    // }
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

    async calculateMemberLoanIncome(loan: Loan, remove?: boolean) {
        // const member = await this.getTeamMember({
        //     memberId: loan.memberId,
        //     partnerCode: loan.partnerCode,
        // })
        // const memberIncomeContribution: TeamMember['incomeContribution'] = {
        // ...member.incomeContribution,
        // }
        // let totalPrincipalPaid = 0
        // let totalIncome = 0
        // let totalRemainingBalance = 0
        // if (!member) return undefined
        const { partnerCode, payments } = loan

        const promises = payments.map(async (payment) => {
            const incomeVal = payment.interest - payment.paidPendingInterest
            const principalPaymentVal = payment.principal

            const income = remove ? -incomeVal : incomeVal
            const principalPayment = remove
                ? principalPaymentVal
                : -principalPaymentVal

            const monthOfPayment = moment.unix(payment.creation).format('MMMM')
            const yearOfPayment = moment.unix(payment.creation).format('YYYY')
            await this.addIncomeToTeam(
                partnerCode,
                yearOfPayment,
                monthOfPayment,
                income,
                principalPayment,
                -principalPayment
            )

            await this.addIncomeToMember(loan, payment, false, remove)
            return true
            // totalIncome += income
            // totalPrincipalPaid += principalPayment
            // totalRemainingBalance += -principalPayment

            // if (!memberIncomeContribution[yearOfPayment]) {
            //     memberIncomeContribution[yearOfPayment] = {
            //         Annual: 0,
            //     }
            // }

            // if (!memberIncomeContribution[yearOfPayment][monthOfPayment]) {
            //     memberIncomeContribution[yearOfPayment][monthOfPayment] = 0
            // }

            // memberIncomeContribution[yearOfPayment]['Annual'] += income
            // memberIncomeContribution[yearOfPayment][monthOfPayment] += income
            // member.totalIncomeContribution += income
        })
        await Promise.all(promises)
    }

    async calculateMemberLoan(payload: Loan, remove?: boolean) {
        const monthOfLoan = moment.unix(payload.creation).format('MMMM')
        const yearOfLoan = moment.unix(payload.creation).format('YYYY')
        const { partnerCode, amount, remainingBalance } = payload
        const amountVal = remove ? -amount : amount
        const remainingBalanceVal = remove
            ? -remainingBalance
            : remainingBalance

        await this.addLoanToTeam(
            yearOfLoan,
            monthOfLoan,
            partnerCode,
            amountVal,
            remainingBalanceVal
        )
        await this.calculateMemberLoanIncome(payload, remove)

        const memberRef = doc(
            db,
            'team',
            payload.partnerCode,
            'members',
            payload.memberId
        )
        await updateDoc(memberRef, {
            modified: moment().unix(),
            modifiedBy: auth?.currentUser?.uid,
            [`memberLoan.${yearOfLoan}.${monthOfLoan}`]: increment(amountVal),
            [`memberLoan.${yearOfLoan}.Annual`]: increment(amountVal),
            [`memberLoanRemainingBalance.${yearOfLoan}.${monthOfLoan}`]:
                increment(remainingBalanceVal),
            [`memberLoanRemainingBalance.${yearOfLoan}.Annual`]:
                increment(remainingBalanceVal),
            totalLoan: increment(amountVal),
            totalRemainingBalance: increment(remainingBalanceVal),
        })
        // if (!remove) {

        //     newMember =
        //     if (newMember) {
        //         newMember.totalLoan += payload.amount
        //     }
        // } else {
        //     await this.addLoanToTeam(
        //         yearOfLoan,
        //         partnerCode,
        //         amountVal,
        //         remainingBalanceVal
        //     )
        //     newMember = this.calculateMemberLoanIncome(payload, true)
        //     if (newMember) {
        //         newMember.totalLoan -= amount
        //     }
        // }
        // if (newMember) {
        //     const resp = this.UpdateMember(newMember)
        //     if (resp) return true
        // }
        return false
    }
    async addIncomeToMember(
        loan: LoanPaymentProps,
        payload: LoanPayment,
        withTeam: boolean,
        remove?: boolean
    ) {
        const income = payload.interest - payload.paidPendingInterest
        const principalPayment = payload.principal
        const monthOfPayment = moment.unix(payload.creation).format('MMMM')
        const yearOfPayment = moment.unix(payload.creation).format('YYYY')
        // const member = this.findMember(loan.memberId)
        if (!loan.memberId) return false

        const memberRef = doc(
            db,
            'team',
            loan.partnerCode,
            'members',
            loan.memberId
        )
        const incomeVal = remove ? increment(-income) : increment(income)

        await updateDoc(memberRef, {
            modified: moment().unix(),
            modifiedBy: auth?.currentUser?.uid,
            [`incomeContribution.${yearOfPayment}.${monthOfPayment}`]:
                incomeVal,
            [`incomeContribution.${yearOfPayment}.Annual`]: incomeVal,
            totalIncomeContribution: incomeVal,
        })
        if (withTeam) {
            await this.addIncomeToTeam(
                loan.partnerCode,
                yearOfPayment,
                monthOfPayment,
                remove ? -income : income,
                remove ? -principalPayment : principalPayment,
                remove ? principalPayment : -principalPayment
            )
        }
        // const memberIncomeContribution: TeamMember['incomeContribution'] = {
        //     ...member.incomeContribution,
        // }
        // if (!memberIncomeContribution[yearOfPayment]) {
        //     memberIncomeContribution[yearOfPayment] = {
        //         Annual: 0,
        //     }
        // }
        // if (!memberIncomeContribution[yearOfPayment][monthOfPayment]) {
        //     memberIncomeContribution[yearOfPayment][monthOfPayment] = 0
        // }

        // if (!remove) {
        //     memberIncomeContribution[yearOfPayment]['Annual'] += income
        //     memberIncomeContribution[yearOfPayment][monthOfPayment] +=
        //         income
        //     member.totalIncomeContribution += income
        // } else {
        //     memberIncomeContribution[yearOfPayment]['Annual'] -= income
        //     memberIncomeContribution[yearOfPayment][monthOfPayment] -=
        //         income
        //     member.totalIncomeContribution -= income

        //     this.addIncomeToSystem(
        //         yearOfPayment,
        //         -income,
        //         -principalPayment,
        //         principalPayment
        //     )
        // }
        // member.incomeContribution = memberIncomeContribution
        // const resp = this.UpdateMember(member)
        return true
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
    async AddLoan(payload: Loan) {
        // // const res = this.addLoanToMember(payload.memberId, payload.amount)
        // // if (!res)
        // //     throw `Loan unsuccessfully added to member: ${payload.memberId}`
        // const key = LOANS_REPOSITORY
        // let loans = this.getStorage(key)
        // if (!loans) {
        //     loans = []
        // }

        // loans.push(payload)
        // this.setStorage(key, loans)
        // try {
        //     const noPayment: any = {
        //         ...payload,
        //         payments: [],
        //     }
        //     this.calculateMemberLoan(noPayment)
        //     if (payload.payments[0]) {
        //         this.addIncomeToMember(payload, payload.payments[0])
        //     }
        // } catch (err) {
        //     // eslint-disable-next-line no-console
        //     console.log(err)
        // }
        // return payload
        try {
            const noPayment: any = {
                ...payload,
                payments: [],
            }
            const resp = await addDoc(
                collection(db, LOANS_REPOSITORY),
                noPayment
            )
            payload.id = resp.id

            await this.calculateMemberLoan(noPayment)
            if (payload.payments[0]) {
                const payment = payload.payments[0]
                await this.calculateMemberLoanIncome(payload)
                await addDoc(
                    collection(
                        db,
                        LOANS_REPOSITORY,
                        resp.id,
                        PAYMENTS_REPOSITORY
                    ),
                    payment
                )
                // const loanRef = doc(db, LOANS_REPOSITORY, resp.id)
                // await updateDoc(loanRef, {
                //     payments: arrayUnion(paymentResp.id),
                // })
            }
            return payload
        } catch (err) {
            // eslint-disable-next-line no-console
            message.error(getErrorMessage(err))
            return false
        }
    }

    async GetMemberLoans(payload: { memberId: string; partnerCode: string }) {
        const { memberId, partnerCode } = payload
        const ref = collection(db, LOANS_REPOSITORY)
        const q = query(
            ref,
            where('memberId', '==', memberId),
            where('partnerCode', '==', partnerCode),
            where('isRemoved', '==', false)
        )

        const snap = await getDocs(q)
        const data: Loan[] = snap.docs.map((docSnap) => {
            // const userSnap = await getDoc(doc(db, 'users', docSnap.id))
            return {
                // ...userSnap.data(),
                ...docSnap.data(),
                id: docSnap.id,
            } as Loan
        })
        return await Promise.all(data)
        // const key = LOANS_REPOSITORY
        // const loans: Loan[] = this.getStorage(key)
        // if (loans) return loans.filter((loan) => loan.memberId === id)
        // return []
    }
    async RemoveLoan(id: string) {
        try {
            const loan = await this.GetLoan(id)
            await this.calculateMemberLoan(loan, true)
            // await updateDoc(doc(db, LOANS_REPOSITORY, id), {
            //     isRemoved: true,
            //     modified: moment().unix(),
            //     modifiedBy: auth.currentUser?.uid,
            // })

            const monthOfLoan = moment.unix(loan.creation).format('MMMM')
            const yearOfLoan = moment.unix(loan.creation).format('YYYY')
            await this.addUnpaidInterestToSystem(
                loan.partnerCode,
                yearOfLoan,
                monthOfLoan,
                loan.pendingInterest,
                true
            )
            await this.addRemainingBalanceToSystem(
                loan.partnerCode,
                yearOfLoan,
                monthOfLoan,
                -loan.totalPrincipalPaid
            )
            await deleteDoc(doc(db, LOANS_REPOSITORY, id))
            return id
        } catch (err) {
            message.error(getErrorMessage(err))
            return false
        }
        // const key = LOANS_REPOSITORY
        // const loans = this.getStorage(key)
        // if (loans) {
        //     const idx = loans.findIndex((loan: Loan) => loan.id === id)
        //     const loan = loans.splice(idx, 1)[0]
        //     this.calculateMemberLoan(loan, true)
        //     const yearOfLoan = moment.unix(loan.creation).format('YYYY')
        //     this.addUnpaidInterestToSystem(
        //         yearOfLoan,
        //         loan.pendingInterest,
        //         true
        //     )
        //     this.addRemainingBalanceToSystem(
        //         yearOfLoan,
        //         -loan.totalPrincipalPaid
        //     )
        //     this.setStorage(key, loans)
        //     return id
        // }
        // return undefined
    }
    async UpdateLoan(payload: Loan, prevLoan: Loan) {
        // payload = firebaseAdd(payload)
        try {
            const { id, ...rest } = payload
            if (
                prevLoan.amount !== payload.amount ||
                prevLoan.interest !== payload.interest
            ) {
                await this.calculateMemberLoan(prevLoan, true)
                await this.calculateMemberLoan(payload)
            }
            await updateDoc(doc(db, LOANS_REPOSITORY, id as string), {
                ...rest,
                modified: moment().unix(),
                modifiedBy: auth?.currentUser?.uid,
            })
            return payload
        } catch (err) {
            message.error(getErrorMessage(err))
            return false
        }
    }
    // UpdateLoan(payload: Loan) {
    //     const key = LOANS_REPOSITORY
    //     const loans = this.getStorage(key)
    //     if (loans) {
    //         const idx = loans.findIndex((loan: Loan) => loan.id === payload.id)
    //         if (idx >= 0) {
    //             const prevLoan = loans[idx]
    //             if (
    //                 prevLoan.amount !== payload.amount ||
    //                 prevLoan.interest !== payload.interest
    //             ) {
    //                 this.calculateMemberLoan(prevLoan, true)
    //                 this.calculateMemberLoan(payload)
    //             }

    //             loans[idx] = {
    //                 ...loans[idx],
    //                 ...payload,
    //             }
    //             this.setStorage(key, loans)
    //             return loans[idx]
    //         }
    //     }
    // }
    async GetLoan(id: string) {
        const loansRef = doc(db, LOANS_REPOSITORY, id)
        const snap = await getDoc(loansRef)
        const data = snap.data()
        const payments = await this.getLoanPayments(id)
        return {
            ...data,
            payments,
            id,
        } as Loan
        // const key = LOANS_REPOSITORY
        // const loans = this.getStorage(key)
        // if (loans) {
        //     const idx = loans.findIndex((loan: Loan) => loan.id === id)
        //     return loans[idx]
        // }
    }
    async GetAllMemberLoan(partnerCode: string) {
        const ref = collection(db, LOANS_REPOSITORY)
        const q = query(
            ref,
            where('isRemoved', '==', false),
            where('partnerCode', '==', partnerCode)
        )
        const snap = await getDocs(q)
        const data = snap.docs.map((docSnap) => {
            // const userSnap = await getDoc(doc(db, 'users', docSnap.id))
            return {
                // ...userSnap.data(),
                ...docSnap.data(),
                id: docSnap.id,
            } as Loan
        })
        return data
    }

    async AddLoanPayment(
        loan: LoanPaymentProps & {
            id: string
        },
        payload: LoanPayment
    ) {
        try {
            const ref = doc(db, 'loans', loan.id)
            const paymentRef = collection(db, 'loans', loan.id, 'payments')
            let newPendingInterest = 0

            const totalInterest = payload.currentInterest
            const totalInterestPayment = payload.interest
            if (totalInterest) {
                if (payload.pendingInterest < totalInterestPayment) {
                    newPendingInterest =
                        payload.pendingInterest - payload.paidPendingInterest
                } else {
                    newPendingInterest = totalInterest - totalInterestPayment
                }
            }
            const yearOfPayment = moment.unix(payload.creation).format('YYYY')
            const monthOfPayment = moment.unix(payload.creation).format('MMMM')
            let pendingInterest = parseFloat(newPendingInterest.toFixed(2))
            let due = payload.due
            if (payload.modifiedBy === 'system') {
                pendingInterest += payload.interest
                due = moment.unix(payload.due).add(1, 'month').unix()
                await this.addUnpaidInterestToSystem(
                    loan.partnerCode,
                    yearOfPayment,
                    monthOfPayment,
                    payload.interest
                )
            }
            const interestPaid = payload.interest - payload.paidPendingInterest
            const resp = await addDoc(paymentRef, payload)
            await updateDoc(ref, {
                totalInterestPaid: increment(interestPaid),
                totalPrincipalPaid: increment(payload.principal),
                remainingBalance: increment(-payload.principal),
                pendingInterest: increment(pendingInterest),
                payments: arrayUnion(resp.id),
                due,
            })

            await this.addIncomeToMember(loan, payload, true)

            await this.addUnpaidInterestToSystem(
                loan.partnerCode,
                yearOfPayment,
                monthOfPayment,
                payload.pendingInterest
            )
            return {
                totalInterestPaid: interestPaid,
                totalPrincipalPaid: payload.principal,
                remainingBalance: -payload.principal,
                pendingInterest: pendingInterest,
                id: loan.id,
            }
        } catch (err) {
            message.error(getErrorMessage(err))
            return false
        }
        // if (payload.modifiedBy === 'system') {
        //     loanData.due = moment.unix(payload.due).add(1, 'month').unix()
        //     loanData.pendingInterest += payload.interest
        // }

        // loans[idx] = loanData
        // this.setStorage(key, loans)
        // this.addIncomeToMember(loanData, payload)

        // const yearOfPayment = moment.unix(payload.creation).format('YYYY')
        // this.addUnpaidInterestToSystem(
        //     yearOfPayment,
        //     payload.paidPendingInterest,
        //     true
        // )
    }

    // UpdateLoanPayment(
    //     loanId: string,
    //     payload: LoanPayment,
    //     newPendingInterest: number
    // ) {
    //     const key = LOANS_REPOSITORY
    //     const loans: Loan[] = this.getStorage(key)
    //     if (loans) {
    //         const idx = loans.findIndex((loan: Loan) => loan.id === loanId)
    //         if (loans[idx]) {
    //             const loan = loans[idx]
    //             const payments = loan.payments
    //             const paymentIdx = payments.findIndex(
    //                 (payment) => payment.id === payload.id
    //             )
    //             if (payments[paymentIdx]) {
    //                 const prevPayment = payments[paymentIdx]
    //                 if (prevPayment.amountPaid !== payload.amountPaid) {
    //                     this.addIncomeToMember(loans[idx], prevPayment, true)
    //                     const yearOfPayment = moment
    //                         .unix(prevPayment.creation)
    //                         .format('YYYY')
    //                     this.addUnpaidInterestToSystem(
    //                         yearOfPayment,
    //                         prevPayment.interest,
    //                         true
    //                     )

    //                     const newPayment = {
    //                         ...prevPayment,
    //                         ...payload,
    //                     }
    //                     loans[idx].payments[paymentIdx] = newPayment
    //                     loans[idx].pendingInterest = newPendingInterest

    //                     loans[idx].totalInterestPaid +=
    //                         payload.interest - prevPayment.interest
    //                     loans[idx].totalPrincipalPaid +=
    //                         payload.principal - prevPayment.principal
    //                     loans[idx].remainingBalance -=
    //                         payload.principal + prevPayment.principal

    //                     this.addIncomeToMember(loans[idx], newPayment)
    //                     const newYearOfPay = moment
    //                         .unix(newPayment.creation)
    //                         .format('YYYY')
    //                     this.addUnpaidInterestToSystem(
    //                         newYearOfPay,
    //                         newPayment.interest
    //                     )
    //                 }

    //                 this.setStorage(key, loans)
    //                 return loans[idx]
    //             }
    //         }
    //     }

    //     return undefined
    // }

    async RemovePayment(
        loan: LoanPaymentProps & {
            id: string
        },
        payment: LoanPayment & {
            id: string
        }
        // prevPayment: LoanPayment
    ): Promise<
        | {
              totalInterestPaid: number
              totalPrincipalPaid: number
              remainingBalance: number
              pendingInterest: number
              id: string
          }
        | false
    > {
        try {
            const { partnerCode } = loan

            const ref = doc(db, 'loans', loan.id)
            const paymentRef = doc(db, 'loans', loan.id, 'payments', payment.id)

            const totalInterestPaid =
                payment.interest - payment.paidPendingInterest
            // loans[loanIdx].totalInterestPaid -=
            //     prevPayment.interest - prevPayment.paidPendingInterest
            let pendingInterest = 0
            const yearOfPayment = moment.unix(payment.creation).format('YYYY')
            const monthOfPay = moment.unix(payment.creation).format('MMMM')
            if (payment.modifiedBy !== 'system' && payment.loanPenalty) {
                pendingInterest += payment.interest
                // loans[loanIdx].pendingInterest += prevPayment.interest

                await this.addUnpaidInterestToSystem(
                    partnerCode,
                    yearOfPayment,
                    monthOfPay,
                    payment.interest
                )
            }
            const totalPrincipalPaid = -payment.principal
            const remainingBalance = payment.principal
            // const payments = payments
            // this.setStorage(loanKey, loans)
            await deleteDoc(paymentRef)
            await updateDoc(ref, {
                totalInterestPaid: increment(-totalInterestPaid),
                totalPrincipalPaid: increment(totalPrincipalPaid),
                remainingBalance: increment(remainingBalance),
                pendingInterest: increment(pendingInterest),
                payments: arrayRemove(payment.id),
            })

            await this.addIncomeToMember(loan, payment, true, true)
            await this.addUnpaidInterestToSystem(
                loan.partnerCode,
                yearOfPayment,
                monthOfPay,
                payment.pendingInterest,
                true
            )

            return {
                totalInterestPaid: -totalInterestPaid,
                totalPrincipalPaid: totalPrincipalPaid,
                remainingBalance: remainingBalance,
                pendingInterest: pendingInterest,
                id: loan.id,
            }
        } catch (err) {
            message.error(getErrorMessage(err))
            return false
        }
        // const loanKey = LOANS_REPOSITORY
        // const loans: Loan[] = this.getStorage(loanKey)
        // if (loans) {
        //     const loanIdx = loans.findIndex((loan) => loan.id === loanId)
        //     if (loans[loanIdx]) {
        //         try {
        //             const payments = loans[loanIdx].payments
        //             const paymentIdx = payments.findIndex(
        //                 (payment) => payment.id === paymentId
        //             )
        //             if (!payments[paymentIdx]) return undefined
        //             const prevPayment = payments[paymentIdx]
        //             payments.splice(paymentIdx, 1)
        //             loans[loanIdx].totalInterestPaid -=
        //                 prevPayment.interest - prevPayment.paidPendingInterest
        //             if (
        //                 prevPayment.modifiedBy !== 'system' &&
        //                 prevPayment.loanPenalty
        //             ) {
        //                 loans[loanIdx].pendingInterest += prevPayment.interest

        //                 const newYearOfPay = moment
        //                     .unix(prevPayment.creation)
        //                     .format('YYYY')
        //                 this.addUnpaidInterestToSystem(
        //                     newYearOfPay,
        //                     prevPayment.interest
        //                 )
        //             }
        //             loans[loanIdx].totalPrincipalPaid -= prevPayment.principal
        //             loans[loanIdx].remainingBalance += prevPayment.principal
        //             loans[loanIdx].payments = payments
        //             this.setStorage(loanKey, loans)

        //             this.addIncomeToMember(loans[loanIdx], prevPayment, true)
        //             return loans[loanIdx]
        //         } catch (err) {
        //             // eslint-disable-next-line no-console
        //             console.log(err)
        //         }
        //     }
        // }
        // return undefined
    }

    async getLoanPayments(loanId: string): Promise<LoanPayment[]> {
        const ref = collection(
            db,
            LOANS_REPOSITORY,
            loanId,
            PAYMENTS_REPOSITORY
        )
        const q = query(ref, where('isRemoved', '==', false))
        const doc = await getDocs(q)

        return doc.docs.map(
            (docSnap) =>
                ({
                    ...docSnap.data(),
                    id: docSnap.id,
                } as LoanPayment)
        )
    }
}
