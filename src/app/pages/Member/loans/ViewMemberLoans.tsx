import React, { useEffect, useState } from 'react'
import { getMemberLoans } from '../../../redux/loans/loans.slice'
import { useAppDispatch, useAppSelector } from '../../../store'
import { useParams } from 'react-router-dom'
import { getMember } from '../../../redux/members/members.slice'
import { message, Spin } from 'antd'
import ViewLoanPayments from './ViewLoanPayments'
// import PreviewLoanAmortizationSchedule from './PreviewLoanAmortizationSchedule'
import LoanTable from '../../Reports/Loans/components/LoanTable'
import { shallowEqual } from 'react-redux'

function ViewMemberLoans() {
    const dispatch = useAppDispatch()
    const { memberId } = useParams()
    const { memberLoans, activeTeam } = useAppSelector(
        (state) => ({
            memberLoans: state.loans.memberLoans,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const [member, setMember] = useState<any>(undefined)
    // const [toPreview, setToPreview] = useState({
    //     show: false,
    //     data: undefined,
    // })

    // const handleRowClick = (event: any, record: Loan, idx: number) => {
    //     console.log(event, record, idx)
    // }

    // const handleSearch = (e: string) => {
    //     setToSearch(e)
    // }
    //
    // const handleClickView = (row: Loan) => {
    //     const member = getMember(row.memberId)
    //     if (!member) return
    //     dispatch(
    //         updateLoanState({
    //             name: 'memberLoanData',
    //             value: {
    //                 memberId: row.memberId,
    //                 id: row.id,
    //                 name: member.name,
    //                 showLoanStatus: true,
    //             },
    //         })
    //     )
    // }
    //
    // const handleViewSchedule = (row: Loan) => {
    //     setToPreview({
    //         data: row,
    //         show: true,
    //     })
    // }

    // const handleCloseViewSchedule = () => {
    //     setToPreview({
    //         data: undefined,
    //         show: false,
    //     })
    // }

    useEffect(() => {
        if (!memberId) return
        if (!activeTeam) return
        dispatch(getMemberLoans({ memberId, partnerCode: activeTeam }))
        const memberData = getMember(memberId)
        if (memberData) {
            setMember(memberData)
        } else {
            message.error('Error getting member. Please try again')
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [memberId, activeTeam])

    // useEffect(() => {
    //     // const lns = memberLoans.map((loan: Loan) => {
    //     //     let payments = loan.payments
    //     //     let remainingBalance = loan.amount
    //     //     let totalInterestPaid = 0
    //     //     let totalPrincipalPaid = 0
    //     //
    //     //     if (payments.length > 0) {
    //     //         payments.forEach((payment: LoanPayment) => {
    //     //             remainingBalance = payment.endingBalance
    //     //             totalInterestPaid += payment.interest
    //     //             totalPrincipalPaid += payment.principal
    //     //         })
    //     //     }
    //     //     return {
    //     //         ...loan,
    //     //         remainingBalance,
    //     //         totalInterestPaid,
    //     //         totalPrincipalPaid,
    //     //     }
    //     // })
    //     setValues(memberLoans)
    // }, [memberLoans])

    // useEffect(() => {
    //     let timeout: any
    //     if (toSearch) {
    //         timeout = setTimeout(() => {
    //             const filtered = [...values].filter((loan: Loan) => {
    //                 return loan.amount.toString().includes(toSearch)
    //             })
    //             setFilteredMembers(filtered)
    //         }, 100)
    //     } else {
    //         setFilteredMembers(values)
    //     }
    //     return () => {
    //         timeout && clearTimeout(timeout)
    //     }
    // }, [values, toSearch])
    console.log(memberLoans)
    return member ? (
        <div>
            {/*{toPreview.show && (*/}
            {/*    <PreviewLoanAmortizationSchedule*/}
            {/*        handleClose={handleCloseViewSchedule}*/}
            {/*        data={toPreview.data}*/}
            {/*    />*/}
            {/*)}*/}
            <ViewLoanPayments />
            <LoanTable
                dataSource={memberLoans}
                headerTitle={`${member && member.name}'s Loan History`}
                noName
                isDefault={member.id === 'default'}
            />
        </div>
    ) : (
        <Spin />
    )
}

export default ViewMemberLoans
