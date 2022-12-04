import { ProCard } from '@ant-design/pro-components'
import { useEffect, useState } from 'react'
import { Loan } from '../../../../domain/entities/Loan'
import { getAllMemberLoans } from '../../../redux/loans/loans.slice'
import { Col, Grid, Row, Statistic, Tooltip } from 'antd'
import LoanTable from './components/LoanTable'
import ViewLoanPayments from '../../Member/loans/ViewLoanPayments'
import { useAppDispatch, useAppSelector } from '../../../store'
import ApplyLoan from '../../Member/loans/ApplyLoan'
import { MemberReceivableReportSummary } from '../MembersReceivableReport/MembersReceivableReport'
import { shallowEqual } from 'react-redux'
// import { getSystemConfig } from '../../../redux/system.slice'
import moment from 'moment'
import YearSelection from '../MembersReceivableReport/components/YearSelection'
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
    const [interestPaidPerUser, setInterestPaidPerUser] = useState(0)
    const [loanAmount, setLoanAmount] = useState(0)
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
    const [cashInHand, setCashInHand] = useState(0)
    const [filteredLoans, setFilteredLoans] = useState<Loan[]>([])
    const { xs } = Grid.useBreakpoint()

    const dispatch = useAppDispatch()

    useEffect(() => {
        setFilteredLoans(
            loans.filter((loan: Loan) => {
                const loanYear = moment.unix(loan.creation).format('YYYY')
                if (loanYear === currentYear) return true

                return false
            })
        )
    }, [loans, currentYear])

    useEffect(() => {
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

        setInterestPaidPerUser(annualData.totalIncome)
        setLoanAmount(annualData.overallLoan)
        setCashInHand(
            annualData.totalIncome +
                annualData.totalShares -
                annualData.totalRemainingBalance -
                annualData.totalUnpaidInterest
        )
        setCurrentData(annualData)
    }, [systemData, currentYear])

    useEffect(() => {
        if (!activeTeam) return
        dispatch(getAllMemberLoans(activeTeam))
        // dispatch(getTeamMembers(activeTeam))
        // dispatch(getSystemConfig())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    return (
        <div className="page-layout">
            <ApplyLoan />
            <ViewLoanPayments />

            <YearSelection />
            <Row
                className="divider-section"
                justify={xs ? 'start' : 'space-evenly'}
            >
                <Col xs={12} md={6}>
                    <ProCard
                        hoverable
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                            backgroundColor: 'transparent',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Tooltip
                            placement={'rightTop'}
                            title={
                                <table cellPadding={'5px 10px'}>
                                    <tbody>
                                        <tr>
                                            <td>income</td>
                                            <td align={'right'}>
                                                <Statistic
                                                    value={currentData.totalIncome.toFixed(
                                                        2
                                                    )}
                                                    prefix={'₱'}
                                                    prefixCls={'₱'}
                                                    precision={2}
                                                />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>contributions</td>
                                            <td align={'right'}>
                                                <Statistic
                                                    value={currentData.totalShares.toFixed(
                                                        2
                                                    )}
                                                    prefix={'₱'}
                                                    prefixCls={'₱'}
                                                />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>remaining balance</td>
                                            <td align={'right'}>
                                                <Statistic
                                                    value={currentData.totalRemainingBalance.toFixed(
                                                        2
                                                    )}
                                                    prefix={'₱'}
                                                    prefixCls={'₱'}
                                                    precision={2}
                                                />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>unpaid interest</td>
                                            <td align={'right'}>
                                                <Statistic
                                                    value={currentData.totalUnpaidInterest.toFixed(
                                                        2
                                                    )}
                                                    prefix={'₱'}
                                                    prefixCls={'₱'}
                                                    precision={2}
                                                />
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            }
                        >
                            <Statistic
                                title="Cash in Hand"
                                valueStyle={{
                                    fontSize: xs ? 16 : undefined,
                                }}
                                value={cashInHand.toFixed(2)}
                                prefix="₱"
                                precision={2}
                            />
                        </Tooltip>
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        style={{
                            borderRadius: 0,
                            height: '100%',

                            backgroundColor: 'transparent',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Interest Paid"
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            value={interestPaidPerUser}
                            prefix="₱"
                            precision={2}
                        />
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        style={{
                            backgroundColor: 'transparent',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Principal Paid"
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            value={currentData.totalPrincipalPaid}
                            prefix="₱"
                            precision={2}
                        />
                    </ProCard>
                </Col>
                <Col xs={12} md={6}>
                    <ProCard
                        style={{
                            backgroundColor: 'transparent',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                    >
                        <Statistic
                            title="Loan Amount"
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            value={loanAmount}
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
