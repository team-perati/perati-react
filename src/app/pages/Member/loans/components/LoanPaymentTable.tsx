import React, { useState } from 'react'
import { loanPayments } from '../utils'
import { Button, Modal, Tooltip } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Loan, LoanPayment } from '../../../../../domain/entities/Loan'
import UpdateLoanPayment, { MemberLoanData } from './UpdateLoanPayment'
import { useAppDispatch } from '../../../../store'
import Table from '../../../../components/Table'
import { removeLoanPayment } from '../../../../redux/loans/loans.slice'

function LoanPaymentTable({
    data,
    loanData,
    handleCancel,
    onRemove,
}: {
    data: LoanPayment[]
    loanData: Loan
    handleCancel: () => void
    onRemove: (id: string) => void
}) {
    const dispatch = useAppDispatch()
    const newPayments = [...data]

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

    const handleEditLoanPayment = (row: LoanPayment) => {
        setPayLoanData({
            ...row,
            show: true,
        })
    }
    const handleDeleteLoanPayment = async (row: LoanPayment) => {
        await dispatch(
            removeLoanPayment({
                loan: {
                    id: loanData.id as string,
                    partnerCode: loanData.partnerCode,
                    creation: loanData.creation,
                    memberId: loanData.memberId,
                },
                payment: row,
            })
        )
        onRemove(row.id as string)
    }
    const handleCloseEditLoan = () => {
        setPayLoanData({
            show: false,
        })
    }

    const handlePaySuccess = () => {
        // dispatch(getAllMemberLoans(activeTeam))
        // onSuccess()
        handleCancel()
    }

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
                dataSource={data}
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
                                row.modifiedBy === 'automated'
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
