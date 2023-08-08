import { db } from '../../../app/boot'
import {
    PAYROLLS_REPOSITORY,
    PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../data/repositories/constants'
import { useAppSelector } from '../../../app/store'
import { ProCard } from '@ant-design/pro-components'
import {
    Row,
    Col,
    Button,
    Grid,
    Statistic,
    Typography,
    Table,
    Badge,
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

    const handleClick = (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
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

    const employeeTimeIn = async () => {
        // empRfid2 = 123223232, empRfid3 = 32323223, 4 = 35225856
        const employeeRfid = '123223232'
        const currentDate = moment('08-04-2023', 'MM-DD-YYYY')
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

        let totalPayrollAmount = 0
        const personnelPayslipObj: any = {}
        const pq = personnelQSnapshot.docs.map(async (personnelSnap) => {
            try {
                const employee = personnelSnap.data() as Personnel
                if (!personnelPayslipObj[employee.partnerCode]) {
                    personnelPayslipObj[employee.partnerCode] = []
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
                const totalRequiredHoursToRender = 8
                // const result = calculateNetPay(numberOfDays, employee.hourlyRate, is15th)
                const totalEmployeePay =
                    (employee.hourlyRate * totalEmployeeHours) / 8
                const payslipObject = {
                    totalWorkingDays: totalEmployeeHours / 8,
                    totalHoursRendered: totalEmployeeHours,
                    totalRequiredHoursToRender: totalRequiredHoursToRender,
                    salaryReleaseDate: releaseDate.format('MM-DD-YYYY'),
                    startCutOffDate: startCutOffDate.format('MM-DD-YYYY'),
                    cutOffDate: cutOffDate.format('MM-DD-YYYY'),
                    totalPayrollAmount: totalEmployeePay,
                    attendanceLogs,
                    hourlyRate: employee.hourlyRate,
                    employeeId: personnelSnap.id,
                    incentives: 0,
                    otherDeductions: 0,
                    lateDeductions: 0,
                    absentDeductions: 0,
                    netPay: 0,
                    totalDeductions: 0,
                    totalEmployerLiabilities: 0,
                    philHealthDeductions: 0,
                    sssDeductions: 0,
                    grossPay: 0,
                    pagIbigDeductions: 0,
                    partnerCode: employee.partnerCode,
                }
                totalPayrollAmount += payslipObject.totalPayrollAmount
                personnelPayslipObj[employee.partnerCode].push(payslipObject)
            } catch (err) {
                // eslint-disable-next-line no-console
                console.log(err)
            }
        })
        await Promise.all(pq)

        const keys = Object.keys(personnelPayslipObj)
        const promised = keys.map(async (key) => {
            const payrolEntry = {
                salaryReleaseDate: releaseDate.unix(),
                startCutOffDate: startCutOffDate.unix(),
                cutOffDate: cutOffDate.unix(),
                totalPayrollAmount,
                status: 'pending',
                payrollData: personnelPayslipObj[key],
                partnerCode: key,
            }

            const id =
                releaseDate.format('MM-DD-YYYY') + '-' + payrolEntry.partnerCode
            await setDoc(doc(db, PAYROLLS_REPOSITORY, id), payrolEntry)
        })
        await Promise.all(promised)
    }
    return (
        <div>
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
                                    New Personnel
                                </Button>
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
                        subTitle={
                            <div>
                                <Button
                                    type="link"
                                    onClick={() => navigate('all')}
                                >
                                    View All
                                </Button>
                            </div>
                        }
                        title={'Total Personnel'}
                    >
                        <Statistic
                            value={totalPersonnel || 0}
                            valueStyle={{
                                fontSize: xs ? 16 : undefined,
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
                <Button onClick={generatePayrollList}>Generate Payroll</Button>
                <Button onClick={employeeTimeIn}>Driver Time In</Button>
                <Button onClick={employeeTimeIn}>Assistant Time In</Button>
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
                            title: 'Total Payslips',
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
                                        onClick={() => handleClick(record)}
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
