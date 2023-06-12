import { ProFormDigit, ProForm } from '@ant-design/pro-components'
import {
    Col,
    Form,
    Grid,
    message,
    Modal,
    Row,
    Statistic,
    Typography,
} from 'antd'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { BorrowerPayment } from '../../../../domain/entities/Borrow'
import { payBorrower } from '../../../redux/borrow/borrow.actions'
import { updateTeamState } from '../../../redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../../store'

const PayBorrower = () => {
    const { borrower, showPayBorrower, styles, user } = useAppSelector(
        (state) => ({
            borrower: state.team.borrower,
            showPayBorrower: state.team.showPayBorrower,
            styles: state.styles,
            user: state.auth.user,
        }),
        shallowEqual
    )
    const [totalPrincipalPayment, setTotalPrincipalPayment] = useState(0)
    const remainingBalance = borrower?.remainingBalance || 0
    const [loading, setLoading] = useState(false)
    const { xs } = Grid.useBreakpoint()
    const dispatch = useAppDispatch()
    const [form] = Form.useForm()

    const onCancel = () => {
        dispatch(
            updateTeamState({
                showPayBorrower: false,
            })
        )
        form.resetFields()
    }

    // const onPrincipalChange = (value: number) => {
    //     setTotalPrincipalPayment(value)
    // }
    const handleFieldChange = (field: any) => {
        const key = Object.keys(field)[0]
        if (key === 'interest') return
        if (key === 'principal') {
            setTotalPrincipalPayment(field[key])
            return
        }
        setTotalPrincipalPayment(0)
        // if (key === 'startDate') {
        //     const paymentDate = moment(field[key]).unix()
        //     // const due = isDue(memberLoanData.due, paymentDate)
        //     // if (due) {
        //     //     const interestRate = memberLoanData.interest / 100
        //     //     const interest = memberLoanData.remainingBalance * interestRate
        //     //     const newPendingInterest =
        //     //         interest + memberLoanData.pendingInterest
        //     //
        //     //     setPendingInterest(newPendingInterest)
        //     // }

        //     setPaymentDate(paymentDate)
        // }
        // setValues({
        //     ...values,
        //     ...field,
        // })
    }
    const handleFinish = async (value: any) => {
        setLoading(true)
        if (!borrower) return

        const paymentIntent: BorrowerPayment = {
            beginningBalance: remainingBalance,
            interest: value.interest,
            principal: value.principal,
            endingBalance: remainingBalance - value.principal,
            amountPaid: value.interest + value.principal,
            modified: moment().unix(),
            modifiedBy: user.email,
            isRemoved: false,
            id: borrower.id,
            creation: moment().unix(),
            partnerCode: borrower.partnerCode,
        }
        const resp = await payBorrower(paymentIntent)
        if (resp) {
            message.success('Payment successfully updated')
        }
        setLoading(false)
        onCancel()
    }

    useEffect(() => {
        if (showPayBorrower) {
            form.resetFields()
        }

        return () => setTotalPrincipalPayment(0)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showPayBorrower])

    return showPayBorrower ? (
        <>
            <Modal
                okText="Submit Payment"
                centered
                open
                onOk={() => form.submit()}
                destroyOnClose
                onCancel={onCancel}
                okButtonProps={{
                    formTarget: 'borrower-form',
                    htmlType: 'submit',
                    style: {
                        backgroundColor: styles.primary,
                    },
                    loading,
                }}
                bodyStyle={{ padding: 0 }}
                maskClosable={false}
                width={'100%'}
                style={{ maxWidth: 700 }}
            >
                <Row>
                    <Col
                        xs={24}
                        sm={12}
                        md={12}
                        style={{
                            backgroundColor: !xs ? '#fbfbfb' : '',
                        }}
                    >
                        <div
                            style={{
                                padding: 20,
                                backgroundColor: xs ? '#fbfbfb' : '',
                            }}
                        >
                            <Typography.Title
                                level={2}
                                style={{ marginLeft: 4, marginBottom: 10 }}
                            >
                                {borrower?.title || ''}
                            </Typography.Title>
                            <table
                                cellPadding={'5px 10px'}
                                style={{ width: '100%' }}
                            >
                                <tbody>
                                    <tr>
                                        <th colSpan={2} align={'left'}>
                                            Borrower's Detail
                                        </th>
                                    </tr>
                                    <tr>
                                        <td colSpan={2}>Amount</td>
                                        <td align={'right'}>
                                            <Statistic
                                                value={
                                                    borrower && borrower.amount
                                                }
                                                prefix={'₱'}
                                                prefixCls={'₱'}
                                                precision={2}
                                            />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td colSpan={2}>Outstanding Balance</td>
                                        <td align={'right'}>
                                            <Statistic
                                                value={remainingBalance}
                                                prefix={'₱'}
                                                prefixCls={'₱'}
                                                precision={2}
                                            />
                                        </td>
                                    </tr>
                                    <tr>
                                        <th colSpan={2} align={'left'}>
                                            Payment Breakdown
                                        </th>
                                    </tr>
                                    <tr>
                                        <td colSpan={2}>
                                            Balance after payment
                                        </td>
                                        <td align={'right'}>
                                            <Statistic
                                                value={
                                                    remainingBalance -
                                                    totalPrincipalPayment
                                                }
                                                prefix={'₱'}
                                                prefixCls={'₱'}
                                                precision={2}
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        {/*<br />*/}
                        {/*<Row justify={'center'}>*/}
                        {/*    <Col>*/}
                        {/*        <Typography.Link*/}
                        {/*            onClick={handlePreviewAmortization}*/}
                        {/*            disabled={*/}
                        {/*                memberLoanData && memberLoanData.id ? false : true*/}
                        {/*            }*/}
                        {/*        >*/}
                        {/*            View Amortization Schedule*/}
                        {/*        </Typography.Link>*/}
                        {/*    </Col>*/}
                        {/*</Row>*/}
                    </Col>

                    <Col>
                        <Row>
                            <br />
                        </Row>
                    </Col>
                    <Col
                        xs={24}
                        sm={12}
                        md={{
                            flex: 1,
                        }}
                    >
                        <ProForm
                            form={form}
                            submitter={false}
                            style={{
                                padding: 20,
                                height: '100%',
                            }}
                            onFinish={handleFinish}
                            onValuesChange={handleFieldChange}
                        >
                            <ProFormDigit
                                rules={[
                                    {
                                        required: true,
                                        type: 'number',
                                        message: 'This field is required',
                                    },
                                ]}
                                name="principal"
                                label="Principal"
                                max={remainingBalance}
                            />
                            <ProFormDigit
                                name={'interest'}
                                label={'Interest'}
                                initialValue={0}
                                proFieldProps={{
                                    mode: 'edit',
                                }}
                            />
                            <Typography.Text type="secondary">
                                Note:
                            </Typography.Text>
                            <Typography.Paragraph
                                ellipsis={{
                                    rows: 1,
                                    expandable: true,
                                }}
                            >
                                {borrower?.note || ''}
                            </Typography.Paragraph>
                            <Row wrap={false} gutter={[12, 0]}>
                                <Col span={12}></Col>
                                <Col span={12}></Col>
                            </Row>
                        </ProForm>
                    </Col>
                </Row>
            </Modal>
        </>
    ) : null
}

export default PayBorrower
