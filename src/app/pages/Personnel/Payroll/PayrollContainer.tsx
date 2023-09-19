import { db } from '../../../../app/boot'
import {
    Checkbox,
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
    message,
} from 'antd'
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    updateDoc,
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
    PAYROLLS_REPOSITORY,
    // PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
    busPersonnelRoles,
} from '../../../../data/repositories/constants'
// import { Expense } from '@/domain/entities/SystemSettings'
import { Attendance } from '@/domain/entities/Attendance'
import { calculateTime } from '../../Scheduling/scheduleUtils'
// import ColumnGroup from 'antd/lib/table/ColumnGroup'
// import Column from 'antd/lib/table/Column'
import EditableTable from '../../../../app/components/EditableTable'
import './index.css'
import { calculateWorkTime } from '../../My/MyTeam/hrUtils'
function PayrollContainer({
    onCancel,
    data,
}: {
    onCancel: () => void
    data: any
}) {
    const { activeTeam, teamName, hr, email } = useAppSelector(
        (state) => ({
            // styles: state.styles,
            // // totalExpenses:
            email: state.auth.user.email,
            teamName: state.team.selectedTeamData.name,
            hr: state.team.selectedTeamData.hr,
            //     totalCollection:
            //         state.team.selectedTeamData?.financialPerformance?.totalCollection || 0,
            // expenses: state.expense.expenses,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const [dates, setDates] = useState<any[]>([])
    const [payroll, setPayroll] = useState<any>(undefined)
    const [payslips, setPayslips] = useState<any>([])
    const [newPayslip, setNewPayslip] = useState<any>(undefined)
    const [isEdit, setIsEdit] = useState(false)
    // const [, setTotalSalaries] = useState(0)
    useEffect(() => {
        // eslint-disable-next-line no-console
        // console.log(data)
        if (data && data.data) {
            setPayslips(data.data)
            setIsEdit(data.status === 'done' ? false : true)
            setPayroll(data)
            setDeductions({
                sss: data.sss,
                pagibig: data.pagibig,
                ph: data.ph,
            })
            return
        }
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
            const deductions: any = {}
            const resp = snapshot.docs.map(async (dc) => {
                const attendanceData = dc.data() as Attendance
                const attendanceId = dc.id
                // eslint-disable-next-line no-console
                // console.log(
                //     attendanceData.shiftStartTime,
                //     attendanceData.timeIn
                // )
                // eslint-disable-next-line no-console
                // console.log(attendanceData.shiftEndTime, attendanceData.timeOut)

                const timeIn =
                    attendanceData.shiftStartTime || attendanceData.timeIn
                const timeOut =
                    attendanceData.shiftEndTime || attendanceData.timeOut
                if (attendanceData.driverId && attendanceData.assistantId) {
                    const workTime = calculateWorkTime(
                        moment.unix(timeIn).format('HH:mm'),
                        moment.unix(timeOut).format('HH:mm'),
                        hr,
                        true
                    )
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
                    const driverSalary =
                        attendanceData.driverSalary || driverData.salary || 0
                    const assistantSalary =
                        attendanceData.assistantSalary ||
                        assistantData.salary ||
                        0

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
                    if (!deductions[driverId]) {
                        deductions[driverId] = {
                            sssDeduction: driverData.sssDeduction || 0,
                            philhealthDeduction:
                                driverData.philhealthDeduction || 0,
                            pagibigDeduction: driverData.pagibigDeduction || 0,
                            role: 'driver',
                        }
                    }
                    if (!deductions[assistantId]) {
                        deductions[assistantId] = {
                            sssDeduction: assistantData.sssDeduction || 0,
                            philhealthDeduction:
                                assistantData.philhealthDeduction || 0,
                            pagibigDeduction:
                                assistantData.pagibigDeduction || 0,
                            role: 'assistant',
                        }
                    }

                    if (!employeeObj[assistantId]) {
                        employeeObj[assistantId] = []
                    }
                    employeeObj[assistantId].push({
                        attendanceId,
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
                        timeIn,
                        timeOut,
                        minutesLate: workTime.minutesLate,
                        hoursRendered: workTime.hours,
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
                        attendanceId,
                        name: driverName,
                        partnerName: assistantName,
                        salary: driverSalary,
                        rate: driverSalary,
                        id: driverId,
                        title: attendanceData?.title || '',
                        date: attendanceData.date,
                        driver: false,
                        isBusPersonnel: true,
                        shareDeduction:
                            driverData.monthlyShareCapitalDeductions || 0,
                        accidentBond: driverData.bondFundAgainstAccident || 0,
                        url: driverData.idUrl,
                        overtimeHours: attendanceData?.driverOvertimeHours || 0,
                        overtimePay: attendanceData?.driverOvertimePay || 0,
                        revenue: attendanceData.totalRevenue,
                        timeIn,
                        timeOut,
                        minutesLate: workTime.minutesLate,
                        hoursRendered: workTime.hours,
                        cashReceived: attendanceData.totalCashReceived,
                        incentives: attendanceData.driverIncentives || 0,
                        sss: 0,
                        ph: 0,
                        pagibig: 0,
                    })

                    return true
                }
                if (attendanceData.employeeId) {
                    const timeIn = attendanceData.timeIn
                    const timeOut = attendanceData.timeOut
                    const employeeId = attendanceData.employeeId as string

                    const isBusPersonnel = busPersonnelRoles.includes(
                        attendanceData.employeeRole
                    )
                    const workTime = calculateWorkTime(
                        moment.unix(timeIn).format('HH:mm'),
                        moment.unix(timeOut).format('HH:mm'),
                        hr,
                        false
                    )
                    // eslint-disable-next-line no-console
                    // console.log(workTime, moment.unix(timeIn).format("HH:mm"), hr.firstShiftIn, hr.officeShiftIn, isBusPersonnel, attendanceData.employeeRole);

                    if (!employeeObj[employeeId]) {
                        employeeObj[employeeId] = []
                    }
                    // eslint-disable-next-line no-console
                    // console.log(attendanceData)

                    const ref = doc(db, PERSONNEL_REPOSITORY, employeeId)
                    const employeeData = (await getDoc(ref)).data() as Personnel

                    if (!deductions[employeeId]) {
                        deductions[employeeId] = {
                            sssDeduction: employeeData.sssDeduction || 0,
                            philhealthDeduction:
                                employeeData.philhealthDeduction || 0,
                            pagibigDeduction:
                                employeeData.pagibigDeduction || 0,
                            role: employeeData.role,
                        }
                    }
                    const employeeName = `${employeeData.lastName}, ${employeeData.firstName}`
                    // employeeSalaries += attendanceData.salary
                    employeeObj[employeeId].push({
                        attendanceId,
                        name: employeeName,
                        salary: employeeData.salary,
                        rate: employeeData.salary,
                        id: employeeId,
                        title: attendanceData?.title || '',
                        date: attendanceData.date,
                        isBusPersonnel,
                        driver: false,
                        shareDeduction:
                            employeeData.monthlyShareCapitalDeductions || 0,
                        accidentBond: employeeData.bondFundAgainstAccident || 0,
                        url: employeeData.idUrl,
                        overtimeHours: attendanceData?.overtimeHours || 0,
                        overtimePay: attendanceData?.overtimePay || 0,
                        incentives: attendanceData?.incentives || 0,
                        timeIn,
                        timeOut,
                        minutesLate: workTime.minutesLate,
                        hoursRendered: workTime.hours,
                        sss: 0,
                        ph: 0,
                        pagibig: 0,
                    })
                }
            })

            await Promise.all(resp)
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
                    const [hours] = calculateTime(
                        datum.shiftStartTime as number,
                        datum.shiftEndTime as number
                    )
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
                    ph: deductions[key]?.philhealthDeduction || 0,
                    isBusPersonnel: busPersonnelRoles.includes(
                        deductions[key].role
                    ),
                    sssFinal: 0,
                    philhealthFinal: 0,
                    pagibigFinal: 0,
                }
            })
            setPayslips(
                employees.sort((a: any, b: any) => a.name.localeCompare(b.name))
            )
        }
        main()
    }, [dates, activeTeam, hr, data])
    const [open, setOpen] = useState(false)
    const dateRef = useRef(null)
    const [deductions, setDeductions] = useState({
        sss: false,
        pagibig: false,
        ph: false,
    })

    const handleSubmit = async () => {
        // eslint-disable-next-line no-console
        // console.log(newPayslip)
        let totalPayrollAmount = 0
        const fixedPayslip = newPayslip.map((payslip: any) => {
            const obj: any = {}
            Object.keys(payslip).forEach((pay) => {
                const value = payslip[pay]
                const isNumber =
                    pay !== 'id' && pay !== 'data' && pay !== 'name'
                obj[pay] = isNumber ? parseFloat(value) : value
            })
            const rate = obj.rate
            const days = obj.days
            const amount = rate * days
            const overtimeHours = obj.overtimeHours

            const overtimePayEquation = 1.25
            const OTrate = Math.round(rate / 8)
            const overtimePay = OTrate * overtimePayEquation * overtimeHours
            const incentives = obj.incentives
            const gross = amount + incentives + overtimePay
            // obj['sssFinal'] = 0
            // obj['pagibigFinal'] = 0
            // obj['philhealthFinal'] = 0
            if (deductions.sss) {
                // net -= parseFloat(obj.sss)
                obj['sssFinal'] = obj.sss
            }
            if (deductions.pagibig) {
                // net -= parseFloat(obj.pagibig)
                obj['pagibigFinal'] = obj.pagibig
            }
            if (deductions.ph) {
                // net -= parseFloat(obj.ph)
                obj['philhealthFinal'] = obj.ph
            }
            let net =
                gross -
                obj['sssFinal'] -
                obj['pagibigFinal'] -
                obj['philhealthFinal']

            totalPayrollAmount += net
            obj['netPay'] = net
            obj['salary'] = gross
            obj['overtime'] = overtimePay
            return obj
        })
        const payrollPayload = {
            start: dates[0].unix(),
            end: dates[1].unix(),
            data: fixedPayslip,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            partnerCode: activeTeam,
            status: 'pending',
            totalPayrollAmount,
            ...deductions,
            isRemoved: false,
        }
        // eslint-disable-next-line no-console
        console.log(payrollPayload)
        const ref = collection(db, PAYROLLS_REPOSITORY)
        await addDoc(ref, payrollPayload)
        message.success('Successfully created payroll')
        setNewPayslip(undefined)
        onCancel()
    }

    const handleChange = (records: any) => {
        // eslint-disable-next-line no-console
        // console.log(records)
        setNewPayslip(records)
    }

    const handleUpdate = async () => {
        // eslint-disable-next-line no-console
        // console.log(payroll, newPayslip)
        let totalPayrollAmount = 0
        const fixedPayslip = newPayslip.map((payslip: any) => {
            const obj: any = {}
            Object.keys(payslip).forEach((pay) => {
                const value = payslip[pay]
                const isNumber =
                    pay !== 'id' && pay !== 'data' && pay !== 'name'
                obj[pay] = isNumber ? parseFloat(value) : value
            })
            const rate = obj.rate
            const days = obj.days
            const amount = rate * days
            const overtimeHours = obj.overtimeHours

            const overtimePayEquation = 1.25
            const OTrate = Math.round(rate / 8)
            const overtimePay = OTrate * overtimePayEquation * overtimeHours
            const incentives = obj.incentives
            const gross = amount + incentives + overtimePay
            obj['sssFinal'] = 0
            obj['pagibigFinal'] = 0
            obj['philhealthFinal'] = 0
            if (deductions.sss) {
                // net -= parseFloat(obj.sss)
                obj['sssFinal'] = obj.sss
            }
            if (deductions.pagibig) {
                // net -= parseFloat(obj.pagibig)
                obj['pagibigFinal'] = obj.pagibig
            }
            if (deductions.ph) {
                // net -= parseFloat(obj.ph)
                obj['philhealthFinal'] = obj.ph
            }
            let net =
                gross -
                obj['sssFinal'] -
                obj['pagibigFinal'] -
                obj['philhealthFinal']

            totalPayrollAmount += net

            obj['netPay'] = net
            obj['salary'] = gross
            obj['overtime'] = overtimePay
            return obj
        })
        const updatePayrollPayload: any = {
            data: fixedPayslip,
            modified: moment().unix(),
            modifiedBy: email,
            totalPayrollAmount,
            ...deductions,
        }
        // eslint-disable-next-line no-console
        // console.log(updatePayrollPayload)
        const ref = doc(db, PAYROLLS_REPOSITORY, payroll.id)
        await updateDoc(ref, updatePayrollPayload)
        message.success('Successfully updated payroll')
        setNewPayslip(undefined)
        onCancel()
        setPayroll(undefined)
    }

    useEffect(() => {
        const data = payslips.map((datum: any) => {
            return {
                ...datum,
                sssFinal: deductions.sss ? datum.sss : 0,
                pagibigFinal: deductions.pagibig ? datum.pagibig : 0,
                philhealthFinal: deductions.ph ? datum.ph : 0,
            }
        })
        setNewPayslip(data)
    }, [deductions, payslips, isEdit])

    // eslint-disable-next-line no-console
    // console.log(payslips, newPayslip)

    return (
        <Modal
            open={true}
            onCancel={onCancel}
            onOk={isEdit ? handleUpdate : handleSubmit}
            okText={isEdit ? 'UPDATE' : 'SUBMIT AS DRAFT'}
            footer={!isEdit && payroll && payroll.status ==='done' ? false : newPayslip ? undefined : false}
            okButtonProps={{
                size: 'large',
                shape: 'round',
                style: isEdit
                    ? {
                          border: 'none',
                          backgroundColor: 'green',
                      }
                    : undefined,
                type: 'primary',
                color: isEdit ? 'white' : undefined,
            }}
            cancelButtonProps={{
                size: 'large',
                shape: 'round',
                danger: true,
            }}
            centered
            destroyOnClose
            width={'1300px'}
            title={
                isEdit || payroll ? (
                    <Typography.Title level={4} style={{ marginBottom: 0 }}>
                        Update Payroll: from{' '}
                        {moment.unix(payroll.start).format('MMMM DD')} to{' '}
                        {moment.unix(payroll.end).format('MMMM DD YYYY')}
                    </Typography.Title>
                ) : (
                    <Typography.Title level={4} style={{ marginBottom: 0 }}>
                        {teamName}'s Employee Payroll
                    </Typography.Title>
                )
            }
        >
            {isEdit || payroll && payroll.status === 'done' ? null : (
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
            )}
            <Row>
                <Typography.Text style={{ fontWeight: 'bolder' }}>
                    Enable Deduction
                </Typography.Text>
            </Row>
            <Row>
                <Checkbox
                    disabled={payroll && payroll.status === 'done'}
                    checked={deductions.sss}
                    name="sss"
                    onChange={(e) =>
                        setDeductions({
                            ...deductions,
                            sss: e.target.checked,
                        })
                    }
                >
                    SSS Deduction
                </Checkbox>
                <Checkbox
                    disabled={payroll && payroll.status === 'done'}
                    checked={deductions.pagibig}
                    name="pagibig"
                    onChange={(e) =>
                        setDeductions({
                            ...deductions,
                            pagibig: e.target.checked,
                        })
                    }
                >
                    Pag-IBIG Deduction
                </Checkbox>
                <Checkbox
                    disabled={!isEdit && payroll && payroll.status === 'done'}
                    checked={deductions.ph}
                    name="ph"
                    onChange={(e) =>
                        setDeductions({
                            ...deductions,
                            ph: e.target.checked,
                        })
                    }
                >
                    PhilHealth Deduction
                </Checkbox>
            </Row>
            <br />
            <br />
            <EditableTable
                withActions={payroll && payroll.status === 'done' ? false : true}
                title={
                    dates[0] &&
                    dates[1] && (
                        <div>
                            <Typography.Paragraph
                                style={{ textAlign: 'center', marginBottom: 0 }}
                            >
                                SALARIES for the PERIOD from{' '}
                                <Typography.Text style={{ fontWeight: 'bold' }}>
                                    {dates[0].format('MMMM DD-')}
                                </Typography.Text>
                                <Typography.Text style={{ fontWeight: 'bold' }}>
                                    {dates[1].format('DD, YYYY')}
                                </Typography.Text>
                            </Typography.Paragraph>
                        </div>
                    )
                }
                data={payslips}
                columns={
                    [
                        {
                            title: 'Name',
                            dataIndex: 'name',
                            width: 200,
                        },
                        {
                            key: 'regular',
                            title: 'Regular Work',
                            children: [
                                {
                                    title: 'Rate',
                                    dataIndex: 'rate',
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                },
                                {
                                    title: 'Days',
                                    dataIndex: 'days',
                                    type: 'number',
                                    render(row: any, record: any) {
                                        return parseFloat(record.days)
                                    },
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                },
                                {
                                    title: 'Amount',
                                    dataIndex: 'amount',
                                    render(row: any, record: any) {
                                        return (
                                            parseFloat(record.rate) *
                                            parseFloat(record.days)
                                        )
                                    },
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                },
                            ],
                        },
                        {
                            title: 'Overtime',
                            key: 'ot',
                            children: [
                                {
                                    title: 'OT Hours',
                                    dataIndex: 'overtimeHours',
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                },
                                {
                                    title: 'OT Pay',
                                    dataIndex: 'overtime',
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                    render(row: any, record: any) {
                                        const overtimePayEquation = 1.25
                                        const rate = Math.round(
                                            parseFloat(record.rate) / 8
                                        )
                                        const overtimePay =
                                            rate *
                                            overtimePayEquation *
                                            parseFloat(record.overtimeHours)
                                        return overtimePay
                                    },
                                },
                            ],
                        },

                        {
                            title: 'Incentives',
                            dataIndex: 'incentives',
                            formItemProps: {
                                fieldProps: {
                                    type: 'number',
                                },
                            },
                        },
                        {
                            title: 'Gross Pay',
                            dataIndex: 'salary',
                            formItemProps: {
                                fieldProps: {
                                    type: 'number',
                                },
                            },
                            render(row: any, record: any) {
                                const overtimePayEquation = 1.25
                                const rate = Math.round(
                                    parseFloat(record.rate) / 8
                                )
                                const overtimePay =
                                    rate *
                                    overtimePayEquation *
                                    parseFloat(record.overtimeHours)
                                const amount =
                                    parseFloat(record.rate) *
                                    parseFloat(record.days)
                                return (
                                    amount +
                                    parseFloat(record.incentives) +
                                    overtimePay
                                )
                            },
                        },
                        {
                            key: 'deductions',
                            title: 'Deductions',
                            children: [
                                {
                                    title: 'SSS',
                                    dataIndex: 'sss',
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                    render(row: any) {
                                        if (deductions.sss)
                                            return parseFloat(row)
                                        return 0
                                    },
                                },
                                {
                                    title: 'Pagibig',
                                    dataIndex: 'pagibig',
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                    render(row: any) {
                                        if (deductions.pagibig)
                                            return parseFloat(row)
                                        return 0
                                    },
                                },
                                {
                                    title: 'PhilHealth',
                                    dataIndex: 'ph',
                                    formItemProps: {
                                        fieldProps: {
                                            type: 'number',
                                        },
                                    },
                                    render(row: any) {
                                        if (deductions.ph)
                                            return parseFloat(row)
                                        return 0
                                    },
                                },
                            ],
                        },
                        {
                            title: 'Net Pay',
                            dataIndex: 'netPay',
                            formItemProps: {
                                fieldProps: {
                                    type: 'number',
                                },
                            },
                            render(row: any, record: any) {
                                const otRate = Math.round(
                                    parseFloat(record.rate) / 8
                                )
                                const totalRegularPay =
                                    parseFloat(record.days) *
                                    parseFloat(record.rate)

                                const overtimePayEquation = 1.25

                                const overtimePay =
                                    otRate *
                                    overtimePayEquation *
                                    parseFloat(record.overtimeHours)

                                const gross =
                                    totalRegularPay +
                                    parseFloat(record.incentives) +
                                    overtimePay
                                let net = gross
                                if (deductions.sss) {
                                    net -= parseFloat(record.sss)
                                }
                                if (deductions.pagibig) {
                                    net -= parseFloat(record.pagibig)
                                }
                                if (deductions.ph) {
                                    net -= parseFloat(record.ph)
                                }
                                return net
                            },
                        },
                    ] as any
                }
                onChange={handleChange}
                expandable={{
                    expandRowByClick: true,
                    showExpandColumn: true,
                    // expandedRowClassName: () => 'expanded-row',
                    expandedRowRender: (record: any) => {
                        const isBusPersonnel = record.isBusPersonnel
                        const busColumns = [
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
                                                    'MMM DD, YYYY'
                                                ).format('ddd • MM/DD • ')}
                                                {moment
                                                    .unix(record.timeIn)
                                                    .format('h:mmA-')}
                                                {moment
                                                    .unix(record.timeOut)
                                                    .format('h:mmA')}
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
                                render(value: any, record: any) {
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Statistic
                                                    prefix={'₱'}
                                                    value={value}
                                                    valueRender={(node) => {
                                                        return (
                                                            <Typography.Text>
                                                                {node} /{' '}
                                                                {
                                                                    record.overtimeHours
                                                                }
                                                                h
                                                            </Typography.Text>
                                                        )
                                                    }}
                                                    precision={2}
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
                        ]
                        const employeeColumns = [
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
                                                    'MMM DD, YYYY'
                                                ).format('ddd • MM/DD • ')}
                                                {moment
                                                    .unix(record.timeIn)
                                                    .format('h:mmA-')}
                                                {moment
                                                    .unix(record.timeOut)
                                                    .format('h:mmA')}
                                            </span>
                                        </div>
                                    )
                                },
                            },
                            {
                                title: 'Hours Rendered',
                                dataIndex: 'hoursRendered',
                                key: 'hoursRendered',
                            },
                            {
                                title: 'Minutes Late',
                                dataIndex: 'minutesLate',
                                key: 'minutesLate',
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

                                render(value: any, record: any) {
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Statistic
                                                    prefix={'₱'}
                                                    value={value}
                                                    valueRender={(node) => {
                                                        return (
                                                            <Typography.Text>
                                                                {node} /{' '}
                                                                {
                                                                    record.overtimeHours
                                                                }
                                                                h
                                                            </Typography.Text>
                                                        )
                                                    }}
                                                    precision={2}
                                                    prefixCls="₱"
                                                />
                                            </Col>
                                        </Row>
                                    )
                                },
                            },
                        ]

                        const columns = isBusPersonnel
                            ? busColumns
                            : employeeColumns
                        return (
                            <div>
                                <Table
                                    bordered
                                    pagination={{
                                        pageSize: 100,
                                    }}
                                    rowClassName={'expanded-row'}
                                    dataSource={record.data}
                                    columns={columns}
                                />
                            </div>
                        )
                    },
                    rowExpandable: (record: any) =>
                        record.name !== 'Not Expandable',
                }}
            />
            <br />
            <br />
        </Modal>
    )
}

export default PayrollContainer
