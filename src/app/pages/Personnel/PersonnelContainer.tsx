import { db, storage } from '../../../app/boot'
// @ts-ignore
import Papa from 'papaparse'
import {
    PAYROLLS_REPOSITORY,
    PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../data/repositories/constants'
import { useAppSelector } from '../../../app/store'
import { ModalForm, ProCard, ProFormSelect } from '@ant-design/pro-components'
import {
    Row,
    Col,
    Button,
    Grid,
    Statistic,
    Typography,
    Table,
    Badge,
    Upload,
    UploadProps,
} from 'antd'
import {
    query,
    collection,
    where,
    getDocs,
    addDoc,
    updateDoc,
    doc,
    setDoc,
} from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { MdPerson } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import moment from 'moment'
import { Personnel } from '@/domain/entities/Transport'
import { DatabaseFilled } from '@ant-design/icons'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import PayrollContainer from './Payroll/PayrollContainer'
// import { Trip } from '@/domain/entities/Transport'

const PersonnelContainer = () => {
    const { xs } = Grid.useBreakpoint()
    const { styles, activeTeam, totalPersonnel } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            totalPersonnel: state.team.selectedTeamData.totalPersonnel,
        }),
        shallowEqual
    )
    const [showPayroll, setShowPayroll] = useState({
        show: false,
        data: undefined,
    })
    const handleShowPayroll = (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
        setShowPayroll({
            show: true,
            data,
        })
    }
    const handleClosePayroll = () => {
        setShowPayroll({
            show: false,
            data: undefined,
        })
    }
    const navigate = useNavigate()
    const handleNewDriver = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-personnel`)
    }

    const [data, setData] = useState<any>([])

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

    //    function getSalaryReleaseDate(month: number, day: number) {
    //         const releaseDate = moment().month(month).date(day)

    //         // If the release date falls on a weekend (Saturday or Sunday), move it to the nearest Friday
    //         if (releaseDate.isoWeekday() === 6) {
    //             return releaseDate.subtract(1, 'days')
    //         } else if (releaseDate.isoWeekday() === 7) {
    //             return releaseDate.subtract(2, 'days')
    //         }

    //         return releaseDate
    //     }
    // Helper function to calculate the total working hours for a trip
    function calculateTotalWorkingHours(attendance: any) {
        const startTime = moment.unix(attendance.timeIn)

        // Create a moment object representing 5:00 PM on the same day as timeIn
        const endTime = startTime.clone().hour(17).minute(0).second(0)

        // Calculate the difference in hours between the start and end times
        const workingHours = endTime.diff(startTime, 'hours', true)

        return workingHours
    }

    // function calculateTotalPayrollAmount(
    //     total: number,
    //     hourlyRate: number
    // ): number {
    //     return total * hourlyRate
    // }
    // function calculateReleaseDate(attendanceDate: number) {
    //     // Parse the attendance date using Moment.js
    //     const attendanceMoment = moment.unix(attendanceDate);

    //     // Get the day of the month
    //     const dayOfMonth = attendanceMoment.date();

    //     // Calculate the number of days until the next release date (either 15th or 30th)
    //     let daysUntilRelease;
    //     if (dayOfMonth <= 15) {
    //         daysUntilRelease = 15 - dayOfMonth;
    //     } else {
    //         daysUntilRelease = 30 - dayOfMonth;
    //     }

    //     // Calculate the next release date based on the attendance date
    //     const nextReleaseDate = moment(attendanceMoment).add(daysUntilRelease, 'days');

    //     // Return the next release date
    //     return nextReleaseDate.format('YYYY-MM-DD');
    //   }

    // eslint-disable-next-line no-unused-vars
    const employeeTimeIn = async () => {
        // empRfid2 = 123223232, empRfid3 = 32323223, 4 = 35225856
        const employeeRfid = '2321cad23e2'
        const currentDate = moment('08-01-2023', 'MM-DD-YYYY')
        // const partnerCode = 'four'

        // Query the shifts collection for relevant shift data
        const q = query(
            collection(db, PERSONNEL_REPOSITORY),
            where('rfid', '==', employeeRfid)
        )
        const querySnapshot = await getDocs(q)
        const ret = querySnapshot.docs.map(async (docSnap) => {
            const employeeData = docSnap.data()
            if (employeeData.timeIn) {
                // const releaseDate = calculateReleaseDate(employeeData.timeIn)
                const timeLogs = {
                    timeIn: employeeData.timeIn,
                    partnerCode: employeeData.partnerCode,
                    employeeRfid,
                    employeeId: docSnap.id,
                    timeOut: currentDate.add(8, 'hours').unix(),
                    status: 'pending',
                    date: currentDate.format('MM-DD-YYYY'),
                    creation: moment().unix(),
                }
                await addDoc(collection(db, 'attendance'), timeLogs)

                await updateDoc(docSnap.ref, {
                    timeIn: 0,
                })
            } else {
                await updateDoc(docSnap.ref, {
                    timeIn: currentDate.unix(),
                })
            }
        })
        await Promise.all(ret)
    }
    // function calculateNetPay(numberOfDays: number, hourlyRate: number, is15th: boolean) {

    //     const monthlyIncome = hourlyRate * 8 * numberOfDays; // Assuming 20 working days in a month

    //     // Govt. deductions
    //     const philHealth = monthlyIncome * 0.045 / 2;
    //     const sss = monthlyIncome < 20000 ? (monthlyIncome * 0.045 / 2) : 900;
    //     const pagIbig = 100;
    //     // if 15th, employers pay for the tax
    //     const totalDeductions = is15th ? 0 : philHealth + sss + pagIbig;
    //     const netPay = monthlyIncome - totalDeductions;
    //     const sssEmployer = monthlyIncome < 20000 ? monthlyIncome * 0.095 : 1900
    //     const pagIbigEmployer = 100
    //     const philHealthEmployer = philHealth
    //     const totalEmployerLiabilities = sssEmployer + pagIbigEmployer + philHealthEmployer
    //     return {
    //         netPay: netPay,
    //         // if 15th, employers pay for the tax
    //         totalDeductions: is15th ? 0 : totalDeductions,
    //         // if 15th, employers pay for the tax
    //         totalEmployerLiabilities: is15th ? totalEmployerLiabilities : 0,
    //         philHealthDeductions: philHealth,
    //         sssDeductions: sss,
    //         grossPay: monthlyIncome,
    //         pagIbigDeductions: pagIbig,
    //     };
    // }
    // Cloud Function to generate payroll list for each payroll period
    // eslint-disable-next-line no-unused-vars
    const generatePayrollList = async () => {
        // const currentDate = new Date()

        // Format the current date to YYYY-MM-DD for comparison
        // const currentDateString = currentDate.toISOString().split('T')[0]
        // Check if it's the 10th or 25th of the month
        const releaseDate = moment('2023-08-15')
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
                // eslint-disable-next-line no-console
                console.log(employee)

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
                const totalDays = totalEmployeeHours / 8
                const totalEmployeePay = employee.salary * totalDays
                const deductions = calculateDeductions(employee.salary)
                // eslint-disable-next-line no-console
                console.log(deductions)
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
                // eslint-disable-next-line no-console
                console.log(err)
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
            // eslint-disable-next-line no-console
            console.log(keys)
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }
    }

    // eslint-disable-next-line no-unused-vars
    const [imageUrl, setImageUrl] = useState<string>()
    const [loading, setLoading] = useState(false)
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
                // Handle unsuccessful uploads
                setLoading(false)
            },
            () => {
                // Handle successful uploads on complete
                // For instance, get the download URL: https://firebasestorage.googleapis.com/...
                getDownloadURL(uploadTask.snapshot.ref).then(
                    async (downloadURL) => {
                        setImageUrl(downloadURL)
                    }
                )
            }
        )
    }

    // const getBase64 = (img: any, callback: (url: string) => void) => {
    //     const reader = new FileReader()
    //     reader.addEventListener('load', () => callback(reader.result as string))
    //     reader.readAsDataURL(img)
    // }

    // State to store parsed data
    const [parsedData, setParsedData] = useState<any[]>([])

    //State to store table Column name
    const [tableRows, setTableRows] = useState<any[]>([])

    //State to store the values
    const [values, setValues] = useState<any[]>([])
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
    const handleChange: UploadProps['onChange'] = (info: any) => {
        // eslint-disable-next-line no-console

        Papa.parse(info.file.originFileObj, {
            header: true,
            skipEmptyLines: true,
            complete: function (results) {
                // eslint-disable-next-line no-console
                console.log(results)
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

    // eslint-disable-next-line no-console
    console.log(parsedData, tableRows, values)
    const [importer, setImporter] = useState<any>({
        show: false,
        columns: [],
        data: undefined,
    })

    const handleShowImporter = (columns: any[], data: any) => {
        setImporter({
            ...importer,
            show: true,
            columns,
            data,
        })
    }

    const handleCloseImporter = () => {
        setImporter({
            show: false,
            columns: [],
        })
    }
    return (
        <div>
            {showPayroll.show && (
                <PayrollContainer
                    onCancel={handleClosePayroll}
                    data={showPayroll.data}
                />
            )}
            <ModalForm
                open={importer.show}
                modalProps={{ onCancel: handleCloseImporter }}
                title={'Select column correspondence'}
            >
                <ProFormSelect
                    label={'Employee I.D'}
                    options={importer.columns}
                />
                <ProFormSelect
                    label={'Employee Name'}
                    options={importer.columns}
                />
                <ProFormSelect
                    label={'Shift Start (Time In)'}
                    options={importer.columns}
                />
                <ProFormSelect
                    label={'Shift End (Time Out)'}
                    options={importer.columns}
                />
                <ProFormSelect
                    label={'Department'}
                    options={importer.columns}
                />
                <ProFormSelect
                    label={'Approved By'}
                    options={importer.columns}
                />
            </ModalForm>
            <div className="page-layout">
                <ProCard.Group direction={xs ? 'column' : 'row'}>
                    <ProCard
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            maxHeight: 100,
                            padding: 16,
                        }}
                        onClick={handleNewDriver}
                        colSpan={xs ? 100 : '200px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <MdPerson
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
                                    onClick={handleNewDriver}
                                >
                                    New Employee
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>

                    <ProCard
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
                                <Upload
                                    accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                                    showUploadList={false}
                                    multiple={false}
                                    customRequest={() => null}
                                    onChange={handleChange}
                                >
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
                                </Upload>
                            </Col>
                        </Row>
                    </ProCard>
                    <ProCard
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                        subTitle={<div></div>}
                        title={'Total Employee'}
                    >
                        <Statistic
                            value={totalPersonnel || 0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            valueRender={(node) => {
                                return (
                                    <Row>
                                        <Col>{node}</Col>
                                        <Col>
                                            <Button
                                                type="link"
                                                onClick={() => navigate('all')}
                                            >
                                                View All
                                            </Button>
                                        </Col>
                                    </Row>
                                )
                            }}
                        />
                    </ProCard>
                    {/* <ProCard
                        hoverable
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                            textAlign: 'center'
                        }}
                    >
                        <Statistic
                            title={
                                <Typography.Title level={5}>
                                    Total Drivers
                                </Typography.Title>
                            }
                            value={0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                        />
                    </ProCard> */}
                    <ProCard
                        bordered
                        style={{
                            cursor: 'default',
                            borderRadius: 0,
                            height: '100%',
                        }}
                        bodyStyle={{
                            padding: xs ? 12 : undefined,
                        }}
                        subTitle={<div></div>}
                        title={'Issued Payslips Amount'}
                    >
                        <Statistic
                            value={0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
                            }}
                            prefix="₱"
                            precision={2}
                        />
                    </ProCard>
                </ProCard.Group>
            </div>
            <br />
            <div className="page-layout">
                <Typography.Title level={4}>Latest Payroll</Typography.Title>
                {/* <Button onClick={generatePayrollList}>Generate Payroll</Button> */}
                {/* <Button onClick={employeeTimeIn}>Driver Time In</Button> */}
                {/* <Button onClick={employeeTimeIn}>Assistant Time In</Button> */}
                <Table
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
                                        onClick={() =>
                                            handleShowPayroll(record)
                                        }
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
        </div>
    )
}

export default PersonnelContainer
