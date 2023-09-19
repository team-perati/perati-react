import { db } from '../../../../app/boot'
import {
    // Button,
    // Card,
    Col,
    Modal,
    Row,
    Statistic,
    Table,
    // Statistic,
    // Table,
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
import { Personnel } from '@/domain/entities/Transport'
// import moment from 'moment'
import { ProFormDateRangePicker } from '@ant-design/pro-components'
import { useAppSelector } from '../../../../app/store'
import { shallowEqual } from 'react-redux'
import moment from 'moment'
import {
    // PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../../data/repositories/constants'
// import { Expense } from '@/domain/entities/SystemSettings'
import { Attendance } from '@/domain/entities/Attendance'
import { calculateTime } from '../../Scheduling/scheduleUtils'
// import ColumnGroup from 'antd/lib/table/ColumnGroup'
// import Column from 'antd/lib/table/Column'
import EditableTable from '../../../../app/components/EditableTable'
import "./index.css"
// const payrollColumns: any = [
//     {
//         title: 'Name',
//         width: 350,
//         dataIndex: 'name',
//         render(value: any, record: any, index: any) {
//             return (
//                 <Typography.Text
//                     style={{
//                         fontWeight: 'bold',
//                     }}
//                 >
//                     {value}
//                 </Typography.Text>
//             )
//         },
//     },
//     {
//         title: 'Rate',
//         dataIndex: 'rate',
//         render(value: any) {
//             return (
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
//     {
//         title: 'Regular Days present',
//         dataIndex: 'days',
//     },
//     {
//         title: 'Amount',
//         dataIndex: 'amount',
//         render(value: any) {
//             return (
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
//     {
//         title: 'Overtime Hours',
//         dataIndex: 'overtimeHours',
//     },
//     {
//         title: 'Overtime Pay',
//         dataIndex: 'overtime',
        
//         render(value: any) {
//             return (
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
//     {
//         title: 'Deductions',
//         dataIndex: 'deductions',
//         render(value: any) {
//             return (
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
//     {
//         title: 'Incentives',
//         dataIndex: 'incentives',
//         render(value: any) {
//             return (
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
//     {
//         title: 'Gross Pay',
//         dataIndex: 'salary',
//         render(value: any) {
//             return (
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
//     {
//         title: 'Net Pay',
//         dataIndex: 'netPay',
//         width:350,
//         render(value: any, record: any, index: any) {
//             // const overtimePayEquation = 1.25
//             // const otPay = Math.round(
//             //     (record.rate / 8) * overtimePayEquation
//             // )
//             // const regular = record.rate * record.peratiDays
//             // const otNet = otPay * record.totalExtraHours
//             // const incentives = record.incentives.
//             // const net = regular + incentives
//             return (
                
//                 <Statistic
//                     prefix={'₱'}
//                     value={value}
//                     precision={2}
//                     prefixCls="₱"
//                 />
//             )
//         },
//     },
// ]
const payrollColumns2: any = [
    {
        title: 'Name',
        dataIndex: 'name',
        width: 200,
    },
    {
        key: "regular",
        title: "Regular Work",
        children: [
            {
                title: 'Rate',
                dataIndex: 'rate',
            },
            {
                title: 'Days',
                dataIndex: 'days',
            },
            {
                title: 'Amount',
                dataIndex: 'amount',
            },
        ]
    },
    {
        title: "Overtime",
        key: "ot",
        children: [
            {
                title: 'OT Hours',
                dataIndex: 'overtimeHours',
            },
            {
                title: 'OT Pay',
                dataIndex: 'overtime',
                
            },
        ]
    },
   
    {
        title: 'Incentives',
        dataIndex: 'incentives',
    },
    {
        title: 'Gross Pay',
        dataIndex: 'salary',
    },
    {
        key: 'deductions',
        title: 'Deductions',
        children: [
            {
                title: 'SSS',
                dataIndex: 'sss',
            },
            {
                title: 'Pagibig',
                dataIndex: 'pagibig',
            },
            {
                title: 'PhilHealth',
                dataIndex: 'ph',
            },
        ]
    },
    {
        title: 'Net Pay',
        dataIndex: 'netPay',
        render(row: any, record: any){
            const totalDays = record.days
            const totalRegularPay = totalDays * record.rate
            
            const overtimePayEquation = 1.25

            const overtimePay = Math.round((record.rate / 8) * overtimePayEquation) * record.overtimeHours

            const gross = totalRegularPay + record.incentives + overtimePay
            const net = gross - record.sss - record.pagibig - record.ph
            return (
                <Statistic
                    value={net}
                    precision={2}
                    prefixCls="₱"
                />
            )
        }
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
    // const [driverPayslip, setDriverPayslip] = useState<any>({
    //     total: 0,
    //     data: [],
    // })
    // const [assistantPayslip, setAssistantPayslip] = useState<any>({
    //     total: 0,
    //     data: [],
    // })
    const [dates, setDates] = useState<any[]>([])
    // function getStartOfMonthUnix(formattedDate: string) {
    //     const startDate = moment(formattedDate, 'MMMM YYYY').startOf('month')
    //     return startDate.unix()
    // }

    const [payslips, setPayslips] = useState<any>([])
    const [, setNewPayslips] = useState<any>([])
    // const [, setTotalSalaries] = useState(0)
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
            const ref = collection(db, 'attendance')

            const q = query(
                ref,
                where('timeIn', '>=', startOfDay.startOf('day').unix()),
                where('timeIn', '<=', endOfDay.endOf('day').unix()),
                where('isRemoved', '==', false),
                where('partnerCode', '==', activeTeam),
                // where('tallied', '==', true),
                where('status', '==', 'done'),
                where('paymentStatus', '==', 'pending')
            )
            const snapshot = await getDocs(q)

            let employeeObj: any = {}
            // let driverSalaries = 0
            // let assistantSalaries = 0
            // let employeeSalaries = 0
            // const data: any = []
            const deductions: any  = {

            }
            const resp = snapshot.docs.map(async (dc) => {
                const attendanceData = dc.data() as Attendance

                if (attendanceData.driverId && attendanceData.assistantId) {
                    const ref = doc(
                        db,
                        PERSONNEL_REPOSITORY,
                        attendanceData.driverId
                    )
                    const assistantRef = doc(
                        db,
                        PERSONNEL_REPOSITORY,
                        attendanceData.assistantId
                    )

                    const driverData = (await getDoc(ref)).data() as Personnel

                    const assistantData: any = (
                        await getDoc(assistantRef)
                    ).data()
                    if (!assistantData) return
                    if (!driverData) return
                    const driverSalary = attendanceData.driverSalary || driverData.salary || 0
                    const assistantSalary = attendanceData.assistantSalary || assistantData.salary || 0

                    const driverName = `${driverData.lastName}, ${driverData.firstName}`
                    const assistantName = `${assistantData.lastName}, ${assistantData.firstName}`
                    // if (driverSalary) {
                    //     driverSalaries += driverSalary
                    // }
                    // if (assistantSalary) {
                    //     assistantSalaries += assistantSalary
                    // }
                    const driverId = attendanceData.driverId
                    const assistantId = attendanceData.assistantId
                    if(!deductions[driverId]) {
                        deductions[driverId] = {
                            sssDeduction: driverData.sssDeduction || 0,
                            philhealthDeduction: driverData.philhealthDeduction || 0,
                            pagibigDeduction: driverData.pagibigDeduction || 0,
                        }
                    }
                    if(!deductions[assistantId]) {
                        deductions[assistantId] = {
                            sssDeduction: assistantData.sssDeduction || 0,
                            philhealthDeduction: assistantData.philhealthDeduction || 0,
                            pagibigDeduction: assistantData.pagibigDeduction || 0,
                        }
                    }

                    if (!employeeObj[assistantId]) {
                        employeeObj[assistantId] = []
                    }
                    employeeObj[assistantId].push({
                        name: assistantName,
                        partnerName: driverName,
                        salary: assistantSalary,
                        rate: assistantSalary,
                        id: assistantId,
                        title: attendanceData?.title || '',
                        date: attendanceData.date,
                        driver: false,
                        shareDeduction:
                            assistantData.monthlyShareCapitalDeductions || 0,
                        accidentBond:
                            assistantData.bondFundAgainstAccident || 0,
                        url: assistantData.idUrl,
                        overtimeHours:
                            attendanceData?.assistantOvertimeHours || 0,
                        overtimePay: attendanceData?.assistantOvertimePay || 0,
                        incentives: attendanceData.assistantIncentives || 0,
                        shiftStartTime: attendanceData.shiftStartTime,
                        shiftEndTime: attendanceData.shiftEndTime,
                        revenue: attendanceData.totalRevenue,
                        cashReceived: attendanceData.totalCashReceived,
                        sss: 0,
                        ph: 0,
                        pagibig: 0,
                    })
                    if (!employeeObj[driverId]) {
                        employeeObj[driverId] = []
                    }

                    employeeObj[driverId].push({
                        name: driverName,
                        partnerName: assistantName,
                        salary: driverSalary,
                        rate: driverSalary,
                        id: driverId,
                        title: attendanceData?.title || '',
                        date: attendanceData.date,
                        driver: true,
                        shareDeduction:
                            driverData.monthlyShareCapitalDeductions || 0,
                        accidentBond: driverData.bondFundAgainstAccident || 0,
                        url: driverData.idUrl,
                        overtimeHours: attendanceData?.driverOvertimeHours || 0,
                        overtimePay: attendanceData?.driverOvertimePay || 0,
                        revenue: attendanceData.totalRevenue,
                        shiftStartTime: attendanceData.shiftStartTime,
                        shiftEndTime: attendanceData.shiftEndTime,
                        cashReceived: attendanceData.totalCashReceived,
                        incentives: attendanceData.driverIncentives || 0,
                        sss: 0,
                        ph: 0,
                        pagibig: 0,
                    })

                    return true
                }
                if (attendanceData.employeeId) {
                    const employeeId = attendanceData.employeeId as string
                    if (!employeeObj[employeeId]) {
                        employeeObj[employeeId] = []
                    }
                    // eslint-disable-next-line no-console
                    // console.log(attendanceData)

                    const ref = doc(db, PERSONNEL_REPOSITORY, employeeId)
                    const employeeData = (await getDoc(ref)).data() as Personnel

                    const employeeName = `${employeeData.lastName}, ${employeeData.firstName}`
                    // employeeSalaries += attendanceData.salary
                    employeeObj[employeeId].push({
                        name: employeeName,
                        salary: employeeData.salary,
                        rate: employeeData.salary,
                        id: employeeId,
                        title: attendanceData?.title || '',
                        date: attendanceData.date,
                        driver: false,
                        shareDeduction:
                            employeeData.monthlyShareCapitalDeductions || 0,
                        accidentBond: employeeData.bondFundAgainstAccident || 0,
                        url: employeeData.idUrl,
                        overtimeHours: attendanceData?.overtimeHours || 0,
                        overtimePay: attendanceData?.overtimePay || 0,
                        incentives: attendanceData?.incentives || 0,
                        shiftStartTime: attendanceData.shiftStartTime,
                        shiftEndTime: attendanceData.shiftEndTime,
                    })
                }
            })

            await Promise.all(resp)
            // const drivers: any = []
            // const assistants: any = []
            // let totalSalaries = 0
            const employees = Object.keys(employeeObj).map((key) => {
                let totalHours = 0
                // let totalExtraHours = 0
                // let employeeHours: any = {}
                let total = 0
                const data = employeeObj[key]
                let days = data ? data.length : 0
                if (days === 13) {
                    // eslint-disable-next-line no-console
                    // console.log(data)
                }
                let name = ''
                let url = ''
                // let isDriver = false
                let rate = 0
                let shareDeduction = 0
                // let accidentBond = 0
                let overtime = 0
                let amount = 0
                let incentives = 0
                let overtimeHours = 0
                data.forEach((datum: any) => {
                    const [hours,] = calculateTime(datum.shiftStartTime as number, datum.shiftEndTime as number)
                    // eslint-disable-next-line no-console
                    // console.log(key, hours, extraHours);
                    
                    total += datum.salary + datum.incentives + datum.overtimePay
                    if (!name) {
                        name = datum.name
                    }
                    rate = datum.rate
                    shareDeduction = datum.shareDeduction
                    // accidentBond = datum.accidentBond
                    url = datum.url
                    amount += datum.salary
                    overtime += datum.overtimePay
                    incentives += datum.incentives
                    overtimeHours += datum.overtimeHours
                    totalHours += hours
                    // totalExtraHours += extraHours
                    // isDriver = datum.driver
                })

                // const overtimePay = rate * 0.15555555 * overtime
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
                // totalSalaries += total
                return {
                    id: key,
                    salary: total,
                    days,
                    name,
                    rate,
                    peratiDays: totalHours / 8,
                    // totalExtraHours: totalExtraHours,
                    // accidentBond,
                    shareDeduction,
                    netPay: total,
                    url,
                    overtime,
                    incentives,
                    overtimeHours,
                    amount,
                    data,
                    sss: deductions[key]?.sssDeduction || 0,
                    pagibig: deductions[key]?.pagibigDeduction || 0,
                    ph: deductions[key]?.philhealthDeduction || 0
                }
            })
            // setTotalSalaries(totalSalaries)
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
    // const [selectedRows, setSelectedRows] = useState<any>([])
    // const [selectedKeys, setSelectedKeys] = useState<any[]>([])
    // const [totals, setTotals] = useState<any>([0, 0])
    // eslint-disable-next-line no-console
    // console.log(selectedKeys)
    // const handleClearSelection = () => {
    //     setTotals([0, 0])
    //     setSelectedKeys([])
    //     setSelectedRows([])
    // }
    // useEffect(() => {
    //     if (!selectedRows.length) {
    //         setTotals([0, 0])
    //         return
    //     }

    //     let total = 0
    //     let gross = 0
    //     selectedRows.forEach((row: any) => {
    //         gross += row.salary
    //         total += row.netPay
    //     })
    //     setTotals([gross, total])
    // }, [selectedRows])
    // eslint-disable-next-line no-console
    // console.log(newPayslips)

    return (
        <Modal
            open={true}
            onCancel={onCancel}
            centered
            footer={false}
            width={'1300px'}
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
            <EditableTable 
                
                title={
                    dates[0] && dates[1] && (
                        <Row>
                            <Typography.Paragraph
                                style={{ textAlign: 'center', marginBottom: 0 }}
                            >
                                BUS PERSONNEL SALARIES for the PERIOD from{' '}
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {dates[0]
                                            .format('MMMM DD-')}
                                    </Typography.Text>
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {dates[1]
                                            .format('DD, YYYY')}
                                    </Typography.Text>
                            </Typography.Paragraph>
                        </Row>
                    )
                }
                data={payslips}
                columns={payrollColumns2}
                onChange={setNewPayslips}
                
                expandable={{
                    expandRowByClick: true,
                    showExpandColumn: true,
                    // expandedRowClassName: () => 'expanded-row',
                    expandedRowRender: (record: any) => {
                        return (
                            <div >
                                <Table
                                    bordered
                                    pagination={{
                                        pageSize: 100,
                                    }}
                                    rowClassName={'expanded-row'}
                                    dataSource={record.data}
                                    columns={[
                                        {
                                            title: 'No.',
                                            dataIndex: 'rowNumber',
                                            key: 'rowNumber',
                                            render: (text: any, record: any, index: any) =>
                                                index + 1,
                                            // The render function displays the row number (index + 1) for each row
                                        },
                                        {
                                            title: 'Date',
                                            dataIndex: 'date',
                                            key: 'date',
                                            render(value: any, record: any) {
                                                // const [hours, extraHours] = calculateTime(record.shiftStartTime as number, record.shiftEndTime as number)
                                                return (
                                                    <div>
                                                        <span>
                                                            {moment(
                                                                value,
                                                                'ddd, MMMM DD, YYYY'
                                                            ).format(
                                                                'ddd • MM/DD•'
                                                            )}
                                                            {moment
                                                                .unix(
                                                                    record.shiftStartTime
                                                                )
                                                                .format(
                                                                    'HH:mm-'
                                                                )}
                                                            {moment
                                                                .unix(
                                                                    record.shiftEndTime
                                                                )
                                                                .format(
                                                                    'HH:mm'
                                                                )}
                                                        </span>
                                                    </div>
                                                )
                                            },
                                        },
                                        // {
                                        //     title: 'Name',
                                        //     dataIndex: 'name',
                                        //     key: 'name',
                                        // },
                                        {
                                            title: 'Partner',
                                            dataIndex: 'partnerName',
                                            key: 'partnerName',
                                        },
                                        {
                                            title: 'Title',
                                            dataIndex: 'title',
                                            key: 'title',
                                        },
                                        {
                                            title: 'Incentives',
                                            dataIndex: 'incentives',
                                            key: 'incentives',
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
                                            title: 'Overtime Pay/Hours',
                                            dataIndex: 'overtimePay',
                                            key: 'overtimePay',

                                            render(
                                                value: any,
                                                record: any
                                            ) {
                                                return (
                                                    <Row>
                                                        <Col span={24}>
                                                            <Statistic
                                                                prefix={'₱'}
                                                                value={
                                                                    value
                                                                }
                                                                valueRender={(
                                                                    node
                                                                ) => {
                                                                    return (
                                                                        <Typography.Text>
                                                                            {
                                                                                node
                                                                            }{' '}
                                                                            /{' '}
                                                                            {
                                                                                record.overtimeHours
                                                                            }

                                                                            h
                                                                        </Typography.Text>
                                                                    )
                                                                }}
                                                                precision={
                                                                    2
                                                                }
                                                                prefixCls="₱"
                                                            />
                                                        </Col>
                                                    </Row>
                                                )
                                            },
                                        },
                                        {
                                            title: 'Fare Revenue',
                                            dataIndex: 'revenue',
                                            key: 'revenue',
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
                                            title: 'Cash Remittance',
                                            dataIndex: 'cashReceived',
                                            key: 'cashReceived',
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
                                    ]}
                                />
                            </div>
                        )
                    },
                    rowExpandable: (record: any) =>
                        record.name !== 'Not Expandable',
                        
                }}
            />
            {/* <Row>
                <Col span={24}>
                    <Table
                        expandable={{
                            expandedRowRender: (record) => {
                                return (
                                    <Table
                                        bordered
                                        pagination={{
                                            pageSize: 100,
                                        }}
                                        dataSource={record.data}
                                        columns={[
                                            {
                                                title: 'No.',
                                                dataIndex: 'rowNumber',
                                                key: 'rowNumber',
                                                render: (text, record, index) =>
                                                    index + 1,
                                                // The render function displays the row number (index + 1) for each row
                                            },
                                            {
                                                title: 'Date',
                                                dataIndex: 'date',
                                                key: 'date',
                                                render(value, record) {
                                                    const [hours, extraHours] = calculateTime(record.shiftStartTime as number, record.shiftEndTime as number)
                                                    return (
                                                        <div>
                                                            <span>
                                                                {moment(
                                                                    value,
                                                                    'ddd, MMMM DD, YYYY'
                                                                ).format(
                                                                    'ddd • MM/DD•'
                                                                )}
                                                                {moment
                                                                    .unix(
                                                                        record.shiftStartTime
                                                                    )
                                                                    .format(
                                                                        'HH:mm-'
                                                                    )}
                                                                {moment
                                                                    .unix(
                                                                        record.shiftEndTime
                                                                    )
                                                                    .format(
                                                                        'HH:mm'
                                                                    )}
                                                            </span>
                                                        </div>
                                                    )
                                                },
                                            },
                                            // {
                                            //     title: 'Name',
                                            //     dataIndex: 'name',
                                            //     key: 'name',
                                            // },
                                            {
                                                title: 'Partner',
                                                dataIndex: 'partnerName',
                                                key: 'partnerName',
                                            },
                                            {
                                                title: 'Title',
                                                dataIndex: 'title',
                                                key: 'title',
                                            },
                                            {
                                                title: 'Incentives',
                                                dataIndex: 'incentives',
                                                key: 'incentives',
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
                                                title: 'Overtime Pay/Hours',
                                                dataIndex: 'overtimePay',
                                                key: 'overtimePay',

                                                render(
                                                    value: any,
                                                    record: any
                                                ) {
                                                    return (
                                                        <Row>
                                                            <Col span={24}>
                                                                <Statistic
                                                                    prefix={'₱'}
                                                                    value={
                                                                        value
                                                                    }
                                                                    valueRender={(
                                                                        node
                                                                    ) => {
                                                                        return (
                                                                            <Typography.Text>
                                                                                {
                                                                                    node
                                                                                }{' '}
                                                                                /{' '}
                                                                                {
                                                                                    record.overtimeHours
                                                                                }

                                                                                h
                                                                            </Typography.Text>
                                                                        )
                                                                    }}
                                                                    precision={
                                                                        2
                                                                    }
                                                                    prefixCls="₱"
                                                                />
                                                            </Col>
                                                        </Row>
                                                    )
                                                },
                                            },
                                            {
                                                title: 'Fare Revenue',
                                                dataIndex: 'revenue',
                                                key: 'revenue',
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
                                                title: 'Cash Remittance',
                                                dataIndex: 'cashReceived',
                                                key: 'cashReceived',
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
                                        ]}
                                    />
                                )
                            },
                            rowExpandable: (record) =>
                                record.name !== 'Not Expandable',
                        }}
                        // rowSelection={{
                        //     onChange(selectedRowKeys, rows, info) {
                        //         // eslint-disable-next-line no-console
                        //         // console.log(selectedRowKeys)
                        //         setSelectedRows(rows)
                        //         setSelectedKeys(selectedRowKeys)
                        //     },
                        //     selectedRowKeys: selectedKeys,
                        // }}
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
                        // columns={payrollColumns}
                        summary={(pageData) => {
                            let totalShare = 0
                            let totalRate = 0
                            let totalGross = 0
                            let totalOvertimePay = 0
                            let totalNet = 0
                            let totalBond = 0
                            let totalAmount = 0
                            let totalDays = 0

                            pageData.forEach(
                                ({
                                    salary,
                                    rate,
                                    overtime,
                                    netPay,
                                    shareDeduction,
                                    incentives,
                                    amount,
                                    days,
                                }) => {
                                    totalGross += salary
                                    totalRate += rate
                                    totalOvertimePay += overtime
                                    totalNet += netPay
                                    totalShare += shareDeduction
                                    totalBond += incentives
                                    totalAmount += amount
                                    totalDays += days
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
                                            index={1}
                                        ></Table.Summary.Cell>
                                        <Table.Summary.Cell index={2}>
                                            {totalDays}
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell
                                            index={1}
                                        ></Table.Summary.Cell>
                                        <Table.Summary.Cell index={3}>
                                            <Statistic
                                                value={totalAmount}
                                                precision={2}
                                                prefix="₱"
                                                prefixCls="₱"
                                            />
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={3}>
                                            <Statistic
                                                value={totalOvertimePay}
                                                precision={2}
                                                prefix="₱"
                                                prefixCls="₱"
                                            />
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={2}>
                                            <Statistic
                                                value={totalBond}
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
                    >
                            <Column title="Name" dataIndex="name" key="name" />
                        <ColumnGroup title="Regular Work">
                            <Column title="Basic Rate" dataIndex="rate" key="rate" />
                            <Column title="No Of Days" dataIndex="days" key="days" />
                            <Column title="Amount" dataIndex="amount" key="amount" />
                        </ColumnGroup>
                        <ColumnGroup title="Overtime">
                            <Column title="Hours" dataIndex="overtimeHours" key="overtimeHours" />
                            <Column title="OT Pay" dataIndex="overtime" key="overtime" />
                        </ColumnGroup>
                        <Column title="Incentives" dataIndex="incentives" key="incentives" />
                        <ColumnGroup title="Deductions">
                            <Column title="SSS" dataIndex="sss" key="sss" />
                            <Column title="PagIBIG" dataIndex="pagibig" key="pagibig" />
                            <Column title="PhilHealth" dataIndex="ph" key="ph" />
                        </ColumnGroup>
                        <Column title="Gross Pay" dataIndex="netPay" key="netPay" />
                        
                    </Table>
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
                            </Col>
                        </Row>
                    </Col>
                </Row>
            ) : null} */}
            <br />
            <br />
        </Modal>
    )
}

export default PayrollContainer
