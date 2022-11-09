import moment from 'moment'
import { ProColumns } from '@ant-design/pro-components'
import { getAllMemberLoans } from '../../../../redux/loans/loans.slice'
import { Loan, LoanPayment } from '../../../../../domain/entities/Loan'
import { MemberLoan } from '../LoansReport'
import { Statistic, Typography } from 'antd'
import React from 'react'
// import { getMember } from '../../../../redux/members/members.slice'

export const memberReportColumns: ProColumns<MemberLoan>[] = [
    {
        dataIndex: 'index',
        valueType: 'indexBorder',
        align: 'center',
    },

    {
        title: 'Application Date',
        dataIndex: 'creation',
        defaultSortOrder: 'descend',
        sorter: {
            compare: (a: any, b: any) => b.creation - a.creation,
        },
        search: false,

        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            const newText = moment.unix(text).format('MMM DD, YYYY')
            return newText
        },
    },
    {
        title: 'Member',
        dataIndex: 'name',
        align: 'center',
        sorter: {
            compare: (a: MemberLoan, b: MemberLoan) =>
                b.name.localeCompare(a.name),
        },
    },
    {
        title: 'Loan Amount',
        dataIndex: 'amount',
        search: false,
        sorter: {
            compare: (a: any, b: any) => b.amount - a.amount,
        },
        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            return (
                <Statistic
                    value={text}
                    prefix={<Typography.Text>₱</Typography.Text>}
                    prefixCls={'₱'}
                    precision={2}
                />
            )
        },
    },
    {
        title: 'Remaining Balance',
        dataIndex: 'remainingBalance',
        search: false,

        sorter: {
            compare: (a: any, b: any) =>
                b.remainingBalance - a.remainingBalance,
        },
        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            return (
                text && (
                    <Statistic
                        value={text}
                        prefix={<Typography.Text>₱</Typography.Text>}
                        prefixCls={'₱'}
                        precision={2}
                    />
                )
            )
        },
    },
    {
        title: 'Monthly Dues',
        dataIndex: 'monthlyPayment',
        sorter: {
            compare: (a: any, b: any) => b.monthlyPayment - a.monthlyPayment,
        },
        search: false,

        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            return (
                <Statistic
                    value={text}
                    prefix={<Typography.Text>₱</Typography.Text>}
                    prefixCls={'₱'}
                    precision={2}
                />
            )
        },
    },
    // {
    // title: 'Principal Paid',
    // dataIndex: 'totalPrincipalPaid',
    // align: 'right',
    // sorter: {
    //     compare: (a: any, b: any) =>
    //         a.totalPrincipalPaid - b.totalPrincipalPaid,
    // },
    //
    // renderText: (
    //     text: any
    //     // record: MemberReceivable,
    //     // index: number,
    //     // action: ProCoreActionType
    // ) => {
    //     return text && `₱${text.toFixed(2)}`
    // },
    // },
]

export const getOverallMemberInterestAndCapital = () => {
    // const resp: any = getAllMemberLoans()
    const resp: any[] = []
    let totalInterestPaidPerUser = 0
    let totalPrincipalPaidPerUser = 0
    resp.forEach((loan: Loan) => {
        // const filteredPayments = []
        // let remainingBalance = loan.amount
        if (loan.payments.length) {
            loan.payments.forEach((loanPayment: LoanPayment) => {
                // remainingBalance = loanPayment.endingBalance
                totalInterestPaidPerUser += loanPayment.interest
                totalPrincipalPaidPerUser += loanPayment.principal
            })
        }
    })
    return {
        totalInterestPaidPerUser,
        totalPrincipalPaidPerUser,
    }
}

// const getOverallMemberCapital = () => {
//     const resp: any = getAllMemberLoans()
//     // let totalInterestPaidPerUser = 0
//     let totalPrincipalPaidPerUser = 0
//     resp.forEach((loan: Loan) => {
//         // const filteredPayments = []
//         // let remainingBalance = loan.amount
//         if (loan.payments.length) {
//             loan.payments.forEach((loanPayment: LoanPayment) => {
//                 // remainingBalance = loanPayment.endingBalance
//                 // totalInterestPaidPerUser += loanPayment.interest
//                 totalPrincipalPaidPerUser += loanPayment.principal
//             })
//         }
//     })
//     return totalPrincipalPaidPerUser
// }
