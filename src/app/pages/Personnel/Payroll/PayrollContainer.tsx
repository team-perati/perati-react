import { PERSONNEL_REPOSITORY } from '../../../../data/repositories/constants'
import { db } from '../../../../app/boot'
import { Col, Modal, Row, Statistic, Table, Typography } from 'antd'
import { doc, getDoc } from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import { Personnel } from '@/domain/entities/Transport'
import { EditOutlined } from '@ant-design/icons'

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
    return (
        <Modal
            open={true}
            onCancel={onCancel}
            centered
            footer={null}
            width={'100vw'}
        >
            <Row>
                <Col span={24}>
                    <Table
                        pagination={false}
                        dataSource={payslips}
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
                                                    <Typography.Text type="secondary">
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
                                                        <Typography.Text>
                                                            {value}
                                                        </Typography.Text>{' '}
                                                        Hours{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            Total Hour
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        <Typography.Text>
                                                            {
                                                                record.overtimeHours
                                                            }
                                                        </Typography.Text>{' '}
                                                        Hours{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            Overtime
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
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
                                                    <span>
                                                        Incentives:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱{value}
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        Bonus:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱{record.bonus}
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        Commission:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱{record.commission}
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        Others:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.otherAdditionals
                                                            }
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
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
                                                    <span>
                                                        SSS:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.sssDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        Pag-IBIG:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.pagIbigDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        PhilHealth:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.philHealthDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span>
                                                        Others:{' '}
                                                        <Typography.Text
                                                            type="secondary"
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}
                                                        >
                                                            ₱
                                                            {
                                                                record.otherDeductions
                                                            }
                                                        </Typography.Text>{' '}
                                                        <EditOutlined />
                                                    </span>
                                                </Col>
                                            </Row>
                                        </div>
                                    )
                                },
                            },
                            {
                                title: 'Total Pay',
                                dataIndex: 'totalPayrollAmount',
                                render(value, record, index) {
                                    return (
                                        <Statistic
                                            prefix={'₱'}
                                            value={value}
                                            prefixCls="₱"
                                        />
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
