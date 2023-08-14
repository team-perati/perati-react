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

    const iconStyle = {
        color: "#007BFF"
    }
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
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
                                                        <Typography.Text 
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}>
                                                            {value}
                                                        </Typography.Text>{' '}
                                                        Hours{' '}
                                                        <Typography.Text
                                                        >
                                                            Total Hour
                                                        </Typography.Text>{' '}
                                                        <EditOutlined style={iconStyle} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
                                                        <Typography.Text 
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}>
                                                            {
                                                                record.overtimeHours
                                                            }
                                                        </Typography.Text>{' '}
                                                        Hours{' '}
                                                        <Typography.Text
                                                        >
                                                            Overtime
                                                        </Typography.Text>{' '}
                                                        <EditOutlined style={iconStyle} />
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
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
                                                        Incentives:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱{value}
                                                        </Typography.Text>{' '}
                                                        <EditOutlined style={iconStyle} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
                                                        Bonus:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱{record.bonus}
                                                        </Typography.Text>{' '}
                                                        <EditOutlined style={iconStyle} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
                                                        Commission:{' '}
                                                        <Typography.Text
                                                            style={{
                                                                fontSize:
                                                                    'larger',
                                                            }}
                                                        >
                                                            ₱{record.commission}
                                                        </Typography.Text>{' '}
                                                        <EditOutlined style={iconStyle} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined style={iconStyle} />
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
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined style={iconStyle} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined  style={iconStyle}/>
                                                    </span>
                                                </Col>
                                            </Row>

                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined  style={iconStyle}/>
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined  style={iconStyle}/>
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined style={iconStyle} />
                                                    </span>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col span={24}>
                                                    <span 
                                                            style={{
                                                                fontSize:
                                                                    'smaller',
                                                            }}>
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
                                                        <EditOutlined style={iconStyle} />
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
