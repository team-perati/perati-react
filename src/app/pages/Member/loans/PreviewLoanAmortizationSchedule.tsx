import './index.css'
import { ModalForm } from '@ant-design/pro-components'
import React, { useEffect, useState } from 'react'
// import { Loan } from '../../../../domain/entities/Loan'
// import { randomId } from '../../utils'
import { amortizationTableColumn, amortizationTableColumnYearly } from './utils'
import { Col, Divider, Row, Typography } from 'antd'
import { capitalize } from '../../utils'
import {
    calculateLoanInterest,
    calculateMonthlyPayment,
    calculateTotalPayments,
    generatePaymentMockSchedule,
} from './loanHelper'
import { LoanProps } from '../../../../domain/entities/Loan'
import Table from '../../../components/Table'

interface PreviewLoanAmortizationScheduleProps {
    handleClose: () => void
    data: LoanProps
    // monthlyPayment: number | string
    // numberOfPayments: number
    // totalPayment: number | string
    // totalInterest: number | string
    // tableData: any[]
}

function PreviewLoanAmortizationSchedule({
    handleClose,
    data,
}: // monthlyPayment,
// numberOfPayments,
// totalPayment,
// totalInterest,
// tableData,
PreviewLoanAmortizationScheduleProps) {
    const [tableData, setTableData] = useState<any>([])
    const [totalInterest, setTotalInterest] = useState(0)
    const [totalPayment, setTotalPayment] = useState(0)
    const [monthlyPayment, setMonthlyPayment] = useState(0)
    const [numberOfPayments, setNumberOfPayments] = useState(0)
    useEffect(() => {
        const { termYears, termMonths, amount, interest, payback, compound } =
            data
        // const arrayOfArrays = []
        // const interestRate = interest / 100
        const numberOfPayments: number = calculateTotalPayments({
            termYears,
            termMonths,
            payback,
            compound,
        })
        // const monthlyInterestRate = interestRate
        const monthlyPayment = calculateMonthlyPayment(amount, interest, {
            termYears,
            termMonths,
            payback,
            compound,
        })
        setTotalPayment(
            parseFloat((monthlyPayment * numberOfPayments).toFixed(2))
        )
        setMonthlyPayment(parseFloat(monthlyPayment.toFixed(2)))
        // let loanAmount = amount
        const totalInterestPayment = calculateLoanInterest(amount, interest, {
            termYears,
            termMonths,
            payback,
            compound,
        })
        setTotalInterest(parseFloat(totalInterestPayment.toFixed(2)))
        setNumberOfPayments(numberOfPayments)

        const tableDat = generatePaymentMockSchedule(
            amount,
            interest,
            numberOfPayments,
            monthlyPayment,
            {
                termYears,
                termMonths,
                payback,
                compound,
            }
        )
        setTableData(tableDat)
        return

        // setTableData(arrayOfArrays)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <ModalForm
            visible
            modalProps={{
                onCancel: handleClose,
                centered: true,
            }}
            submitter={false}
        >
            <Row>
                <Col span={18}>
                    <Row align={'middle'}>
                        <Col span={6}>
                            <Typography.Paragraph>
                                {capitalize(data.payback)} Payment:
                            </Typography.Paragraph>
                        </Col>
                        <Col span={8}>
                            <Typography.Title
                                level={3}
                                style={{
                                    fontWeight: 'bold',
                                    textAlign: 'right',
                                }}
                            >
                                ₱{monthlyPayment}
                            </Typography.Title>
                        </Col>
                    </Row>
                    <Row align={'middle'}>
                        <Col span={6}>
                            <Typography.Paragraph>
                                Total of {numberOfPayments} payments:
                            </Typography.Paragraph>
                        </Col>
                        <Col span={8}>
                            <Typography.Title
                                level={3}
                                style={{
                                    fontWeight: 'bold',
                                    textAlign: 'right',
                                }}
                            >
                                ₱{totalPayment}
                            </Typography.Title>
                        </Col>
                    </Row>
                    <Row align={'middle'}>
                        <Col span={6}>
                            <Typography.Paragraph>
                                Total Interest:
                            </Typography.Paragraph>
                        </Col>
                        <Col span={8}>
                            <Typography.Title
                                level={3}
                                style={{
                                    fontWeight: 'bold',
                                    textAlign: 'right',
                                }}
                            >
                                ₱{totalInterest}
                            </Typography.Title>
                        </Col>
                    </Row>
                    {/*<Row align={'middle'}>*/}
                    {/*    <Col span={6}>*/}
                    {/*        <Typography.Paragraph>*/}
                    {/*            Loan Term:*/}
                    {/*        </Typography.Paragraph>*/}
                    {/*    </Col>*/}
                    {/*    <Col span={8}>*/}
                    {/*        <Typography.Title*/}
                    {/*            level={4}*/}
                    {/*            style={{*/}
                    {/*                fontWeight: 'bold',*/}
                    {/*                textAlign: 'right',*/}
                    {/*            }}*/}
                    {/*        >*/}
                    {/*            {data.termYears*/}
                    {/*                ? `${data.termYears} year${*/}
                    {/*                      data.termYears > 1 ? 's' : ''*/}
                    {/*                  }${*/}
                    {/*                      data.termMonths*/}
                    {/*                          ? ` and ${data.termMonths} month${*/}
                    {/*                                data.termMonths > 1*/}
                    {/*                                    ? 's'*/}
                    {/*                                    : ''*/}
                    {/*                            }`*/}
                    {/*                          : ''*/}
                    {/*                  }`*/}
                    {/*                : `${data.termMonths} months`}*/}
                    {/*        </Typography.Title>*/}
                    {/*    </Col>*/}
                    {/*</Row>*/}
                </Col>
            </Row>
            {data.payback === 'yearly' ? (
                tableData.map((table: any, idx: number) => {
                    return (
                        <div>
                            <Divider
                                style={{
                                    margin: '10px 0',
                                }}
                            />
                            {data.termYears > 0 && (
                                <Typography.Title level={3}>
                                    Year {idx + 1}
                                </Typography.Title>
                            )}

                            <Table
                                dataSource={table}
                                columns={amortizationTableColumnYearly}
                                cardBordered
                                search={false}
                                toolBarRender={false}
                                pagination={false}
                            />
                        </div>
                    )
                })
            ) : (
                <Table
                    size={'large'}
                    dataSource={tableData}
                    columns={amortizationTableColumn}
                    cardBordered
                    bordered
                    rowKey={'id'}
                    search={false}
                    toolBarRender={false}
                    pagination={false}
                    style={{
                        fontSize: 24,
                    }}
                    // rowClassName={'large-rows'}
                    // tableClassName={'large-columns'}
                />
            )}
        </ModalForm>
    )
}

export default PreviewLoanAmortizationSchedule
