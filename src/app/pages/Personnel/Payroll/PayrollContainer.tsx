import { PERSONNEL_REPOSITORY } from '../../../../data/repositories/constants'
import { db } from '../../../../app/boot'
import { Button, Col, Modal, Row, Statistic, Table, Typography } from 'antd'
import { doc, getDoc } from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import { Personnel } from '@/domain/entities/Transport'
import moment from 'moment'

function PayrollContainer({
    onCancel,
    data,
}: {
    onCancel: () => void
    data: any
}) {
    const [payslips, setPayslips] = useState<any>([])
    useEffect(() => {
        const main = async () => {
            const promised = data.payrollData.map(async (employee: any) => {
                const { employeeId } = employee
                const ref = doc(db, PERSONNEL_REPOSITORY, employeeId)
                const docSnap = await getDoc(ref)
                const data = {
                    ...docSnap.data(),
                    id: docSnap.id,
                } as Personnel
                return {
                    ...employee,
                    personnelData: data,
                    name: data.displayName,
                }
            })

            const promises = await Promise.all(promised)
            setPayslips(promises)
        }
        main()
    }, [data.payrollData])
    // eslint-disable-next-line no-console
    console.log(data)

    // const iconStyle = {
    //     color: '#007BFF',
    // }
    return (
        <Modal
            open={true}
            onCancel={onCancel}
            centered
            footer={
                <Row justify={'end'} gutter={[24, 24]}>
                    <Col>
                        <Button>Save as draft</Button>
                    </Col>
                    <Col>
                        <Button type="primary">Finish Payroll</Button>
                    </Col>
                </Row>
            }
            width={'80vw'}
            title={
                <Row align={'middle'} gutter={[24, 24]}>
                    <Col>
                        <Typography.Title level={4} style={{ marginBottom: 0 }}>
                            Run Payroll
                        </Typography.Title>
                    </Col>
                    <Col>
                        <Typography.Text type="secondary">
                            Pay period:{' '}
                        </Typography.Text>
                        <Typography.Text>
                            {moment
                                .unix(data.startCutOffDate)
                                .format('MMM DD - ')}
                            {moment
                                .unix(data.cutOffDate)
                                .format('MMM DD, YYYY')}
                        </Typography.Text>
                    </Col>
                </Row>
            }
        >
            <Row>
                <Col span={24}>
                    <Table
                        pagination={false}
                        dataSource={payslips}
                        rowSelection={{
                            type: 'checkbox',
                            onChange: (
                                selectedRowKeys: React.Key[],
                                selectedRows: any[]
                            ) => {
                                // eslint-disable-next-line no-console
                                console.log(
                                    `selectedRowKeys: ${selectedRowKeys}`,
                                    'selectedRows: ',
                                    selectedRows
                                )
                            },
                        }}
                        columns={[
                            {
                                title: 'Name',
                                dataIndex: 'name',
                                render(value, record, index) {
                                    return (
                                        <div>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        <Typography.Text
                                                            style={{
                                                                fontWeight:
                                                                    'bold',
                                                            }}
                                                        >
                                                            {value}
                                                        </Typography.Text>
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <Typography.Text>
                                                        <Statistic
                                                            prefix={'₱'}
                                                            value={
                                                                record
                                                                    .personnelData
                                                                    .monthlySalary
                                                            }
                                                            prefixCls="₱"
                                                            suffix={
                                                                ' / monthly'
                                                            }
                                                        />{' '}
                                                    </Typography.Text>
                                                </Col>
                                            </Row>
                                        </div>
                                    )
                                },
                            },
                            {
                                title: 'Hours Worked',
                                dataIndex: 'totalHoursRendered',
                                render(value, record, index) {
                                    return (
                                        <div>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            {value}
                                                        </Typography.Text>{' '}
                                                        Hours{' '}
                                                        <Typography.Text>
                                                            Total Hour
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            {
                                                                record.overtimeHours
                                                            }
                                                        </Typography.Text>{' '}
                                                        Hours{' '}
                                                        <Typography.Text>
                                                            Overtime
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                        </div>
                                    )
                                },
                            },
                            {
                                title: 'Additional Earnings',
                                dataIndex: 'incentives',
                                render(value, record, index) {
                                    return (
                                        <div>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Incentives:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱{value}
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Bonus:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱{record.bonus}
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Commission:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱{record.commission}
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Others:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.otherAdditionals
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                        </div>
                                    )
                                },
                            },
                            {
                                title: 'Deductions',
                                render(value, record, index) {
                                    return (
                                        <div>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        SSS:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.sssDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Pag-IBIG:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.pagIbigDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>

                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        PhilHealth:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.philHealthDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Late deductions:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.lateDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Absent Deductions:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.absentDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span style={{}}>
                                                        Others:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.otherDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                    </span>
                                                </Col>
                                            </Row>
                                        </div>
                                    )
                                },
                            },
                            {
                                title: 'Net Pay',
                                dataIndex: 'netPay',
                                render(value, record, index) {
                                    return (
                                        <Statistic prefix={'₱'} value={value} />
                                    )
                                },
                            },
                        ]}
                    />
                </Col>
            </Row>
        </Modal>
    )
}

export default PayrollContainer
