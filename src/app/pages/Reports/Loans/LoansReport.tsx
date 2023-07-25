import { ProCard } from '@ant-design/pro-components'
import { useEffect, useState } from 'react'
import { Loan } from '../../../../domain/entities/Loan'
import { updateLoanState } from '../../../redux/loans/loans.slice'
import { Col, Grid, Row, Statistic, Typography } from 'antd'
import LoanTable from './components/LoanTable'
import ViewLoanPayments from '../../Member/loans/ViewLoanPayments'
import { useAppDispatch, useAppSelector } from '../../../store'
import ApplyLoan from '../../Member/loans/ApplyLoan'
import { MemberReceivableReportSummary } from '../MembersReceivableReport/MembersReceivableReport'
import { shallowEqual } from 'react-redux'
// import { getSystemConfig } from '../../../redux/system.slice'
// import moment from 'moment'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../../../boot'
// import { getTeamMembers } from '../../../redux/team/team.action'

export interface MemberLoan extends Loan {
    name: string
    remainingBalance: number
}

function LoansReport() {
    const { loans, systemData, activeTeam, currentYear } = useAppSelector(
        (state) => ({
            loans: state.loans.loans,
            systemData: state.team.selectedTeamData,
            currentYear: state.systemConfig.currentYear,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const [, setLoanAmount] = useState(0)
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
            totalPaymentsReceived: 0,
        })
    const [filteredLoans, setFilteredLoans] = useState<Loan[]>([])
    const { xs } = Grid.useBreakpoint()

    const dispatch = useAppDispatch()

    useEffect(() => {
        setFilteredLoans(loans)
    }, [loans])

    useEffect(() => {
        if (systemData.financialPerformance) return
        const sysData = systemData
        const annualData: MemberReceivableReportSummary = {
            totalExpenses: 0,
            totalShares: 0,
            totalIncome: 0,
            totalRemainingBalance: 0,
            totalUnpaidInterest: 0,
            totalWeightedShares: 0,
            totalPrincipalPaid: 0,
            overallLoan: 0,
            totalPaymentsReceived: 0,
        }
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

        setLoanAmount(annualData.overallLoan)
        setCurrentData(annualData)
    }, [systemData, currentYear])

    // useEffect(() => {
    //     if (!activeTeam) return
    //     dispatch(getAllMemberLoans(activeTeam))
    //     // dispatch(getTeamMembers(activeTeam))
    //     // dispatch(getSystemConfig())
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [activeTeam])

    useEffect(() => {
        if (!activeTeam) return
        // dispatch(getTeamSavings(activeTeam))
        const ref = collection(db, 'loans')
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )
        const unsub = onSnapshot(q, (doc) => {
            const data = doc.docs.map((docSnap) => ({
                ...docSnap.data(),
                id: docSnap.id,
            }))
            const uniqueObjects = data.filter(
                (obj, index, self) =>
                    index === self.findIndex((o) => o.id === obj.id)
            )
            dispatch(
                updateLoanState({
                    name: 'loans',
                    value: uniqueObjects,
                })
            )
        })

        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    useEffect(() => {
        if (!systemData.financialPerformance) return

        const annualData = {
            totalExpenses: systemData?.financialPerformance?.totalExpense || 0,
            totalShares: systemData?.financialPerformance?.memberShares || 0,
            totalIncome: systemData?.financialPerformance?.overallIncome || 0,
            totalRemainingBalance:
                systemData?.financialPerformance?.remainingBalance || 0,
            totalUnpaidInterest:
                systemData?.financialPerformance?.overallUnpaidInterest || 0,
            totalWeightedShares: 0,
            totalPrincipalPaid:
                systemData?.financialPerformance?.overallPrincipal || 0,
            overallLoan: systemData?.financialPerformance?.overallLoan || 0,
            totalPaymentsReceived:
                systemData?.financialPerformance?.totalPaymentsReceived || 0,
        }

        setCurrentData(annualData)
    }, [systemData])
    return (
        <div className="page-layout">
            <ApplyLoan />
            <ViewLoanPayments />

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
                            title={
                                <Typography.Title level={5}>
                                    Total Revenue
                                </Typography.Title>
                            }
                            value={currentData.totalPaymentsReceived}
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
                        <Statistic
                            title={
                                <Typography.Title level={5}>
                                    Net Income
                                </Typography.Title>
                            }
                            value={
                                currentData.totalIncome -
                                currentData.totalExpenses
                            }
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
                            title={
                                <Typography.Title level={5}>
                                    Unpaid Interest
                                </Typography.Title>
                            }
                            value={currentData.totalUnpaidInterest}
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
                        <Statistic
                            title={
                                <Typography.Title level={5}>
                                    Loans Disbursed
                                </Typography.Title>
                            }
                            value={currentData.overallLoan}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            prefix="₱"
                            precision={2}
                        />
                    </ProCard>
                </Col>
            </Row>

            {/* </ProCard.Group> */}

            <LoanTable dataSource={filteredLoans} />
        </div>
    )
}

export default LoansReport
