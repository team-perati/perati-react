import { db } from '../../../../app/boot'
import { Col, Modal, Row, Statistic, Table, Typography } from 'antd'
import { collection, getDocs, query, where } from 'firebase/firestore'
import React, { useEffect, useRef, useState } from 'react'
import { Trip } from '@/domain/entities/Transport'
// import moment from 'moment'
import { ProFormDateRangePicker } from '@ant-design/pro-components'
import { useAppSelector } from '../../../../app/store'
import { shallowEqual } from 'react-redux'
import moment from 'moment'

const payrollColumns: any = [
    {
        title: 'Name',
        width: 350,
        dataIndex: 'title',
        render(value: any, record: any, index: any) {
            return (
                <Typography.Text
                    style={{
                        fontWeight: 'bold',
                    }}
                >
                    {value}
                </Typography.Text>
            )
        },
    },
    {
        title: 'Rate',
        dataIndex: 'rate',
        width: 100,
        render(value: any) {
            return (
                <Statistic
                    prefix={'₱'}
                    value={value}
                    precision={2}
                    prefixCls="₱"
                />
            )
        },
    },
    {
        title: 'Days present',
        width: 100,
        dataIndex: 'days',
    },
    {
        title: 'Gross Pay',
        dataIndex: 'salary',
        width: 100,
        render(value: any) {
            return (
                <Statistic
                    prefix={'₱'}
                    value={value}
                    precision={2}
                    prefixCls="₱"
                />
            )
        },
    },
    {
        title: 'Bond Fund Against Accident',
        dataIndex: 'bondFundAgainstAccident',
        width: 250,
        render(value: any) {
            return (
                <Statistic
                    prefix={'₱'}
                    value={value}
                    precision={2}
                    prefixCls="₱"
                />
            )
        },
    },
    {
        title: 'Share Capital',
        dataIndex: 'monthlyShareDeductions',
        width: 100,
        render(value: any) {
            return (
                <Statistic
                    prefix={'₱'}
                    value={value}
                    precision={2}
                    prefixCls="₱"
                />
            )
        },
    },
    {
        title: 'Net Pay',
        dataIndex: 'netPay',
        width: 100,
        render(value: any, record: any, index: any) {
            const net =
                record.salary -
                record.monthlyShareDeductions -
                record.bondFundAgainstAccident

            return (
                <Statistic
                    prefix={'₱'}
                    value={net}
                    precision={2}
                    prefixCls="₱"
                />
            )
        },
    },
]
function PayrollContainer({
    onCancel,
    data,
}: {
    onCancel: () => void
    data: any
}) {
    const { activeTeam } = useAppSelector(
        (state) => ({
            // styles: state.styles,
            // // totalExpenses:
            // teamData: state.team.selectedTeamData,
            //     totalCollection:
            //         state.team.selectedTeamData?.financialPerformance?.totalCollection || 0,
            // expenses: state.expense.expenses,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const [driverPayslip, setDriverPayslip] = useState<any>({
        total: 0,
        data: [],
    })
    const [assistantPayslip, setAssistantPayslip] = useState<any>({
        total: 0,
        data: [],
    })
    const [dates, setDates] = useState<any[]>([
        moment().startOf('month'),
        moment().endOf('day'),
    ])
    // function getStartOfMonthUnix(formattedDate: string) {
    //     const startDate = moment(formattedDate, 'MMMM YYYY').startOf('month')
    //     return startDate.unix()
    // }
    useEffect(() => {
        let startOfDay = moment.isMoment(dates[0])
            ? dates[0].unix()
            : dates[0]
        let endOfDay = moment.isMoment(dates[1]) ? dates[1].unix() : dates[1]
        
        if (!startOfDay || !endOfDay) return
        if(typeof startOfDay === 'number'){
            startOfDay = moment.unix(startOfDay)
        }
        if(typeof endOfDay === 'number'){
            endOfDay = moment.unix(endOfDay)
        }
        const main = async () => {
            const ref = collection(db, 'trips')
// eslint-disable-next-line no-console
console.log(startOfDay,
    endOfDay,
    activeTeam);

            const q = query(
                ref,
                where('shiftStartTime', '>=', startOfDay.startOf('day').unix()),
                where('shiftStartTime', '<=', endOfDay.endOf('day').unix()),
                where('partnerCode', '==', activeTeam),
                // where('tallied', '==', true),
                where('status', '==', 'done'),
                where('paymentStatus', '==', 'pending')
            )
            const snapshot = await getDocs(q)

            // eslint-disable-next-line no-console
            // console.log(snapshot.size, startOfDay)
            // const drivers: any = []
            // const assistants: any = []
            // const cardsExpense: any = []
            const driversObj: any = {}
            const assistantsObj: any = {}
            let driverSalaries = 0
            let assistantSalaries = 0
            const resp = snapshot.docs.map(async (dc) => {
                const trip = dc.data() as Trip
                const driverSalary = trip.driverSalary || 0
                const driverAllowance = trip?.driverAllowance || 0
                const driverName =
                    trip?.driver?.displayName || trip?.driver?.firstName || ''

                const assistantSalary = trip.assistantSalary || 0
                const assistantAllowance = trip?.assistantAllowance || 0
                const assistantName =
                    trip?.assistant?.displayName ||
                    trip?.assistant?.firstName ||
                    ''

                // cashRevenue += trip.cashCollected
                let incentives = (trip?.dailyQuotaIncentives || 0) / 2

                // totalCashReceived += trip?.totalCashReceived || 0

                // eslint-disable-next-line no-console
                // console.log(trip.totalCashReceived)
                if (!driversObj[trip?.driver?.id as string]) {
                    driversObj[trip?.driver?.id as string] = {
                        title: driverName,
                        // total: 0,
                        allowance: 0,
                        incentives: 0,
                        salary: 0,
                        data: [],
                        days: 0,
                        monthlyShareDeductions:
                            trip.driver?.monthlyShareCapitalDeductions || 0,
                        bondFundAgainstAccident:
                            trip.assistant?.bondFundAgainstAccident || 0,
                        rate: trip.driver?.salary || 0,
                    }
                }

                driversObj[trip?.driver?.id as string]['days'] += 1
                driversObj[trip?.driver?.id as string]['salary'] += driverSalary
                driversObj[trip?.driver?.id as string]['allowance'] +=
                    driverAllowance
                driversObj[trip?.driver?.id as string]['incentives'] +=
                    incentives
                driversObj[trip?.driver?.id as string]['data'].push({
                    salary: driverSalary,
                    title: driverName,
                    allowance: driverAllowance,
                    incentives,
                })
                // -----------------------

                if (!assistantsObj[trip.assistant?.id as string]) {
                    assistantsObj[trip.assistant?.id as string] = {
                        title: assistantName,
                        allowance: 0,
                        incentives: 0,
                        salary: 0,
                        data: [],
                        days: 0,
                        monthlyShareDeductions:
                            trip.assistant?.monthlyShareCapitalDeductions || 0,
                        bondFundAgainstAccident:
                            trip.assistant?.bondFundAgainstAccident || 0,
                        rate: trip.assistant?.salary,
                    }
                }
                assistantsObj[trip.assistant?.id as string]['days'] += 1
                assistantsObj[trip.assistant?.id as string]['salary'] +=
                    assistantSalary
                assistantsObj[trip.assistant?.id as string]['allowance'] +=
                    assistantAllowance
                assistantsObj[trip.assistant?.id as string]['incentives'] +=
                    incentives
                assistantsObj[trip.assistant?.id as string]['data'].push({
                    salary: assistantSalary,
                    title: assistantName,
                    allowance: assistantAllowance,
                    incentives,
                })

                if (driverSalary) {
                    driverSalaries += driverSalary
                }
                if (assistantSalary) {
                    assistantSalaries += assistantSalary
                }

                // if (trip.totalGasCost) {
                //     totalGastCost += trip.totalGasCost
                // }

                return true
            })

            await Promise.all(resp)
            const drivers = Object.keys(driversObj).map((key) => {
                return driversObj[key]
            })
            const assistants = Object.keys(assistantsObj).map((key) => {
                return assistantsObj[key]
            })
            // eslint-disable-next-line no-console
            console.log(drivers, driverSalaries)
            // eslint-disable-next-line no-console
            console.log(assistants, assistantSalaries)
            setAssistantPayslip({
                total: assistantSalaries,
                data: assistants,
            })
            setDriverPayslip({
                total: driverSalaries,
                data: drivers,
            })
        }
        main()
    }, [dates, activeTeam])
    const [open, setOpen] = useState(false)
    const dateRef = useRef(null)

    return (
        <Modal
            open={true}
            onCancel={onCancel}
            centered
            footer={false}
            width={'900px'}
            title={
                <Typography.Title level={4} style={{ marginBottom: 0 }}>
                    Run Payroll
                </Typography.Title>
            }
        >
            <Row gutter={[12, 12]}>
                <Col style={{ height: '100%' }}>
                    <div style={{ height: '100%' }}>
                        <Typography.Text>Pay period: </Typography.Text>
                    </div>
                </Col>
                <Col style={{ height: '100%' }}>
                    <Row style={{ height: '100%' }}>
                        <Col>
                            <ProFormDateRangePicker
                                fieldProps={{
                                    ref: dateRef,
                                    open: open,
                                    value: dates as any,
                                    style: {
                                        marginBottom: 0,
                                    },
                                    format: 'MMM DD, YYYY',
                                    onOpenChange: (val) => setOpen(val),
                                    onChange: (vals, format) => {
                                        // eslint-disable-next-line no-console
                                        // console.log(vals, format, ref.current)
                                        if (!vals) {
                                            setDates([])
                                            return
                                        }
                                        // setReports({
                                        //     ...reports,
                                        //     start: vals[0]?.startOf('day').unix() || 0,
                                        //     end: vals[1]?.endOf('day').unix() || 0,
                                        // })
                                        setDates(vals)
                                        // setCurrentFilter('')
                                        setOpen(false)
                                        if (dateRef.current) {
                                            // @ts-ignore
                                            dateRef.current.blur()
                                        }
                                    },
                                }}
                            />
                        </Col>
                    </Row>
                </Col>
            </Row>
            <Typography.Title level={3}>Bus Drivers</Typography.Title>
            <Row>
                <Col>
                    <Table
                        bordered
                        scroll={{ x: 800 }}
                        pagination={false}
                        dataSource={driverPayslip.data}
                        // rowSelection={{
                        //     type: 'checkbox',
                        //     onChange: (
                        //         selectedRowKeys: React.Key[],
                        //         selectedRows: any[]
                        //     ) => {
                        //         // eslint-disable-next-line no-console
                        //         console.log(
                        //             `selectedRowKeys: ${selectedRowKeys}`,
                        //             'selectedRows: ',
                        //             selectedRows
                        //         )
                        //     },
                        // }}
                        columns={payrollColumns}
                    />
                </Col>
            </Row>
            <br />
            <br />
            <Typography.Title level={3}>Bus Conductors</Typography.Title>
            <Row>
                <Col>
                    <Table
                        bordered
                        scroll={{ x: 800 }}
                        pagination={false}
                        dataSource={assistantPayslip.data}
                        // rowSelection={{
                        //     type: 'checkbox',
                        //     onChange: (
                        //         selectedRowKeys: React.Key[],
                        //         selectedRows: any[]
                        //     ) => {
                        //         // eslint-disable-next-line no-console
                        //         console.log(
                        //             `selectedRowKeys: ${selectedRowKeys}`,
                        //             'selectedRows: ',
                        //             selectedRows
                        //         )
                        //     },
                        // }}
                        columns={payrollColumns}
                    />
                </Col>
            </Row>
        </Modal>
    )
}

export default PayrollContainer
