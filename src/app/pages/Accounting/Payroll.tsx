/* eslint-disable no-unused-vars */
import { useAppSelector } from '../../../app/store'
import { db, storage } from '../../../app/boot'
import {
    PAYROLLS_REPOSITORY,
    PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../data/repositories/constants'
import {
    Typography,
    Table,
    Badge,
    Button,
    Col,
    Row,
    Upload,
    Grid,
    UploadProps,
    message,
} from 'antd'
import {
    collection,
    query,
    where,
    getDocs,
    doc,
    setDoc,
} from 'firebase/firestore'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import PayrollContainer from '../Personnel/Payroll/PayrollContainer'
import { DatabaseFilled } from '@ant-design/icons'
import {
    ModalForm,
    ProCard,
    ProFormDateRangePicker,
    ProFormDigit,
    ProFormSelect,
} from '@ant-design/pro-components'
import Papa from 'papaparse'
import { Personnel } from '@/domain/entities/Transport'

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
    const handleChange: UploadProps['onChange'] = (info: any) => {
        Papa.parse(info.file.originFileObj, {
            header: true,
            skipEmptyLines: true,
            complete: function (results) {
                const rowsArray: any[] = []
                const valuesArray: any[] = []

                // Iterating data to get column name and their values
                results.data.forEach((d: any) => {
                    rowsArray.push(Object.keys(d))
                    valuesArray.push(Object.values(d))
                })

                // Parsed Data Response in array format
                setParsedData(results.data)

                // Filtered Column Names
                setTableRows(rowsArray[0])

                // Filtered Values
                setValues(valuesArray)
                handleShowImporter(
                    rowsArray[0].map((val: any) => ({
                        value: val,
                        label: val,
                    })),
                    valuesArray
                )
            },
        })
        // if (info.file.status === 'uploading') {
        //     setLoading(true)
        //     // handleUploadChange(info)
        //     return
        // }
        // if (info.file.status === 'done') {
        //     // Get this url from response in real world.
        //     getBase64(info.file.originFileObj as any, (url: any) => {
        //         setLoading(false)
        //         setImageUrl(url)
        //     })
        // }
    }

    const [, setImageUrl] = useState<string>()
    const [, setLoading] = useState(false)
    // eslint-disable-next-line no-unused-vars
    const handleUploadChange = async (files: any) => {
        const logoRef = ref(
            storage,
            `/${activeTeam}/personnel/${moment().unix()}/${files.file.name}`
        )
        const uploadTask = uploadBytesResumable(
            logoRef,
            files.file.originFileObj
        )
        uploadTask.on(
            'state_changed',
            (snapshot) => {
                // Observe state change events such as progress, pause, and resume
                // Get task progress, including the number of bytes uploaded and the total number of bytes to be uploaded
                switch (snapshot.state) {
                    case 'paused':
                        // eslint-disable-next-line no-console
                        console.log('Upload is paused')
                        break
                    case 'running':
                        // eslint-disable-next-line no-console
                        console.log('Upload is running')
                        break
                }
            },
            (error) => {
                message.error(error.message)
                // Handle unsuccessful uploads
                setLoading(false)
            },
            () => {
                // Handle successful uploads on complete
                // For instance, get the download URL: https://firebasestorage.googleapis.com/...
                getDownloadURL(uploadTask.snapshot.ref).then(
                    async (downloadURL) => {
                        setImageUrl(downloadURL)
                        setLoading(false)

                        message.success('Success')
                    }
                )
            }
        )
    }

    const [importer, setImporter] = useState<any>({
        show: false,
        columns: [],
        data: undefined,
    })
    const [showCreatePayroll, setShowCreatePayroll] = useState(false)
    const handleShowImporter = (columns: any[], data: any) => {
        setImporter({
            ...importer,
            show: true,
            columns,
            data,
        })
    }
    const handleShowPayrollDate = () => {
        setShowCreatePayroll(true)
    }
    const handleCancelPayrollDate = () => {
        setShowCreatePayroll(false)
    }

    const handleCloseImporter = () => {
        setImporter({
            show: false,
            columns: [],
        })
    }

    // State to store parsed data
    const [, setParsedData] = useState<any[]>([])
    //State to store table Column name
    const [, setTableRows] = useState<any[]>([])

    //State to store the values
    const [, setValues] = useState<any[]>([])
    // const { xs } = Grid.useBreakpoint()

    function calculateTotalWorkingHours(trip: any) {
        const timeIn = moment(trip.timeIn, 'h:mm A')
        const timeOut = moment(trip.timeOut, 'h:mm A')
        const startOvertime = moment(trip.startOvertime, 'h:mm A')
        const endOvertime = moment(trip.endOvertime, 'h:mm A')

        // Calculate regular working hours
        const regularWorkingHours = timeOut.diff(timeIn, 'hours', true)

        // Calculate overtime hours if applicable
        let overtimeHours = 0
        if (endOvertime.isAfter(startOvertime)) {
            overtimeHours = endOvertime.diff(startOvertime, 'hours', true)
        }

        // Total working hours will be the sum of regular working hours and overtime hours
        const totalWorkingHours = regularWorkingHours + overtimeHours

        return totalWorkingHours
    }
    // eslint-disable-next-line no-unused-vars
    const generatePayrollList = async () => {
        // const currentDate = new Date()

        // Format the current date to YYYY-MM-DD for comparison
        // const currentDateString = currentDate.toISOString().split('T')[0]
        // Check if it's the 10th or 25th of the month
        const releaseDate = moment('2023-08-30')
            .hours(0)
            .minutes(0)
            .seconds(0)
            .milliseconds(0)
        const is15th = releaseDate.get('date') === 15
        const cutOffDate = releaseDate.clone().subtract(5, 'days')

        let startCutOffDate: any = undefined
        if (is15th) {
            startCutOffDate = releaseDate
                .clone()
                .subtract(1, 'month')
                .set('D', 26)
        } else {
            startCutOffDate = releaseDate.clone().set('D', 11)
        }
        // Query the shifts collection for relevant shift data
        const personnelQ = query(
            collection(db, PERSONNEL_REPOSITORY),
            where('status', '==', 'active')
        )

        const personnelQSnapshot = await getDocs(personnelQ)

        const personnelPayslipObj: any = {}
        const totalPayrollAmountObj: any = {}
        const pq = personnelQSnapshot.docs.map(async (personnelSnap) => {
            try {
                const employee = personnelSnap.data() as Personnel

                if (!personnelPayslipObj[employee.partnerCode]) {
                    personnelPayslipObj[employee.partnerCode] = []
                }
                if (!totalPayrollAmountObj[employee.partnerCode]) {
                    totalPayrollAmountObj[employee.partnerCode] = 0
                }

                const employeeAttendanceQ = query(
                    collection(db, PERSONNEL_ATTENDANCE_REPOSITORY),
                    where('employeeId', '==', personnelSnap.id),
                    where('timeIn', '>=', startCutOffDate.unix()),
                    where('timeIn', '<=', cutOffDate.unix())
                )

                const personnelQSnapshot = await getDocs(employeeAttendanceQ)
                if (personnelQSnapshot.empty) return

                const attendanceLogs: any[] = []
                let totalEmployeeHours = 0
                // const payrollObj: any = {}
                const dates: string[] = []

                personnelQSnapshot.forEach((snap) => {
                    const attendanceData = snap.data()
                    const date = moment
                        .unix(attendanceData.timeIn)
                        .format('MM-DD-YYYY')
                    if (!dates.includes(date)) {
                        dates.push(date)
                    }
                    // const results = calculateNetPay(attendanceData.timeIn, attendanceData.timeOut, employee.hourlyRate, 8)
                    const attendanceEntry = {
                        attendanceId: snap.id,
                        date,
                        hours: calculateTotalWorkingHours(attendanceData),
                    }
                    totalEmployeeHours += attendanceEntry.hours
                    attendanceLogs.push(attendanceEntry)
                })
                // const numberOfDays = dates.length
                // const result = calculateNetPay(numberOfDays, employee.hourlyRate, is15th)
                const totalDays = totalEmployeeHours / totalShiftHours
                const totalEmployeePay = employee.salary * totalDays
                const deductions = calculateDeductions(totalEmployeePay)
                const pagIbigDeductions = is15th
                    ? deductions.pagIbig.employee
                    : deductions.pagIbig.employer
                const philHealthDeductions = is15th
                    ? deductions.philHealth.employee
                    : deductions.philHealth.employer
                const sssDeductions = is15th
                    ? deductions.sss.employee
                    : deductions.sss.employer
                const totalDeductions =
                    pagIbigDeductions + philHealthDeductions + sssDeductions
                const payslipObject = {
                    totalHoursRendered: totalEmployeeHours,
                    salaryReleaseDate: releaseDate.format('MM-DD-YYYY'),
                    startCutOffDate: startCutOffDate.format('MM-DD-YYYY'),
                    cutOffDate: cutOffDate.format('MM-DD-YYYY'),
                    totalPayrollAmount: totalEmployeePay,
                    attendanceLogs,
                    hourlyRate: employee.hourlyRate,
                    overtimeHours: 0,
                    employeeId: personnelSnap.id,
                    incentives: 0,
                    bonus: 0,
                    commission: 0,
                    allowance: 0,
                    otherDeductions: 0,
                    otherAdditionals: 0,
                    lateDeductions: 0,
                    absentDeductions: 0,
                    netPay: is15th
                        ? totalEmployeePay - totalDeductions
                        : totalEmployeePay,
                    totalDeductions: is15th ? totalDeductions : 0,
                    totalEmployerLiabilities: is15th ? 0 : totalDeductions,
                    pagIbigDeductions,
                    philHealthDeductions,
                    sssDeductions,
                    grossPay: 0,
                    partnerCode: employee.partnerCode,
                }
                totalPayrollAmountObj[employee.partnerCode] +=
                    payslipObject.netPay
                personnelPayslipObj[employee.partnerCode].push(payslipObject)
            } catch (err) {
                if (err instanceof Error) {
                    message.error(err.message)
                } else {
                    message.error('An unknown error occurred.')
                }
            }
        })
        try {
            await Promise.all(pq)

            const keys = Object.keys(personnelPayslipObj)
            const promised = keys.map(async (key) => {
                const payrolEntry = {
                    salaryReleaseDate: releaseDate.unix(),
                    startCutOffDate: startCutOffDate.unix(),
                    cutOffDate: cutOffDate.unix(),
                    totalPayrollAmount: totalPayrollAmountObj[key],
                    status: 'pending',
                    payrollData: personnelPayslipObj[key],
                    partnerCode: key,
                }

                const id =
                    releaseDate.format('MM-DD-YYYY') +
                    '-' +
                    payrolEntry.partnerCode
                await setDoc(doc(db, PAYROLLS_REPOSITORY, id), payrolEntry)
            })

            await Promise.all(promised)
        } catch (err) {
            if (err instanceof Error) {
                message.error(err.message)
            } else {
                message.error('An unknown error occurred.')
            }
        }
    }

    // eslint-disable-next-line no-unused-vars
    // const getBase64 = (img: any, callback: (url: string) => void) => {
    //     const reader = new FileReader()
    //     reader.addEventListener('load', () => callback(reader.result as string))
    //     reader.readAsDataURL(img)
    // }

    function calculateDeductions(monthlyIncome: number) {
        const deductions: any = {}

        // PhilHealth
        const philHealthEmployee = monthlyIncome * 0.045
        const philHealthEmployer = monthlyIncome * 0.045
        deductions.philHealth = {
            employee: philHealthEmployee,
            employer: philHealthEmployer,
        }

        // SSS
        let sssEmployee = 0
        let sssEmployer = 0

        if (monthlyIncome < 20000) {
            sssEmployee = monthlyIncome * 0.045
            sssEmployer = monthlyIncome * 0.095
        } else {
            sssEmployer = 1900
            sssEmployee = 900
        }
        deductions.sss = {
            employee: sssEmployee,
            employer: sssEmployer,
        }

        // Pag Ibig
        const pagIbigEmployee = 100
        const pagIbigEmployer = 100
        deductions.pagIbig = {
            employee: pagIbigEmployee,
            employer: pagIbigEmployer,
        }

        return deductions
    }

    const handleSubmitPayroll = async (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
    }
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
            {/* <ProCard
                style={{
                    maxHeight: 100,
                    cursor: 'pointer',
                }}
                bodyStyle={{
                    maxHeight: 100,
                    padding: 16,
                }}
                // onClick={handleNewDriver}
                colSpan={xs ? 100 : '200px'}
            >
                <Upload
                    accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                    showUploadList={false}
                    multiple={false}
                    customRequest={() => null}
                    onChange={handleChange}
                >
                    <Row justify={'center'} align={'middle'}>
                        <Col>
                            <DatabaseFilled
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
                                loading={loading}
                                // onClick={handleNewDriver}
                            >
                                Import Attendance
                            </Button>
                        </Col>
                    </Row>
                </Upload>
            </ProCard> */}
            {showPayroll.show && (
                <PayrollContainer
                    onCancel={handleClosePayroll}
                    data={showPayroll.data}
                />
            )}
            <Typography.Title level={4}>Latest Payroll</Typography.Title>
            <Button onClick={generatePayrollList}>Generate Payroll</Button>
            {/* <Button onClick={employeeTimeIn}>Driver Time In</Button> */}
            {/* <Button onClick={employeeTimeIn}>Assistant Time In</Button> */}
            <Table
                scroll={{ x: 800 }}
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
