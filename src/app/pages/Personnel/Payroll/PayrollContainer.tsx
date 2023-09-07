/* eslint-disable no-unused-vars */
import { db } from '../../../../app/boot'
import {
    Button,
    Card,
    Col,
    Modal,
    Row,
    Statistic,
    Table,
    Typography,
} from 'antd'
import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    where,
} from 'firebase/firestore'
import React, { useEffect, useRef, useState } from 'react'
import { Personnel, Trip } from '@/domain/entities/Transport'
// import moment from 'moment'
import { ProFormDateRangePicker } from '@ant-design/pro-components'
import { useAppSelector } from '../../../../app/store'
import { shallowEqual } from 'react-redux'
import moment from 'moment'
import { PERSONNEL_REPOSITORY } from '../../../../data/repositories/constants'
import { Expense } from '@/domain/entities/SystemSettings'

const payrollColumns: any = [
    {
        title: 'Name',
        width: 350,
        dataIndex: 'name',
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
        title: 'Overtime Pay',
        width: 100,
        dataIndex: 'overtime',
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
        title: 'Gross Pay',
        dataIndex: 'salary',
        width: 200,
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
        dataIndex: 'accidentBond',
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
        dataIndex: 'shareDeduction',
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

    const [payslips, setPayslips] = useState<any>([])
    const [totalSalaries, setTotalSalaries] = useState(0)
    useEffect(() => {
        let startOfDay = moment.isMoment(dates[0]) ? dates[0].unix() : dates[0]
        let endOfDay = moment.isMoment(dates[1]) ? dates[1].unix() : dates[1]

        if (!startOfDay || !endOfDay) return
        if (typeof startOfDay === 'number') {
            startOfDay = moment.unix(startOfDay)
        }
        if (typeof endOfDay === 'number') {
            endOfDay = moment.unix(endOfDay)
        }
        const main = async () => {
            const ref = collection(db, 'trips')

            const q = query(
                ref,
                where('shiftStartTime', '>=', startOfDay.startOf('day').unix()),
                where('shiftStartTime', '<=', endOfDay.endOf('day').unix()),
                where('isRemoved', '==', false),
                where('partnerCode', '==', activeTeam),
                // where('tallied', '==', true),
                where('status', '==', 'done'),
                where('paymentStatus', '==', 'pending')
            )
            const snapshot = await getDocs(q)

            let employeeObj: any = {}
            let driverSalaries = 0
            let assistantSalaries = 0
            const data: any = []
            const resp = snapshot.docs.map(async (dc) => {
                const trip = dc.data() as Trip
                if (trip.driverId && trip.assistantId) {
                    const ref = doc(db, PERSONNEL_REPOSITORY, trip.driverId)
                    const assistantRef = doc(
                        db,
                        PERSONNEL_REPOSITORY,
                        trip.assistantId
                    )

                    const driverData = (await getDoc(ref)).data() as Personnel

                    const assistantData: any = (
                        await getDoc(assistantRef)
                    ).data()
                    if (!assistantData) return
                    if (!driverData) return

                    const driverSalary = driverData.salary || 0
                    const assistantSalary = assistantData.salary || 0

                    const driverName = `${driverData.lastName}, ${driverData.firstName}`
                    const assistantName = `${assistantData.lastName}, ${assistantData.firstName}`
                    if (driverSalary) {
                        driverSalaries += driverSalary
                    }
                    if (assistantSalary) {
                        assistantSalaries += assistantSalary
                    }
                    const driverId = trip.driverId
                    const assistantId = trip.assistantId
                    if (!employeeObj[assistantId]) {
                        employeeObj[assistantId] = []
                    }
                    employeeObj[assistantId].push({
                        name: assistantName,
                        salary: assistantSalary,
                        rate: assistantData.salary,
                        id: assistantId,
                        title: trip?.title || '',
                        date: trip.date,
                        driver: false,
                        shareDeduction:
                            assistantData.monthlyShareCapitalDeductions || 0,
                        accidentBond:
                            assistantData.bondFundAgainstAccident || 0,
                        url: assistantData.idUrl,
                        overtime: trip?.overtimeHours || 0,
                    })
                    if (!employeeObj[driverId]) {
                        employeeObj[driverId] = []
                    }

                    employeeObj[driverId].push({
                        name: driverName,
                        salary: driverSalary,
                        rate: driverData.salary,
                        id: driverId,
                        title: trip?.title || '',
                        date: trip.date,
                        driver: true,
                        shareDeduction:
                            driverData.monthlyShareCapitalDeductions || 0,
                        accidentBond: driverData.bondFundAgainstAccident || 0,
                        url: driverData.idUrl,
                        overtime: trip?.overtimeHours || 0,
                    })

                    return true
                }
            })

            await Promise.all(resp)
            const drivers: any = []
            const assistants: any = []
            let totalSalaries = 0
            const employees = Object.keys(employeeObj).map((key) => {
                let total = 0
                const data = employeeObj[key]
                let days = data ? data.length : 0
                let name = ''
                let url = ''
                // let isDriver = false
                let rate = 0
                let shareDeduction = 0
                let accidentBond = 0
                let overtime = 0
                data.forEach((datum: any) => {
                    total += datum.salary
                    if (!name) {
                        name = datum.name
                    }
                    rate = datum.rate
                    shareDeduction = datum.shareDeduction
                    accidentBond = datum.accidentBond
                    url = datum.url
                    overtime = datum.overtime
                    // isDriver = datum.driver
                })

                const overtimePay = rate * 0.15555555 * overtime
                // if(isDriver){
                //     drivers.push({
                //         salary: total,
                //         days,
                //         name,
                //         rate
                //     })
                // }else {
                //     assistants.push({
                //         salary: total,
                //         days,
                //         name,
                //         rate
                //     })
                // }
                totalSalaries += total
                return {
                    id: key,
                    salary: total,
                    days,
                    name,
                    rate,
                    accidentBond,
                    shareDeduction,
                    netPay: total - accidentBond - shareDeduction,
                    url,
                    overtime: overtimePay,
                }
            })
            setTotalSalaries(totalSalaries)
            // const assistants = Object.keys(assistantsObj).map((key) => {
            //     return assistantsObj[key]
            // })
            // eslint-disable-next-line no-console
            // console.log(employees)
            // eslint-disable-next-line no-console
            // console.log(assistants, drivers)
            setPayslips(
                employees.sort((a: any, b: any) => a.name.localeCompare(b.name))
            )
            // setAssistantPayslip({
            //     total: assistantSalaries,
            //     data: assistants,
            // })
            // setDriverPayslip({
            //     total: driverSalaries,
            //     data: drivers,
            // })
        }
        main()
    }, [dates, activeTeam])
    const [open, setOpen] = useState(false)
    const dateRef = useRef(null)
    const [selectedRows, setSelectedRows] = useState<any>([])
    const [selectedKeys, setSelectedKeys] = useState<any[]>([])
    const [totals, setTotals] = useState<any>([0, 0])
    // eslint-disable-next-line no-console
    console.log(selectedKeys)
    const handleClearSelection = () => {
        setTotals([0, 0])
        setSelectedKeys([])
        setSelectedRows([])
    }
    useEffect(() => {
        if (!selectedRows.length) {
            setTotals([0, 0])
            return
        }

        let total = 0
        let gross = 0
        selectedRows.forEach((row: any) => {
            gross += row.salary
            total += row.netPay
        })
        setTotals([gross, total])
    }, [selectedRows])
    return (
        <Modal
            open={true}
            onCancel={onCancel}
            centered
            footer={false}
            width={'900px'}
            title={
                <Typography.Title level={4} style={{ marginBottom: 0 }}>
                    Bus Personnel Payroll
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
            <Row>
                <Col span={24}>
                    <Table
                        rowSelection={{
                            onChange(selectedRowKeys, rows, info) {
                                // eslint-disable-next-line no-console
                                console.log(selectedRowKeys)
                                setSelectedRows(rows)
                                setSelectedKeys(selectedRowKeys)
                            },
                            selectedRowKeys: selectedKeys,
                        }}
                        onRow={(row: any) => {
                            return {
                                onClick: (event) => {
                                    const newKeys = [...selectedKeys]
                                    if (newKeys.includes(row.id)) {
                                        let idx = newKeys.findIndex(
                                            (id) => id === row.id
                                        )

                                        const newRows = [...selectedRows]
                                        let rowIdx = newRows.findIndex(
                                            (rw) => rw.id === row.id
                                        )
                                        newKeys.splice(idx, 1)
                                        newRows.splice(rowIdx, 1)
                                        setSelectedKeys(newKeys)
                                        setSelectedRows(newRows)
                                        return
                                    } else {
                                        setSelectedKeys([
                                            ...selectedKeys,
                                            row.id,
                                        ])
                                        setSelectedRows([...selectedRows, row])
                                    }
                                }, // click row
                            }
                        }}
                        rowClassName={'hoverRow'}
                        rowKey={'id'}
                        bordered
                        scroll={{ x: 800 }}
                        pagination={false}
                        dataSource={payslips}
                        columns={payrollColumns}
                        summary={(pageData) => {
                            let totalShare = 0
                            let totalRate = 0
                            let totalGross = 0
                            let totalOvertimePay = 0
                            let totalNet = 0
                            let totalBond = 0

                            pageData.forEach(
                                ({
                                    salary,
                                    rate,
                                    overtime,
                                    netPay,
                                    shareDeduction,
                                    accidentBond,
                                }) => {
                                    totalGross += salary
                                    totalRate += rate
                                    totalOvertimePay += overtime
                                    totalNet += netPay
                                    totalShare += shareDeduction
                                    totalBond += accidentBond
                                }
                            )

                            return (
                                <>
                                    <Table.Summary.Row>
                                        <Table.Summary.Cell index={0}>
                                            Total
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell
                                            index={1}
                                        ></Table.Summary.Cell>
                                        <Table.Summary.Cell
                                            index={1}
                                        ></Table.Summary.Cell>
                                        <Table.Summary.Cell
                                            index={2}
                                        ></Table.Summary.Cell>
                                        <Table.Summary.Cell index={3}>
                                            <Statistic
                                                value={totalOvertimePay}
                                                precision={2}
                                                prefix="₱"
                                                prefixCls="₱"
                                            />
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={4}>
                                            <Typography.Text>
                                                <Statistic
                                                    value={totalGross}
                                                    precision={2}
                                                    prefix="₱"
                                                    prefixCls="₱"
                                                />
                                            </Typography.Text>
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={2}>
                                            <Statistic
                                                value={totalBond}
                                                precision={2}
                                                prefix="₱"
                                                prefixCls="₱"
                                            />
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={3}>
                                            <Statistic
                                                value={totalShare}
                                                precision={2}
                                                prefix="₱"
                                                prefixCls="₱"
                                            />
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={4}>
                                            <Statistic
                                                value={totalNet}
                                                precision={2}
                                                prefix="₱"
                                                prefixCls="₱"
                                                style={{
                                                    fontWeight: 'bold',
                                                }}
                                            />
                                        </Table.Summary.Cell>
                                    </Table.Summary.Row>
                                </>
                            )
                        }}
                    />
                </Col>
            </Row>
            {selectedRows.length > 0 ? (
                <Row justify={'end'}>
                    <Col>
                        <br />
                        <Card>
                            <Row gutter={[12, 12]}>
                                <Col>
                                    <Statistic
                                        title="Total selected employee"
                                        value={selectedRows.length}
                                    />
                                </Col>
                                <Col>
                                    <Statistic
                                        title="Total Gross"
                                        value={totals[0]}
                                        prefix="₱"
                                    />
                                </Col>
                                <Col>
                                    <Statistic
                                        title="Total Net"
                                        value={totals[1]}
                                        prefix="₱"
                                    />
                                </Col>
                            </Row>
                        </Card>
                        <br />
                        <Row gutter={[12, 12]}>
                            <Col span={12}>
                                <Button
                                    shape="round"
                                    size="large"
                                    block
                                    onClick={handleClearSelection}
                                >
                                    Clear
                                </Button>
                            </Col>
                            <Col span={12}>
                                {/* <Button type='primary' shape='round' size='large' block>
                                    Draft Payroll
                                </Button> */}
                            </Col>
                        </Row>
                    </Col>
                </Row>
            ) : null}
            <br />
            <br />
        </Modal>
    )
}

export default PayrollContainer
