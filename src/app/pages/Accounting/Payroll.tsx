import { useAppSelector } from '../../../app/store'
import { db } from '../../../app/boot'
import { PAYROLLS_REPOSITORY } from '../../../data/repositories/constants'
import { Typography, Table, Badge, Button, Col, Row, Grid } from 'antd'
import { collection, query, where, getDocs } from 'firebase/firestore'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import PayrollContainer from '../Personnel/Payroll/PayrollContainer'
import {
    ModalForm,
    ProCard,
    ProFormDateRangePicker,
    ProFormDigit,
    ProFormSelect,
} from '@ant-design/pro-components'
import { GiBookPile } from 'react-icons/gi'

interface PayrollInterface {}

function Payroll(props: PayrollInterface) {
    const [data, setData] = useState<any>([])
    // eslint-disable-next-line no-unused-vars
    const [totalShiftHours, setTotalShiftHours] = useState(8)
    const { styles, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.team.selectedTeamData.partnerCode,
            totalPersonnel: state.team.selectedTeamData.totalPersonnel,
        }),
        shallowEqual
    )

    const [showPayroll, setShowPayroll] = useState({
        show: false,
        data: undefined,
    })
    const handleShowPayroll = (data: any) => {
        setShowPayroll({
            show: true,
            data,
        })
    }
    useEffect(() => {
        // generatePayrollList()
        const main = async () => {
            const payrollRef = collection(db, PAYROLLS_REPOSITORY)
            const q = query(payrollRef, where('partnerCode', '==', activeTeam))
            const docs = await getDocs(q)
            const data: any = []
            docs.docs.forEach((doc) => {
                data.push({
                    ...doc.data(),
                    id: doc.id,
                })
            })
            setData(data)
        }

        main()
        // generatePayrollList()
    }, [activeTeam])

    const handleClosePayroll = () => {
        setShowPayroll({
            show: false,
            data: undefined,
        })
    }

    const [importer, setImporter] = useState<any>({
        show: false,
        columns: [],
        data: undefined,
    })

    const handleCloseImporter = () => {
        setImporter({
            show: false,
            columns: [],
        })
    }

    const handleSubmitPayroll = async (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
    }

    const { xs } = Grid.useBreakpoint()
    return (
        <div className="page-layout">
            <ModalForm
                open={importer.show}
                modalProps={{ onCancel: handleCloseImporter }}
                title={'Select column correspondence'}
                onFinish={handleSubmitPayroll}
            >
                <ProFormDigit
                    label="Number of hours per shift"
                    initialValue={totalShiftHours}
                    name="numberOfHoursPerShift"
                />
                <br />
                <ProFormSelect
                    label={'Employee Number'}
                    options={importer.columns}
                    name=""
                />
                <ProFormSelect
                    label={'Employee Name'}
                    options={importer.columns}
                    name=""
                />
                <ProFormSelect
                    label={'Time In'}
                    options={importer.columns}
                    name=""
                />
                <ProFormSelect
                    label={'Time Out'}
                    options={importer.columns}
                    name=""
                />
                <ProFormSelect
                    label={'Daily Salary Rate'}
                    name=""
                    options={importer.columns}
                />
                <ProFormSelect
                    label={'Number of hours per shift'}
                    options={importer.columns}
                    name=""
                />
            </ModalForm>
            <ModalForm
                open={importer.show}
                modalProps={{ onCancel: handleCloseImporter }}
                title={'Select column correspondence'}
                onFinish={handleSubmitPayroll}
            >
                <ProFormDateRangePicker
                    name="rangge"
                    label="Payroll schedule"
                />
            </ModalForm>

            <Row>
                <Col xs={12} lg={8}>
                    <ProCard
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                            maxWidth: 200,
                        }}
                        onClick={handleShowPayroll}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <GiBookPile
                                    style={{
                                        fontSize: xs ? 16 : 28,
                                        color: styles.primary,
                                    }}
                                />
                            </Col>
                        </Row>
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <Button
                                    style={{
                                        color: styles.primary,
                                        fontSize: xs ? 16 : 20,
                                        padding: 0,
                                    }}
                                    type={'text'}
                                    onClick={handleShowPayroll}
                                >
                                    New Payroll
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
            </Row>
            {showPayroll.show && (
                <PayrollContainer
                    onCancel={handleClosePayroll}
                    data={showPayroll.data}
                />
            )}
            {/* <Button onClick={employeeTimeIn}>Driver Time In</Button> */}
            {/* <Button onClick={employeeTimeIn}>Assistant Time In</Button> */}
            <Table
                scroll={{ x: 800 }}
                bordered
                pagination={false}
                dataSource={data}
                columns={[
                    {
                        title: 'Release Date',
                        dataIndex: 'salaryReleaseDate',
                        sorter: (a, b) =>
                            a.salaryReleaseDate - b.salaryReleaseDate,
                        defaultSortOrder: 'descend',
                        // width: 200,
                        render: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            const date = moment.unix(text)
                            return `${date.format('MMMM DD')}`
                        },
                    },
                    {
                        title: 'Start Date',
                        dataIndex: 'startCutOffDate',
                        // sorter: (a, b) =>
                        //     a.currentMonth.localeCompare(b.currentMonth),
                        render: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            const date = moment.unix(text)
                            return `${date.format('MMMM DD, YYYY ')}`
                        },
                    },

                    {
                        title: 'Cut-off Date',
                        dataIndex: 'cutOffDate',
                        // width: 200,
                        render: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            const date = moment.unix(text)
                            return `${date.format('MMMM DD')}`
                        },
                    },

                    {
                        title: 'Employee',
                        render: (
                            text: any,
                            record: any
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            // const date = moment.unix(text)
                            const length =
                                record.payrollData.length ||
                                Object.keys(record.payrollData).length
                            return (
                                <Typography.Link
                                    onClick={() => handleShowPayroll(record)}
                                >
                                    {length}
                                </Typography.Link>
                            )
                        },
                    },
                    {
                        title: 'Total Pay',
                        dataIndex: 'totalPayrollAmount',
                        // width: 200,

                        render: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return `₱${parseFloat(text).toFixed(2)}`
                        },
                    },
                    {
                        title: 'Status',
                        dataIndex: 'status',
                        render: (text) => (
                            <Badge
                                status={
                                    text === 'pending'
                                        ? 'processing'
                                        : 'success'
                                }
                                text={
                                    text === 'pending'
                                        ? 'Processing'
                                        : 'Finished'
                                }
                            />
                        ),
                    },
                ]}
            />
        </div>
    )
}

export default Payroll
