import React, { useEffect, useState } from 'react'
import {
    Button,
    Col,
    Divider,
    Form,
    message,
    Row,
    Steps,
    Typography,
} from 'antd'
import {
    ModalForm,
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSwitch,
    ProFormText,
} from '@ant-design/pro-components'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { memberStateInitialValues } from '../UpdateMember'
import { updateMemberState } from '../../../redux/members/members.slice'
import { Loan, LoanProps } from '../../../../domain/entities/Loan'
import moment from 'moment'
import { addLoan, updateLoanState } from '../../../redux/loans/loans.slice'
import PreviewLoanAmortizationSchedule from './PreviewLoanAmortizationSchedule'
import { randomId } from '../../utils'
import { calculateMonthlyPayment } from './loanHelper'
import { SolutionOutlined } from '@ant-design/icons'
import { getSystemConfig } from '../../../redux/system.slice'

const AddLoan = () => {
    const [previewAmortization, setPreviewAmortization] = useState<{
        show: boolean
        data?: Loan
    }>({
        show: false,
    })
    const dispatch = useAppDispatch()

    const [monthlyPayment, setMonthlyPayment] = useState(0)
    const [, setDisableSelectPayback] = useState(true)
    const {
        applyLoanData,
        currentUser,
        systemLoanInterest,
        uniformLoanInterest,
        withInitialLoanPayment,
        compoundInterest,
        loanPenalty,
        styles,
    } = useAppSelector(
        (state) => ({
            applyLoanData: state.members.applyLoanData,
            currentUser: state.auth.user,
            systemLoanInterest: state.systemConfig.loanInterestRate,
            uniformLoanInterest: state.systemConfig.uniformLoanInterest,
            withInitialLoanPayment: state.systemConfig.withInitialLoanPayment,
            compoundInterest: state.systemConfig.compoundInterest,
            loanPenalty: state.systemConfig.loanPenalty,
            styles: state.styles,
            // loanPenaltyUniformity: state.systemConfig.loanPenaltyUniformity,
        }),
        shallowEqual
    )
    const [initValues, setInitValues] = useState<LoanProps>({
        payback: 'monthly',
        termYears: 0,
        termMonths: 0,
        interest: systemLoanInterest,
        amount: 0,
        compound: 'continuous',
    })

    const [form] = Form.useForm()

    const handleSubmit = async (datum: any) => {
        const creationDate =
            currentUser.type !== 'staff'
                ? moment(datum.startDate).unix()
                : moment().unix()
        const interestRate = datum.interest / 100
        const interestToPay = interestRate * datum.amount
        const payload: Loan = {
            memberId: applyLoanData.memberId,
            creation: creationDate,
            modified: moment().unix(),
            payments: withInitialLoanPayment
                ? [
                      {
                          beginningBalance: datum.amount + interestToPay,
                          interest: interestToPay,
                          principal: 0,
                          endingBalance: datum.amount,
                          amountPaid: interestToPay,
                          id: randomId(10),
                          creation: creationDate,
                          modified: moment().unix(),
                          modifiedBy: 'automated',
                          paidPendingInterest: 0,
                          due: moment.unix(creationDate).add(1, 'month').unix(),
                          pendingInterest: 0,
                          currentInterest: interestToPay,
                          loanPenalty: datum.loanPenalty,
                      },
                  ]
                : [],
            amount: datum.amount,
            interest: datum.interest,
            payback: datum.payback || 'monthly',
            termMonths: datum.termMonths || 0,
            termYears: datum.termYears || 0,
            modifiedBy: currentUser.email,
            monthlyPayment,
            // id: randomId(10),
            compound: compoundInterest,
            title: datum.title,
            totalInterestPaid: withInitialLoanPayment ? interestToPay : 0,
            totalPrincipalPaid: 0,
            remainingBalance: datum.amount,
            due: moment.unix(creationDate).add(1, 'month').unix(),
            pendingInterest: withInitialLoanPayment ? 0 : interestToPay,
            loanPenalty: datum.loanPenalty,
            partnerCode: currentUser.activeTeam,
            isRemoved: false,
        }
        // console.log(payload)
        // return
        dispatch(addLoan(payload))

        // if (loansReport) {
        //     dispatch(getAllMemberLoans())
        // } else {
        //     dispatch(getMembers())
        // }
        message.success('Loan successfully submitted.')

        dispatch(getSystemConfig())
        handleCancel()
    }
    // const handlePreviewLoanPayment = async () => {
    //     await form.current.validateFields()
    //     const formData = form.current.getFieldsValue()
    //     setPreviewAmortization({
    //         data: formData,
    //         show: true,
    //     })
    // }
    const handleClosePreviewLoanPayment = () => {
        setPreviewAmortization({
            data: undefined,
            show: false,
        })
    }
    const handleCancel = () => {
        dispatch(
            updateMemberState({
                name: 'applyLoanData',
                value: {
                    ...memberStateInitialValues,
                    show: false,
                },
            })
        )
        form.resetFields()
    }
    useEffect(() => {
        const { termYears, termMonths, amount, interest, payback, compound } =
            initValues
        if (!((termYears || termMonths) && amount && interest)) return

        setDisableSelectPayback(compound === 'fix')
        const numberOfPaymentsEveryYear = 12
        // const arrayOfArrays = []
        const interestRate = interest / 100
        const monthlyInterestRate = interestRate / numberOfPaymentsEveryYear
        // const monthsToPay = termYears * numberOfPaymentsEveryYear + termMonths

        // const n = monthsToPay
        // const i = monthlyInterestRate
        // const u = i * (1 + i) ** n
        // const d = (1 + i) ** n - 1
        const monthlyPayment = calculateMonthlyPayment(amount, interest, {
            termYears,
            termMonths,
            payback,
            compound,
        })
        let loanAmount = amount
        // let totalInterestPayment = 0
        for (let y = 1; y <= termYears; y++) {
            // const yearData = []
            for (let m = 1; m <= 12; m++) {
                const beginningLoanBalance = loanAmount
                const interestPayment = monthlyInterestRate * loanAmount
                let principalPayment = monthlyPayment - interestPayment

                loanAmount = loanAmount - principalPayment
                if (loanAmount < 0) {
                    loanAmount = 0
                    principalPayment = beginningLoanBalance
                }
                // totalInterestPayment += interestPayment

                // const monthlyData: any = {
                //     beginningBalance: beginningLoanBalance,
                //     interest: interestPayment,
                //     principal: principalPayment,
                //     endingBalance: loanAmount,
                //     year: y,
                //     month: m,
                //     id: randomId(5),
                // }
                // yearData.push(monthlyData)
            }
            // }
            // arrayOfArrays.push(yearData)
        }
        // const yearDataExtra = []
        if (termMonths > 0) {
            for (let m = 1; m <= termMonths; m++) {
                const beginningLoanBalance = loanAmount
                const interestPayment = monthlyInterestRate * loanAmount
                let principalPayment = monthlyPayment - interestPayment

                loanAmount = loanAmount - principalPayment

                if (loanAmount < 0) {
                    loanAmount = 0
                    principalPayment = beginningLoanBalance
                }
                // totalInterestPayment += interestPayment

                // const monthlyData: any = {
                //     beginningBalance: beginningLoanBalance,
                //     interest: interestPayment,
                //     principal: principalPayment,
                //     endingBalance: loanAmount,
                //     year: termYears + 1,
                //     month: m,
                //     id: randomId(12),
                // }
                // yearDataExtra.push(monthlyData)
            }
            // arrayOfArrays.push(yearDataExtra)
        }
        // setTableData(arrayOfArrays)
        // setTotalInterest(parseInt(totalInterestPayment.toFixed(2), 10))
        // setTotalPayment(parseInt((monthlyPayment * monthsToPay).toFixed()))
        setMonthlyPayment(monthlyPayment)
        // setNumberOfPayments(monthsToPay)
    }, [initValues])

    const handleFieldChange = (changedFields: any) => {
        if (changedFields.compound) {
            setDisableSelectPayback(changedFields.compound === 'fix')
            if (changedFields.compound === 'fix') {
                changedFields.payback = 'monthly'
                form.setFieldsValue({
                    payback: 'monthly',
                })
            }
        }
        setInitValues({
            ...initValues,
            ...changedFields,
        })
    }

    const handleBackToMemberSelection = () => {
        handleCancel()
        dispatch(
            updateLoanState({
                name: 'showSelectMember',
                value: true,
            })
        )
    }
    return (
        <>
            <ModalForm<Loan>
                form={form}
                title={
                    applyLoanData.memberId === 'default' ? (
                        <Typography.Title level={3}>
                            Non-Member
                        </Typography.Title>
                    ) : (
                        false
                    )
                }
                visible={applyLoanData.show}
                autoFocusFirstInput
                modalProps={{
                    onCancel: handleCancel,
                    okText: 'Submit',
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        form.submit()
                    }
                }}
                submitTimeout={2000}
                onFinish={handleSubmit}
                width={540}
                submitter={{
                    submitButtonProps: {
                        style: {
                            backgroundColor: styles.primary,
                            color: 'white',
                        },
                    },
                    render: (_props, defaultDoms) => {
                        if (applyLoanData.memberId !== 'default') {
                            return [
                                defaultDoms[0],
                                <Button
                                    type={'primary'}
                                    onClick={handleBackToMemberSelection}
                                >
                                    Back
                                </Button>,

                                defaultDoms[1],
                            ]
                        }
                        return [defaultDoms[0], defaultDoms[1]]
                    },
                }}
                initialValues={{
                    interest: systemLoanInterest,
                    startDate: moment(),
                    loanPenalty,
                }}
                onValuesChange={handleFieldChange}
            >
                <div
                    style={{
                        padding:
                            applyLoanData.memberId !== 'default'
                                ? '24px 24px 0 24px'
                                : 0,
                    }}
                >
                    {applyLoanData.memberId !== 'default' && (
                        <>
                            <Steps
                                style={{
                                    padding: 0,
                                }}
                                current={1}
                                type={'navigation'}
                            >
                                <Steps.Step
                                    status={'finish'}
                                    title={'Select a member'}
                                    description={
                                        <Typography.Text
                                            type={'secondary'}
                                            style={{
                                                fontSize: 12,
                                            }}
                                        >
                                            {applyLoanData.name}
                                        </Typography.Text>
                                    }
                                    wrapperStyle={{
                                        paddingBottom: 0,
                                    }}
                                />
                                <Steps.Step
                                    icon={<SolutionOutlined />}
                                    status={'process'}
                                    title={'Fill in details'}
                                />
                            </Steps>
                            <Divider />
                        </>
                    )}
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                type: 'string',
                                message: 'This field is required',
                            },
                        ]}
                        name="title"
                        label="Loan title"
                    />

                    <Row wrap={false} gutter={[12, 12]}>
                        <Col>
                            <ProFormDigit
                                rules={[
                                    {
                                        required: true,
                                        type: 'number',
                                        message: 'This field is required',
                                    },
                                ]}
                                width="sm"
                                name="amount"
                                label="Loan Amount"
                                placeholder="360.50"
                            />
                        </Col>
                        <Col>
                            <ProFormDigit
                                name={'interest'}
                                label={'Interest %'}
                                width={'sm'}
                                max={100}
                                min={1}
                                disabled={uniformLoanInterest}
                            />
                        </Col>
                    </Row>
                    {/*<ProForm.Group*/}
                    {/*    label={*/}
                    {/*        <Typography.Text>*/}
                    {/*            <Typography.Text style={{ color: 'red' }}>*/}
                    {/*                **/}
                    {/*            </Typography.Text>{' '}*/}
                    {/*            Loan Term*/}
                    {/*        </Typography.Text>*/}
                    {/*    }*/}
                    {/*>*/}
                    <ProForm.Group>
                        {currentUser.type !== 'staff' && (
                            <ProFormDatePicker
                                name={'startDate'}
                                label={'Application Date'}
                                fieldProps={{
                                    format: 'MMMM DD, YYYY',
                                }}
                                width={216}
                            />
                        )}
                        <ProFormSwitch
                            formItemProps={{
                                labelAlign: 'left',
                            }}
                            proFieldProps={{}}
                            name={'loanPenalty'}
                            label={'Monthly Dues'}
                            checkedChildren={'Enabled'}
                            unCheckedChildren={'Disabled'}
                        />
                    </ProForm.Group>
                    {/*    <ProFormDigit*/}
                    {/*        name={'termMonths'}*/}
                    {/*        max={12}*/}
                    {/*        rules={[*/}
                    {/*            {*/}
                    {/*                required: true,*/}
                    {/*                type: 'number',*/}
                    {/*                message: 'This field is required',*/}
                    {/*            },*/}
                    {/*        ]}*/}
                    {/*        fieldProps={{*/}
                    {/*            addonAfter: (*/}
                    {/*                <Typography.Text>months</Typography.Text>*/}
                    {/*            ),*/}
                    {/*        }}*/}
                    {/*        min={0}*/}
                    {/*        width={216}*/}
                    {/*    />*/}
                    {/*</ProForm.Group>*/}
                    {/*<ProForm.Group title={''}>*/}
                    {/*    <ProFormSelect*/}
                    {/*        width={'sm'}*/}
                    {/*        rules={[*/}
                    {/*            {*/}
                    {/*                required: true,*/}
                    {/*                message: 'This field is required.',*/}
                    {/*            },*/}
                    {/*        ]}*/}
                    {/*        options={loanPayBackValues}*/}
                    {/*        name="payback"*/}
                    {/*        label={'Payback'}*/}
                    {/*        disabled={disableSelectPayback}*/}
                    {/*    />*/}
                    {/*    <ProFormSelect*/}
                    {/*        width={'sm'}*/}
                    {/*        options={compoundInterestTypeValues}*/}
                    {/*        name="compound"*/}
                    {/*        label={'Compound'}*/}
                    {/*    />*/}
                    {/*</ProForm.Group>*/}
                    {/*<Divider orientation={'left'}>Results</Divider>*/}
                    {/*<LoanResults values={initValues} />*/}
                </div>
            </ModalForm>
            {previewAmortization.show && (
                <PreviewLoanAmortizationSchedule
                    handleClose={handleClosePreviewLoanPayment}
                    data={previewAmortization.data as Loan}
                    // monthlyPayment={monthlyPayment.toFixed(2)}
                    // numberOfPayments={numberOfPayments}
                    // totalPayment={totalPayment.toFixed(2)}
                    // totalInterest={totalInterest.toFixed(2)}
                    // tableData={tableData}
                />
            )}
        </>
    )
}

export default AddLoan
