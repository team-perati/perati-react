import React, { useEffect, useState } from 'react'
import { loanPayments } from '../utils'
import { Button, message, Modal, Tooltip } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Loan, LoanPayment } from '../../../../../domain/entities/Loan'
import UpdateLoanPayment, { MemberLoanData } from './UpdateLoanPayment'
import // getAllMemberLoans,
// removeLoanPayment,
'../../../../redux/loans/loans.slice'
import { useAppDispatch, useAppSelector } from '../../../../store'
import Table from '../../../../components/Table'
import { getSystemConfig } from '../../../../redux/system.slice'
import { shallowEqual } from 'react-redux'

function LoanPaymentTable({
    data,
    loanData,
    handleCancel,
    onSuccess,
}: {
    data: LoanPayment[]
    loanData: Loan
    handleCancel: () => void
    onSuccess: () => void
}) {
    const dispatch = useAppDispatch()
    const activeTeam = useAppSelector(
        (state) => state.auth.user.activeTeam,
        shallowEqual
    )
    const newPayments = [...data]
    const [payments, setPayments] = useState(data)
    const prevPayment = newPayments.pop()
    const newData: MemberLoanData = {
        ...loanData,
        payments: newPayments,
        prevPayment: prevPayment as LoanPayment,
        name: '',
    }
    const [payLoanData, setPayLoanData] = useState<any>({
        show: false,
    })

    const getSystemData = () => {
        dispatch(getSystemConfig())
    }
    const handleEditLoanPayment = (row: LoanPayment) => {
        setPayLoanData({
            ...row,
            show: true,
        })
    }
    const handleDeleteLoanPayment = (row: LoanPayment) => {
        // dispatch(
        //     removeLoanPayment({
        //         loanId: loanData.id,
        //         paymentId: row.id,
        //     })
        // )
        const payments = [...loanData.payments]
        const idx = payments.findIndex((payment) => payment.id === row.id)
        if (idx >= 0) {
            payments.splice(idx, 1)
            setPayments(payments)
            message.success('Successfully removed loan payment')
            getSystemData()
        }
        // }
    }
    const handleCloseEditLoan = () => {
        setPayLoanData({
            show: false,
        })
    }

    const handlePaySuccess = () => {
        // dispatch(getAllMemberLoans(activeTeam))
        onSuccess()
        handleCancel()
    }

    useEffect(() => {
        setPayments(data)
    }, [data])

    return (
        <>
            {payLoanData.show && (
                <UpdateLoanPayment
                    data={newData}
                    onCancel={handleCloseEditLoan}
                    handleSuccess={handlePaySuccess}
                />
            )}
            <Table
                dataSource={payments}
                columns={[
                    ...loanPayments,
                    {
                        title: 'Actions',
                        key: 'option',
                        valueType: 'option',
                        hideInTable: data.length === 1,
                        render: (_, row, idx) => {
                            if (
                                row.modifiedBy === 'system' ||
                                row.modifiedBy === 'automated' ||
                                idx !== data.length - 1
                            )
                                return null
                            //     return [
                            //         <Tooltip
                            //             title={'Delete loan payment'}
                            //             key={'pay-loan'}
                            //             placement={'topLeft'}
                            //         >
                            //             <DeleteOutlined
                            //                 style={{ color: 'red' }}
                            //                 onClick={() => {
                            //                     const title =
                            //                         'Are you sure to delete this payment?'
                            //
                            //                     Modal.confirm({
                            //                         centered: true,
                            //                         title,
                            //                         onOk: () =>
                            //                             handleDeleteLoanPayment(
                            //                                 row
                            //                             ),
                            //                         autoFocusButton: 'cancel',
                            //                     })
                            //                 }}
                            //             />
                            //         </Tooltip>,
                            //     ]
                            // }
                            return [
                                <Tooltip
                                    title={'Update loan payment'}
                                    key={'edit-loan-payment'}
                                    placement={'topLeft'}
                                >
                                    <Button
                                        type="link"
                                        onClick={() =>
                                            handleEditLoanPayment(row)
                                        }
                                    >
                                        <EditOutlined />
                                    </Button>
                                </Tooltip>,
                                <Tooltip
                                    title={'Delete loan payment'}
                                    key={'pay-loan'}
                                    placement={'topLeft'}
                                >
                                    <DeleteOutlined
                                        style={{ color: 'red' }}
                                        onClick={() => {
                                            const title =
                                                'Are you sure to delete this payment?'

                                            Modal.confirm({
                                                centered: true,
                                                title,
                                                onOk: () =>
                                                    handleDeleteLoanPayment(
                                                        row
                                                    ),
                                                autoFocusButton: 'cancel',
                                            })
                                        }}
                                    />
                                </Tooltip>,
                            ]
                        },
                    },
                ]}
                search={false}
                toolBarRender={false}
                pagination={false}
            />
        </>
    )
}

export default LoanPaymentTable
