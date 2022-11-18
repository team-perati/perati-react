import './index.css'
import React, { useEffect, useState } from 'react'
import { Col, Grid, Row, Statistic } from 'antd'
import { MemberReceivable } from '../../../../domain/entities/MemberReceivable'
// import { Member } from '../../../../domain/entities/Member'
import MembersReceivableTable from './MembersReceivableTable'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { ProCard } from '@ant-design/pro-components'
import { keyValueDates } from './utils'
// import moment from 'moment'
import { Expense } from '../../../../domain/entities/SystemSettings'
// import YearSelection from './components/YearSelection'
import YearSelection from './components/YearSelection'
import { getTeamMembers } from '../../../redux/team/team.action'
import { Team, TeamMember } from '../../../../domain/entities/Team'

export const maintenancePercentage = 0.1
interface MonthObjProp {
    sharesArray: any
    loansArray: any
    weight: number
    totalShares: number
    totalIncome: number
    data: MemberReceivable[]
    totalExpenses: number
    expenseArray: Expense[]
    totalWeightedShare: number
}
interface MonthsObjProp {
    [key: string]: MonthObjProp
}

export interface MemberReceivableReportSummary {
    totalShares: number
    totalIncome: number
    totalExpenses: number
    totalRemainingBalance: number
    totalUnpaidInterest: number
    totalWeightedShares: number
    totalPrincipalPaid: number
    overallLoan: number
}
const obj: MonthsObjProp = {}
keyValueDates.forEach((keyValueDate) => {
    obj[keyValueDate.label] = {
        weight: keyValueDate.value / 12,
        totalShares: 0,
        totalIncome: 0,
        data: [],
        sharesArray: [],
        loansArray: [],
        totalExpenses: 0,
        totalWeightedShare: 0,
        expenseArray: [],
    }
})
function MemberReceivableReport() {
    const {
        // shares,
        members,
        // expenses,
        // loans,
        // loansReady,
        // sharesReady,
        shareDividendFrequency,
        deductionFrequency,
        deductionFormula,
        systemData,
        currentYear,
        activeTeam,
    } = useAppSelector(
        (state) => ({
            members: state.team.currentTeamMembers,
            // expenses: state.systemConfig.expenses,
            // loans: state.loans.loans,
            // loansReady: state.loans.ready,
            // sharesReady: state.shares.ready,
            // membersReady: state.members.ready,
            shareDividendFrequency: state.systemConfig.shareDividendFrequency,
            deductionFrequency: state.systemConfig.deductionFrequency,
            deductionFormula: state.systemConfig.deductionFormula,
            systemData: state.team.selectedTeamData,
            currentYear: state.systemConfig.currentYear,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    // const [currentYear, setCurrentYear] = useState(moment().format('YYYY'))
    const { xs } = Grid.useBreakpoint()
    const [currentMonth] = useState(12)
    // const [totalIncome, setTotalIncome] = useState(0)
    // const [values, setValues] = useState<MonthsObjProp>(obj)
    // const [cashInHand, setCashInHand] = useState(0)
    const [currentData, setCurrentData] =
        useState<MemberReceivableReportSummary>({
            totalShares: 0,
            totalIncome: 0,
            totalExpenses: 0,
            totalRemainingBalance: 0,
            totalUnpaidInterest: 0,
            totalWeightedShares: 0,
            totalPrincipalPaid: 0,
            overallLoan: 0,
        })
    // const [totalDeduction, setTotalDeduction] = useState(0)
    // const [grossShare] = useState(0)
    // const [totalIncome] = useState(0)
    // const [totalPrincipal, setTotalPrincipal] = useState(0)
    // const [currentShares] = useState<Share[]>([])
    // const [currentLoans] = useState<Loan[]>([])
    const [membersReceivableBreakdown, setMembersReceivableBreakdown] =
        useState<MemberReceivable[]>([])

    const dispatch = useAppDispatch()
    // const handleMonthChange = (payload: number) => {
    //     setCurrentMonth(payload)
    // }
    // const handleYearChange = (payload: string) => {
    //     setCurrentYear(payload)
    // }

    useEffect(() => {
        // if (!membersReady) return
        const annualData: MemberReceivableReportSummary = {
            totalExpenses: 0,
            totalShares: 0,
            totalIncome: 0,
            totalRemainingBalance: 0,
            totalUnpaidInterest: 0,
            totalWeightedShares: 0,
            totalPrincipalPaid: 0,
            overallLoan: 0,
        }
        const sysData: Team = systemData
        if (
            sysData.memberShares[currentYear] &&
            sysData.memberShares[currentYear]['Annual']
        ) {
            annualData.totalShares = sysData.memberShares[currentYear]['Annual']
        }

        if (
            sysData.overallIncome[currentYear] &&
            sysData.overallIncome[currentYear]['Annual']
        ) {
            annualData.totalIncome =
                sysData.overallIncome[currentYear]['Annual']
        }

        if (
            sysData.remainingBalance[currentYear] &&
            sysData.remainingBalance[currentYear]['Annual']
        ) {
            annualData.totalRemainingBalance =
                sysData.remainingBalance[currentYear]['Annual']
        }

        if (
            sysData.overallUnpaidInterest[currentYear] &&
            sysData.overallUnpaidInterest[currentYear]['Annual']
        ) {
            annualData.totalUnpaidInterest =
                sysData.overallUnpaidInterest[currentYear]['Annual']
        }

        if (
            sysData.weightedMemberShares[currentYear] &&
            sysData.weightedMemberShares[currentYear]['Annual']
        ) {
            annualData.totalWeightedShares =
                sysData.weightedMemberShares[currentYear]['Annual']
        }

        if (
            sysData.overallPrincipal[currentYear] &&
            sysData.overallPrincipal[currentYear]['Annual']
        ) {
            annualData.totalPrincipalPaid =
                sysData.overallPrincipal[currentYear]['Annual']
        }

        if (
            sysData.overallLoan[currentYear] &&
            sysData.overallLoan[currentYear]['Annual']
        ) {
            annualData.overallLoan = sysData.overallLoan[currentYear]['Annual']
        }
        // annualData.overallLoan = sysData.overallLoan[currentYear]

        // setCashInHand({
        //     totalIncome: annualData.totalIncome,
        //     totalShares: annualData.totalShares,
        //     totalUnpaidInterest: annualData.totalUnpaidInterest,
        //     totalRemainingBalance: annualData.totalRemainingBalance
        // })
        // setCashInHand(
        //     annualData.totalIncome +
        //         annualData.totalShares -
        //         annualData.totalRemainingBalance -
        //         annualData.totalUnpaidInterest
        // )
        setCurrentData(annualData)
        const memberPayable: MemberReceivable[] = []
        members.forEach((member: TeamMember) => {
            if (!member.weightedMemberShare[currentYear]) {
                return
            }
            const annualWeightedAverage = parseFloat(
                member.weightedMemberShare[currentYear]['Annual'].toFixed(2)
            )
            const annualContribution = parseFloat(
                member.memberShare[currentYear]['Annual'].toFixed(2)
            )
            let percentage =
                annualWeightedAverage / annualData.totalWeightedShares || 0
            percentage = parseFloat(percentage.toFixed(2))
            const dividendByWeightedShare = parseFloat(
                Math.round(percentage * annualData.totalIncome).toFixed(2)
            )
            const gross = parseFloat(
                Math.round(
                    annualContribution + dividendByWeightedShare
                ).toFixed(2)
            )
            let totalDeductions = 0

            if (deductionFormula === 'equal') {
                totalDeductions = parseFloat(
                    Math.round(
                        annualData.totalExpenses / members.length
                    ).toFixed(2)
                )
            }
            if (deductionFormula === 'percentage') {
                totalDeductions = parseFloat(
                    Math.round(percentage * annualData.totalExpenses).toFixed(2)
                )
            }
            const net = parseFloat(
                Math.round(gross - totalDeductions).toFixed(2)
            )
            memberPayable.push({
                id: member.id,
                name: member.displayName as string,
                weightedContributions: annualWeightedAverage,
                contributions: member.memberShare[currentYear]['Annual'],
                percentage,
                dividendByWeightedShare,
                gross,
                totalDeductions,
                net,
                modifiedBy: member.modifiedBy,
                modified: member.modified,
                creation: member.creation,
                isRemoved: false,
            })
        })
        setMembersReceivableBreakdown(memberPayable)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [members, currentYear, deductionFrequency, deductionFormula])
    // console.log(totalIncome)
    // useEffect(() => {
    //     if (!sharesReady && !loansReady) return
    //     // const month = keyValueDates[12].label
    //     const annualData: any = {
    //         weight: 0,
    //         totalShares: 0,
    //         totalIncome: 0,
    //         data: [],
    //         sharesArray: [],
    //         loansArray: [],
    //         totalExpenses: 0,
    //         expenseArray: [],
    //         totalWeightedShare: 0,
    //         totalRemainingBalance: 0,
    //         totalUnpaidInterest: 0,
    //     }
    //     const sysData: SystemSettings = systemData
    //     annualData.totalWeightedShares =
    //         sysData.weightedMemberShares[currentYear]
    //     annualData.totalShares = sysData.memberShares[currentYear]
    //     let totalIncome = 0
    //     let totalRemainingBalance = 0
    //     let totalUnpaidInterest = 0
    //     const loansCopy = loans.filter((loan: Loan) => {
    //         // const monthOfLoan = moment.unix(loan.creation).format('MMMM')
    //         const yearOfLoan = moment.unix(loan.creation).format('YYYY')
    //         if (currentYear === yearOfLoan) {
    //             totalUnpaidInterest += loan.pendingInterest
    //             totalRemainingBalance += loan.remainingBalance
    //         }
    //         // if (month !== 'Annual') {
    //         //     return monthOfLoan === month && currentYear === yearOfLoan
    //         // }
    //         return currentYear === yearOfLoan
    //     })
    //     loansCopy.forEach((loan: Loan) => {
    //         totalIncome += loan.totalInterestPaid
    //     })
    //     annualData.totalIncome = totalIncome
    //     annualData.totalRemainingBalance = totalRemainingBalance
    //     annualData.totalUnpaidInterest = totalUnpaidInterest
    //
    //     let totalExpenses = 0
    //     const filteredExpenses = expenses.filter((expense: Expense) => {
    //         // const monthOfExpense = moment.unix(expense.creation).format('MMMM')
    //         const yearOfExpense = moment.unix(expense.creation).format('YYYY')
    //         // if (month !== 'Annual') {
    //         //     return monthOfExpense === month && currentYear === yearOfExpense
    //         // }
    //         return currentYear === yearOfExpense
    //     })
    //     filteredExpenses.forEach((expense: Expense) => {
    //         totalExpenses += expense.amount
    //     })
    //     annualData.totalExpenses = totalExpenses
    //
    //     console.log(annualData)
    // }, [sharesReady, loansReady, expenses])

    // useEffect(() => {
    //     const time = setTimeout(() => {
    //         if (!loansReady && !sharesReady && !membersReady) return
    //         const copyObj = {
    //             ...values,
    //         }
    //         shares.forEach((share: Share) => {
    //             const monthOfShare = moment.unix(share.creation).format('MMMM')
    //
    //             const yearOfShare = moment.unix(share.creation).format('YYYY')
    //             if (currentYear !== yearOfShare) return
    //             // if (month === 'Overall') {
    //             //     currentTotalMemberContribution += share.amount
    //             //     return true
    //             // }
    //             // if (month === monthOfShare || month === 'Overall') {
    //
    //             const existingShare = copyObj[monthOfShare].sharesArray.find(
    //                 (shr: Share) => shr.id === share.id
    //             )
    //             if (!existingShare) {
    //                 copyObj['Annual'].totalShares += share.amount
    //                 copyObj['Annual'].sharesArray.push(share)
    //                 copyObj[monthOfShare].totalShares += share.amount
    //                 copyObj[monthOfShare].sharesArray.push(share)
    //             }
    //             // }
    //             // currentTotalMemberContribution += share.amount
    //
    //             // return false
    //         })
    //         // copyObj[month].sharesArray = currentFilteredShares
    //         let totalRemainingBalance = 0
    //         let totalUnpaidInterest = 0
    //         loans.forEach((loan: Loan) => {
    //             const yearOfLoan = moment.unix(loan.creation).format('YYYY')
    //             if (yearOfLoan !== currentYear) return
    //             totalUnpaidInterest += loan.pendingInterest
    //             totalRemainingBalance += loan.remainingBalance
    //             // copyObj['Annual'].totalIncome += loan.totalInterestPaid
    //
    //             // let returnTrue = false
    //             loan.payments &&
    //                 loan.payments.forEach((loanPayment: LoanPayment) => {
    //                     const monthOfLoanPayment = moment
    //                         .unix(loanPayment.creation)
    //                         .format('MMMM')
    //
    //                     // remainingBalance = loanPayment.endingBalance
    //                     // if (month === monthOfLoanPayment || month === 'Overall') {
    //
    //                     const existingLoan = copyObj[
    //                         monthOfLoanPayment
    //                     ].loansArray.find(
    //                         (ln: Loan) => ln.id === loanPayment.id
    //                     )
    //                     if (!existingLoan) {
    //                         // copyObj['Annual'].totalIncome +=
    //                         //     loanPayment.interest -
    //                         //     loanPayment.paidPendingInterest
    //                         copyObj['Annual'].loansArray.push(loanPayment)
    //                         copyObj[monthOfLoanPayment].totalIncome +=
    //                             loanPayment.interest -
    //                             loanPayment.paidPendingInterest
    //                         copyObj[monthOfLoanPayment].loansArray.push(
    //                             loanPayment
    //                         )
    //                     }
    //                     // memberShare[loan.memberId].share += loanPayment.interest
    //
    //                     // returnTrue = true
    //                     // totalIncomePaid += loanPayment.interest
    //                     // totalPrincipalPaid += loanPayment.principal
    //                     // }
    //                 })
    //
    //             // return returnTrue
    //         })
    //         //     {
    //         //         share: number
    //         //         weightedShareAverage: number
    //         //         weightedPrincipalAverage: number
    //         //         // principal: number
    //         //     }
    //         // }
    //
    //         expenses.forEach((expense: Expense) => {
    //             const monthOfExpense = moment
    //                 .unix(expense.releaseDate)
    //                 .format('MMMM')
    //
    //             const existingExpense = copyObj[
    //                 monthOfExpense
    //             ].expenseArray.find((exp: Expense) => exp.id === expense.id)
    //             if (!existingExpense) {
    //                 copyObj['Annual'].totalExpenses += expense.amount
    //                 copyObj['Annual'].expenseArray.push(expense)
    //                 copyObj[monthOfExpense].totalExpenses += expense.amount
    //                 copyObj[monthOfExpense].expenseArray.push(expense)
    //             }
    //
    //             // if (monthOfExpense !== month) return
    //         })
    //         // copyObj['Annual'].totalIncome = 1975
    //         // copyObj[key].totalExpenses = totalExpenses
    //         const overallMemberDividend: any = {}
    //         const overAllMemberDeductions: any = {}
    //         const totalMemberWeightedShare: any = {}
    //         let overallMemberContributions: any = {}
    //         let overallMemberWeightedShare: number = 0
    //         const keys = Object.keys(copyObj)
    //         keys.forEach((key: string) => {
    //             const monthData = copyObj[key]
    //             const weightIdx = keyValueDates.findIndex(
    //                 (keyValueDate) => keyValueDate.label === key
    //             )
    //             const monthWeight = keyValueDates[weightIdx].value
    //
    //             const weights = monthWeight / 12
    //             const memberShares: any = {}
    //             const weightedMemberShare: {
    //                 [key: string]: number
    //             } = {}
    //             let totalWeightedMemberShare = 0
    //
    //             // let totalPrincipalPaidPerUser = 0
    //             monthData.sharesArray.forEach((share: Share) => {
    //                 // if (key !== 'Overall') {
    //                 if (!memberShares[share.memberId]) {
    //                     memberShares[share.memberId] = 0
    //                 }
    //                 memberShares[share.memberId] += share.amount
    //                 const weightedShare = share.amount * weights
    //                 if (!weightedMemberShare[share.memberId]) {
    //                     weightedMemberShare[share.memberId] = 0
    //                 }
    //                 weightedMemberShare[share.memberId] += weightedShare
    //                 totalWeightedMemberShare += weightedShare
    //                 // }
    //             })
    //             overallMemberWeightedShare += totalWeightedMemberShare
    //             // let totalExpenses = 0
    //             //
    //             // monthData.expenseArray.forEach((expense: Expense) => {
    //             //     totalExpenses += expense.amount
    //             //     // if (monthOfExpense !== month) return
    //             // })
    //             // copyObj[key].totalExpenses = totalExpenses
    //             const shareMemberKeys = Object.keys(weightedMemberShare)
    //
    //             const memberArr: any[] = []
    //             shareMemberKeys.forEach((shareMemberKey) => {
    //                 const memberData = members.find(
    //                     (member: Member) => member.id === shareMemberKey
    //                 )
    //                 if (key !== 'Annual') {
    //                     const sharePercentage =
    //                         weightedMemberShare[shareMemberKey] /
    //                         totalWeightedMemberShare
    //
    //                     const dividendByWeightedShare =
    //                         shareDividendFrequency === 'monthly'
    //                             ? sharePercentage * monthData.totalIncome
    //                             : 0
    //                     let totalDeductions = 0
    //                     if (deductionFrequency === 'monthly') {
    //                         if (deductionFormula === 'equal') {
    //                             totalDeductions =
    //                                 monthData.totalExpenses /
    //                                 shareMemberKeys.length
    //                         }
    //                         if (deductionFormula === 'percentage') {
    //                             totalDeductions =
    //                                 sharePercentage * monthData.totalExpenses
    //                         }
    //                     } else if (shareDividendFrequency === 'annually') {
    //                         totalDeductions = 0
    //                     }
    //                     if (!overallMemberDividend[shareMemberKey]) {
    //                         overallMemberDividend[shareMemberKey] = 0
    //                     }
    //                     if (!overAllMemberDeductions[shareMemberKey]) {
    //                         overAllMemberDeductions[shareMemberKey] = 0
    //                     }
    //
    //                     if (!totalMemberWeightedShare[shareMemberKey]) {
    //                         totalMemberWeightedShare[shareMemberKey] = 0
    //                     }
    //                     const contributions = memberShares[shareMemberKey]
    //
    //                     const weightedContributions =
    //                         weightedMemberShare[shareMemberKey]
    //                     totalMemberWeightedShare[shareMemberKey] +=
    //                         weightedContributions
    //                     overallMemberDividend[shareMemberKey] +=
    //                         dividendByWeightedShare
    //                     overAllMemberDeductions[shareMemberKey] +=
    //                         totalDeductions
    //                     overallMemberContributions[shareMemberKey] +=
    //                         contributions
    //                     const gross = contributions + dividendByWeightedShare
    //                     const net = gross - totalDeductions
    //                     const payload = {
    //                         ...memberData,
    //                         percentage: sharePercentage,
    //                         contributions,
    //                         weightedContributions,
    //                         dividendByWeightedShare,
    //                         gross,
    //                         totalDeductions,
    //                         net,
    //                     }
    //                     memberArr.push(payload)
    //                 } else {
    //                     let totalIncome = 0
    //                     loans.forEach((loan: Loan) => {
    //                         const yearOfLoan = moment
    //                             .unix(loan.creation)
    //                             .format('YYYY')
    //                         if (yearOfLoan !== currentYear) return
    //                         totalIncome += loan.totalInterestPaid
    //                     })
    //                     monthData.totalIncome = totalIncome
    //                     const contributions = memberShares[shareMemberKey]
    //                     const weightedContributions =
    //                         totalMemberWeightedShare[shareMemberKey]
    //                     let totalDeductions =
    //                         overAllMemberDeductions[shareMemberKey]
    //                     const percentage =
    //                         weightedContributions / overallMemberWeightedShare
    //                     let dividendByWeightedShare =
    //                         percentage * monthData.totalIncome
    //                     if (shareDividendFrequency === 'monthly') {
    //                         dividendByWeightedShare =
    //                             overallMemberDividend[shareMemberKey]
    //                     }
    //                     if (deductionFrequency === 'annually') {
    //                         if (deductionFormula === 'equal') {
    //                             totalDeductions =
    //                                 monthData.totalExpenses / members.length
    //                         }
    //                         if (deductionFormula === 'percentage') {
    //                             totalDeductions =
    //                                 percentage * monthData.totalExpenses
    //                         }
    //                     }
    //
    //                     const grss = contributions + dividendByWeightedShare
    //
    //                     const payload = {
    //                         ...memberData,
    //                         percentage: percentage,
    //                         contributions,
    //                         weightedContributions,
    //                         dividendByWeightedShare,
    //                         gross: grss,
    //                         totalDeductions,
    //                         net: grss - totalDeductions,
    //                     }
    //                     memberArr.push(payload)
    //                 }
    //             })
    //             copyObj[key].data = memberArr
    //             // monthData.loansArray.forEach((loan: Loan) => {
    //             //     loan.payments.forEach((loanPayment: LoanPayment) => {
    //             //         memberShare[loan.id]
    //             //         totalPrincipalPaidPerUser += loanPayment.interest
    //             //     })
    //             // })
    //         })
    //         // copyObj[month].loansArray = currentFilteredLoans
    //         // const memberKeys = Object.keys(overal-
    //         // const { sharesArray, loansArray } = copyObj['Overall']
    //         const totalCash = {
    //             totalIncome: copyObj['Annual'].totalIncome,
    //             totalShares: copyObj['Annual'].totalShares,
    //             totalRemainingBalance,
    //             totalUnpaidInterest,
    //         }
    //         setCashInHand(totalCash)
    //         setValues(copyObj)
    //         const month = keyValueDates[currentMonth].label
    //         setCurrentData(copyObj[month])
    //         setReady(true)
    //     }, 500)
    //     return () => clearTimeout(time)
    //     // setCurrentData({
    //     //     ...currentData,
    //     //     totalIncome: totalIncomePaid,
    //     // })
    //     // setTotalPrincipal(totalPrincipalPaid)
    // }, [
    //     loansReady,
    //     sharesReady,
    //     membersReady,
    //     shareDividendFrequency,
    //     deductionFrequency,
    //     deductionFormula,
    // ])

    useEffect(() => {
        if (!activeTeam) return
        dispatch(
            getTeamMembers({
                activeTeam,
                currentYear,
                pageName: 'Receivable',
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam, currentYear])

    // useEffect(() => {
    //     const obj: any = {}
    //
    //     keyValueDates.forEach((keyValueDate) => {
    //         obj[keyValueDate.label] = {
    //             weight: keyValueDate.value / 12,
    //             totalShares: 0,
    //             totalIncome: 0,
    //         }
    //     })
    //     setValues(obj)
    // }, [])
    return (
        <div className="page-layout">
            <YearSelection />
            <Row justify={xs ? 'start' : 'space-evenly'}>
                <Col xs={12} md={6}>
                    <ProCard
                        hoverable
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bordered
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Income"
                            value={currentData.totalIncome}
                            prefix="+₱"
                            precision={2}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                                color: '#3f8600',
                            }}
                        />
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        hoverable
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bordered
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Contribution"
                            value={currentData.totalShares}
                            prefix="₱"
                            precision={2}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                        />
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        hoverable
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bordered
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Weighted Contribution"
                            value={currentData.totalWeightedShares}
                            prefix="₱"
                            precision={2}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                        />
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        hoverable
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bordered
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Expenses"
                            value={currentData.totalExpenses}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                                color: '#cf1322',
                            }}
                            prefix="-₱"
                            precision={2}
                        />
                    </ProCard>
                </Col>
            </Row>
            <br />
            <MembersReceivableTable
                currentMonth={keyValueDates[currentMonth].label}
                data={membersReceivableBreakdown}
                shareDividendFrequency={shareDividendFrequency}
            />
        </div>
    )
}

export default MemberReceivableReport
