import React, { useEffect, useState } from 'react'
import { ModalForm } from '@ant-design/pro-components'
import {
    getLoan,
    initialLoansState,
    updateLoanState,
    ViewLoan,
} from '../../../redux/loans/loans.slice'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { Loan } from '../../../../domain/entities/Loan'
import { Form, Typography } from 'antd'
import LoanPaymentTable from './components/LoanPaymentTable'

function ViewLoanPayments() {
    const dispatch = useAppDispatch()
    const [table, setTable] = useState<any>([])
    // const [columns, setColumns] = useState(amortizationTableColumn)
    const { memberLoanData }: { memberLoanData: ViewLoan } = useAppSelector(
        (state) => ({
            memberLoanData: state.loans.memberLoanData,
        }),
        shallowEqual
    )
    const [form] = Form.useForm()
    const handleCancel = () => {
        dispatch(
            updateLoanState({
                name: 'memberLoanData',
                value: initialLoansState.memberLoanData,
            })
        )
    }

    const handleEditPaymentSuccess = () => {}

    useEffect(() => {
        const getLoanData = async () => {
            if (!memberLoanData.showLoanStatus || !memberLoanData.id) return
            const data = await getLoan(memberLoanData.id)
            if (data && data.payments) {
                setTable(data.payments)
            } else {
                setTable([])
            }
        }
        getLoanData()
    }, [memberLoanData])

    return (
        <ModalForm<Loan>
            form={form}
            title={
                <>
                    <Typography.Title level={3}>
                        {memberLoanData.title}'s Payment History
                    </Typography.Title>
                </>
            }
            visible={memberLoanData.showLoanStatus}
            autoFocusFirstInput
            modalProps={{
                onCancel: handleCancel,
                okText: 'Submit',
                centered: true,
            }}
            submitTimeout={2000}
            submitter={false}
            // submitter={{
            //     render: (_props, defaultDoms) => {
            //         return [
            //             defaultDoms[0],
            //             <Button
            //                 key="extra-preview"
            //                 onClick={handlePreviewLoanPayment}
            //                 style={{
            //                     backgroundColor: styles.primary,
            //                     color: 'white',
            //                 }}
            //             >
            //                 Preview
            //             </Button>,
            //             defaultDoms[1],
            //         ]
            //     },
            // }}
            // initialValues={{
            //     payback: 'monthly',
            //     termMonths: 0,
            //     termYears: 0,
            // }}
            // onValuesChange={handleFieldChange}
        >
            <LoanPaymentTable
                loanData={memberLoanData}
                data={table}
                handleCancel={handleCancel}
                onSuccess={handleEditPaymentSuccess}
            />
        </ModalForm>
    )
}

export default ViewLoanPayments
