/* eslint-disable no-console */
import { db } from '../../../app/boot'
import {
    PAYROLLS_REPOSITORY,
    PERSONNEL_REPOSITORY,
    TRIPS_REPOSITORY,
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
import { query, collection, where, getDocs, addDoc, updateDoc, } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { MdPerson } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import moment from 'moment'
import { Trip } from '@/domain/entities/Transport'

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
    function calculateTotalWorkingHours(trip: Trip) {
        const timeIn = moment.unix(trip.shiftStartTime)
        const timeOut = moment.unix(trip.shiftEndTime)

        return timeOut.diff(timeIn, 'hours', true)
    }

    function calculateTotalPayrollAmount(
        total: number,
        hourlyRate: number
    ): number {
        return total * hourlyRate
    }

    const employeeTimeIn = async () => {
        const employeeRfid = "ascdawdc223c2x3"
        const currentDate = moment()
        // const partnerCode = 'four'
        
        // Query the shifts collection for relevant shift data
        const q = query(
            collection(db, PERSONNEL_REPOSITORY),
            where('rfid', '==', employeeRfid),
        )
        const querySnapshot = await getDocs(q)
        const ret = querySnapshot.docs.map(async (docSnap) => {
            const employeeData = docSnap.data()
            if(employeeData.timeIn){

                const timeLogs = {
                    timeIn: employeeData.timeIn,
                    partnerCode: employeeData.partnerCode,
                    employeeRfid,
                    employeeId: docSnap.id,
                    timeOut: moment().unix(),
                    status: 'pending'
                }
                await addDoc(collection(db, "attendance"),  timeLogs)

                await updateDoc(docSnap.ref, { 
                    timeIn: 0
                })
            }else {
                await updateDoc(docSnap.ref, { 
                    timeIn: currentDate.unix()
                })
            }
        })
        await Promise.all(ret)
    }

    

    // Cloud Function to generate payroll list for each payroll period
    const generatePayrollList = async () => {
        const currentDate = new Date()

        // Format the current date to YYYY-MM-DD for comparison
        const currentDateString = currentDate.toISOString().split('T')[0]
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
        const q = query(
            collection(db, TRIPS_REPOSITORY),
            where('shiftStartTime', '>=', startCutOffDate.unix()),
            where('shiftStartTime', '<=', cutOffDate.unix())
        )
        console.log(
            startCutOffDate.format('MM DD '),
            cutOffDate.format('MM DD '),
            releaseDate.format('MM DD ')
        )
        const querySnapshot = await getDocs(q)
        const payslips: any[] = []
        let totalPayrollAmount = 0
        const payrollObj: any = {}
        querySnapshot.forEach((doc: any) => {
            const shiftData = doc.data()

            if (!payrollObj[shiftData.partnerCode]) {
                payrollObj[shiftData.partnerCode] = {}
            }
            if (!payrollObj[shiftData.partnerCode]['payrollData']) {
                payrollObj[shiftData.partnerCode]['payrollData'] = []
            }
            let totalShiftHoursRendered =
                calculateTotalWorkingHours(shiftData)
                totalShiftHoursRendered = isNaN(totalShiftHoursRendered) ? 0 : totalShiftHoursRendered
            const totalDriverPayslipAmount = calculateTotalPayrollAmount(
                totalShiftHoursRendered,
                shiftData?.driver?.hourlyRate || 0
            )
            const payslipData = {
                shiftId: doc.id,
                date: currentDateString,
                totalShiftHours: totalShiftHoursRendered,
            }

            const driverPayslipEntry = {
                ...payslipData,
                employeeId: shiftData.driverId,
                totalPayslipAmount: totalDriverPayslipAmount,
            }
            totalPayrollAmount += totalDriverPayslipAmount
            payrollObj[shiftData.partnerCode]['payrollData'].push(
                driverPayslipEntry
            )

            payslips.push(driverPayslipEntry)

            if (shiftData.assistantId) {
                const totalAssistantPayslipAmount = calculateTotalPayrollAmount(
                    totalShiftHoursRendered,
                    shiftData?.assistant?.hourlyRate || 0
                )
                const assistantPayslipEntry = {
                    ...payslipData,
                    employeeId: shiftData.assistantId,
                    totalPayslipAmount: isNaN(totalAssistantPayslipAmount) ? 0 : totalAssistantPayslipAmount,
                }
                totalPayrollAmount += isNaN(totalAssistantPayslipAmount) ? 0 : totalAssistantPayslipAmount
                payrollObj[shiftData.partnerCode]['payrollData'].push(
                    assistantPayslipEntry
                )
                // payslips.push(assistantPayslipEntry)
            }
        })
        // eslint-disable-next-line no-console
        console.log(payrollObj)

        const keys = Object.keys(payrollObj)
        const mappedKeys = keys.map(async (key) => {
            const activeTeam = key

            const payrollEntry = {
                currentMonth: cutOffDate.unix(),
                payrollData: payslips,
                status: 'pending',
                partnerCode: activeTeam,
                creation: moment().unix(),
                cutOffDate: cutOffDate.unix(),
                startCutOffDate: startCutOffDate.unix(),
                totalPayrollAmount: totalPayrollAmount,
                salaryReleaseDate: releaseDate.unix(),
            }
            // eslint-disable-next-line no-console
            console.log(payrollEntry)

            await addDoc(collection(db, PAYROLLS_REPOSITORY), payrollEntry)
        })
        await Promise.all(mappedKeys)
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
                                return (
                                    record.payrollData.length ||
                                    Object.keys(record.payrollData).length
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
