import { ProCard } from '@ant-design/pro-components'
import React, { useEffect, useState } from 'react'
import { Loan } from '../../../../domain/entities/Loan'
import { getAllMemberLoans } from '../../../redux/loans/loans.slice'
import { Statistic, Tooltip } from 'antd'
import LoanTable from './components/LoanTable'
import ViewLoanPayments from '../../Member/loans/ViewLoanPayments'
import { useAppDispatch, useAppSelector } from '../../../store'
import ApplyLoan from '../../Member/loans/ApplyLoan'
import { MemberReceivableReportSummary } from '../MembersReceivableReport/MembersReceivableReport'
import { SystemSettings } from '../../../../domain/entities/SystemSettings'
import { shallowEqual } from 'react-redux'
// import { getSystemConfig } from '../../../redux/system.slice'
import moment from 'moment'
import YearSelection from '../MembersReceivableReport/components/YearSelection'

export interface MemberLoan extends Loan {
    name: string
    remainingBalance: number
}

const { Divider } = ProCard
function LoansReport() {
    const { loans, systemData, activeTeam } = useAppSelector(
        (state) => ({
            loans: state.loans.loans,
            systemData: state.systemConfig,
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
        })
    const [cashInHand, setCashInHand] = useState(0)
    const [filteredLoans, setFilteredLoans] = useState<Loan[]>([])
    const dispatch = useAppDispatch()

    useEffect(() => {
        setFilteredLoans(
            loans.filter((loan: Loan) => {
                const loanYear = moment.unix(loan.creation).format('YYYY')
                if (loanYear === systemData.currentYear) return true

                return false
            })
        )
    }, [loans, systemData.currentYear])

    useEffect(() => {
        const sysData: SystemSettings = systemData
        const currentYear = sysData.currentYear
        const annualData: MemberReceivableReportSummary = {
            totalExpenses: 0,
            totalShares: sysData.memberShares[currentYear] || 0,
            totalIncome: sysData.overallIncome[currentYear] || 0,
            totalRemainingBalance: sysData.remainingBalance[currentYear] || 0,
            totalUnpaidInterest:
                sysData.overallUnpaidInterest[currentYear] || 0,
            totalWeightedShares: sysData.weightedMemberShares[currentYear] || 0,
            totalPrincipalPaid: sysData.overallPrincipal[currentYear] || 0,
        }
        annualData.totalWeightedShares =
            sysData.weightedMemberShares[currentYear] || 0

        setInterestPaidPerUser(annualData.totalIncome)
        setLoanAmount(sysData.overallLoan[currentYear])
        setCashInHand(
            annualData.totalIncome +
                annualData.totalShares -
                annualData.totalRemainingBalance -
                annualData.totalUnpaidInterest
        )
        setCurrentData(annualData)
    }, [systemData])

    useEffect(() => {
        dispatch(getAllMemberLoans(activeTeam))
        // dispatch(getSystemConfig())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    return (
        <div className="page-layout">
            <ApplyLoan />
            <ViewLoanPayments />

            <YearSelection />
            <ProCard.Group bordered>
                <ProCard
                    hoverable
                    style={{
                        cursor: 'default',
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
                            value={cashInHand.toFixed(2)}
                            prefix="₱"
                            precision={2}
                        />
                    </Tooltip>
                </ProCard>
                <Divider type={'vertical'} />
                <ProCard>
                    <Statistic
                        title="Interest Paid"
                        value={interestPaidPerUser}
                        prefix="₱"
                        precision={2}
                    />
                </ProCard>
                <Divider type={'vertical'} />
                <ProCard>
                    <Statistic
                        title="Principal Paid"
                        value={currentData.totalPrincipalPaid}
                        prefix="₱"
                        precision={2}
                    />
                </ProCard>
                <Divider type={'vertical'} />
                <ProCard>
                    <Statistic
                        title="Loan Amount"
                        value={loanAmount}
                        prefix="₱"
                        precision={2}
                    />
                </ProCard>
            </ProCard.Group>

            <LoanTable dataSource={filteredLoans} />
        </div>
    )
}

export default LoansReport
