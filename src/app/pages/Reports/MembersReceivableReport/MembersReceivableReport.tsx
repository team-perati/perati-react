import './index.css'
import React, { useEffect, useState } from 'react'
import { Col, Grid, Row, Statistic, Tooltip, Typography } from 'antd'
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
        if (systemData.financialPerformance) return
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
            const annualWeightedAverage =
                member.weightedMemberShare[currentYear]['Annual']
            const annualContribution = member.memberShare[currentYear]['Annual']
            let percentage =
                annualWeightedAverage / annualData.totalWeightedShares || 0
            const dividendByWeightedShare = percentage * annualData.totalIncome
            const gross = annualContribution + dividendByWeightedShare
            let totalDeductions = 0

            if (deductionFormula === 'equal') {
                totalDeductions = annualData.totalExpenses / members.length
            }
            if (deductionFormula === 'percentage') {
                totalDeductions = percentage * annualData.totalExpenses
            }
            const net = gross - totalDeductions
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
    const [cashInHand, setCashInHand] = useState(0)

    useEffect(() => {
        if (!systemData.financialPerformance) return


        const annualData = {
            totalExpenses: systemData.financialPerformance.totalExpense || 0,
            totalShares: systemData.financialPerformance.memberShares || 0,
            totalIncome: systemData.financialPerformance.overallIncome || 0,
            totalRemainingBalance: systemData.financialPerformance.remainingBalance || 0,
            totalUnpaidInterest: systemData.financialPerformance.overallUnpaidInterest || 0,
            totalWeightedShares: 0,
            totalPrincipalPaid: systemData.financialPerformance.overallPrincipal || 0,
            overallLoan: systemData.financialPerformance.overallLoan || 0,
        }

        setCashInHand(
            annualData.totalIncome +
            annualData.totalShares -
            annualData.totalRemainingBalance -
            annualData.totalUnpaidInterest
        )
        setCurrentData(annualData)
    }, [systemData])
    return (
        <div className="page-layout">
            <YearSelection />
            <Row
                className="divider-section"
                justify={xs ? 'start' : 'space-evenly'}
            >

                <Col xs={12} md={6}>

                    <ProCard
                        hoverable
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title={<Typography.Title level={5}>Total Revenue</Typography.Title>}
                            value={currentData.totalIncome}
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
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Tooltip>
                            <Statistic
                                title={<Typography.Title level={5}>Net Income</Typography.Title>}
                                value={currentData.totalIncome - currentData.totalExpenses}
                                prefix="+₱"
                                precision={2}
                                valueStyle={{
                                    fontSize: xs ? 16 : undefined,
                                    color: '#3f8600',
                                }}
                            />
                        </Tooltip>
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        hoverable
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title={<Typography.Title level={5}>Capital Contributions</Typography.Title>}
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
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Tooltip overlay={<div style={{ minWidth: 240 }}>

                            <Row justify='space-between'>
                                <Col>Cash In Hand:{" "} </Col>
                                <Col>₱{cashInHand.toFixed(2)}</Col>
                            </Row>
                            <Row justify='space-between'>
                                <Col>Total Loan Balance:{" "} </Col>
                                <Col>₱{currentData.totalRemainingBalance.toFixed(2)}</Col>
                            </Row>

                            <Row justify='space-between'>
                                <Col>Total Unpaid Loan Interest: {" "}</Col>
                                <Col>₱{currentData.totalUnpaidInterest.toFixed(2)}</Col>
                            </Row>

                        </div>}>
                            <Statistic
                                title={<Typography.Title level={5}>Total Assets</Typography.Title>}
                                value={currentData.totalRemainingBalance +
                                    currentData.totalUnpaidInterest +
                                    cashInHand}
                                valueStyle={{
                                    fontSize: xs ? 16 : undefined,
                                }}
                                prefix="₱"
                                precision={2}
                            />
                        </Tooltip>
                    </ProCard>
                </Col>

            </Row>
            <MembersReceivableTable
                currentMonth={keyValueDates[currentMonth].label}
                data={membersReceivableBreakdown}
                shareDividendFrequency={shareDividendFrequency}
            />
        </div>
    )
}

export default MemberReceivableReport
