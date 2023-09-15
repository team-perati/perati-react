import {
    ArrowLeftOutlined,
    CheckCircleFilled,
    ClockCircleOutlined,
    CloseCircleFilled,
    DeleteFilled,
    // EditOutlined,
    UserOutlined,
} from '@ant-design/icons'
import { db } from '../../../app/boot'
import {
    PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../data/repositories/constants'
import {
    Avatar,
    Button,
    Card,
    Col,
    Descriptions,
    Divider,
    Grid,
    Row,
    Tag,
    Tooltip,
    Typography,
    message,
} from 'antd'
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    updateDoc,
    where,
} from 'firebase/firestore'
import moment from 'moment'
import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
// import { isLate } from '../Borrowers/helper'
import { Personnel } from '@/domain/entities/Transport'
import { Attendance } from '@/domain/entities/Attendance'

const PersonnelDashboard = () => {
    const params = useParams()
    const [attendance, setAttendance] = useState<any[]>([])
    const [personnel, setPersonnel] = useState<Personnel | undefined>(undefined)

    const { styles, userId, role } = useAppSelector(
        (state) => ({
            styles: state.styles,
            userId: state.auth.user.id,
            role: state.auth.user.role,
            // activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    React.useEffect(() => {
        const id = params.personnelId || params.userId || userId
        if (!id) return
        const main = async () => {
            const personnelSnap = await getDoc(
                doc(db, PERSONNEL_REPOSITORY, id as string)
            )
            if (personnelSnap) {
                setPersonnel({
                    ...(personnelSnap.data() as Personnel),
                    id: personnelSnap.id,
                })
                const user = personnelSnap.data()
                if (user) {
                    const ref = collection(db, PERSONNEL_ATTENDANCE_REPOSITORY)
                    const q = query(
                        ref,
                        where(
                            user.role === 'driver'
                                ? 'driverId'
                                : user.role === 'assistant'
                                ? 'assistantId'
                                : 'employeeId',
                            '==',
                            id
                        )
                    )
                    const snaps = await getDocs(q)
                    const datum = snaps.docs.map((docSnap) => {
                        const attendanceData = docSnap.data() as Attendance
                        return {
                            ...attendanceData,
                            dateNumber: moment(
                                docSnap.data().date,
                                'MMM DD, YYYY'
                            ).unix(),
                            id: docSnap.id,
                            incentives:
                                user.role === 'driver'
                                    ? attendanceData.driverIncentives
                                    : user.role === 'assistant'
                                    ? attendanceData.assistantIncentives
                                    : attendanceData.incentives,
                            salary:
                                user.role === 'driver'
                                    ? attendanceData.driverSalary
                                    : user.role === 'assistant'
                                    ? attendanceData.assistantSalary
                                    : attendanceData.salary,
                            overtimePay:
                                user.role === 'driver'
                                    ? attendanceData.driverOvertimePay
                                    : user.role === 'assistant'
                                    ? attendanceData.assistantOvertimePay
                                    : attendanceData.overtimePay,
                            overtimeHours:
                                user.role === 'driver'
                                    ? attendanceData.driverOvertimeHours
                                    : user.role === 'assistant'
                                    ? attendanceData.assistantOvertimeHours
                                    : attendanceData.overtimeHours,
                            // sssDeductions: user.role === 'driver' ? attendanceData.driverSss : attendanceData.assistantSss,
                            // pagIbigDeductions: user.role === 'driver' ? attendanceData.driverPagibig : attendanceData.assistantPagibig,
                            // philhealthDeductions: user.role === 'driver' ? attendanceData.driverPhilhealth : attendanceData.assistantPhilhealth,
                        }
                    })
                    setAttendance(
                        datum.sort(
                            (a: any, b: any) => b.dateNumber - a.dateNumber
                        )
                    )
                }
            }
        }

        main()
    }, [params, userId])

    const navigate = useNavigate()
    const { xs } = Grid.useBreakpoint()
    const handleUpdateAttendance = async (
        att: any,
        status: 'done' | 'absent'
    ) => {
        await updateDoc(
            doc(db, PERSONNEL_ATTENDANCE_REPOSITORY, att.id as string),
            {
                status,
            }
        )
        message.success('Successfully updated.')
    }
    return (
        <div style={{ maxWidth: xs ? undefined : 846, padding: 12 }}>
            <br />
            <Row>
                <Col span={8}>
                    <Button type="link" onClick={() => navigate(-1)}>
                        <ArrowLeftOutlined style={{ fontSize: 24 }} />
                    </Button>
                </Col>
            </Row>
            <br />
            <Card
                // extra={
                //     personnel && personnel.id ? (
                //         <Button
                //             type="link"
                //             onClick={() =>
                //                 navigate(`update`,
                //                     {
                //                         state: {
                //                             ...personnel,
                //                             id: personnel?.id,
                //                         },
                //                     }
                //                 )
                //             }
                //             icon={<EditOutlined style={{ fontSize: 24 }} />}
                //         />
                //     ) : null
                // }
                bordered={false}
                headStyle={{
                    borderBottom: 'none',
                }}
                title={
                    <div style={{ color: 'white' }}>
                        <Row align={'middle'} gutter={[12, 12]} wrap={false}>
                            <Col>
                                <div
                                    style={{
                                        height: 25,
                                        width: 10,
                                        borderRadius: 10,
                                        backgroundColor: styles.primary,
                                    }}
                                ></div>
                            </Col>
                            <Col>
                                <Typography.Title
                                    level={4}
                                    style={{ marginBottom: 0, color: 'white' }}
                                >
                                    Employee Details
                                </Typography.Title>
                            </Col>
                        </Row>
                    </div>
                }
                style={{
                    backgroundColor: '#272829',
                    border: 'none',
                    borderRadius: 24,
                }}
            >
                <Row gutter={[12, 12]}>
                    <Col>
                        {personnel?.idUrl ? (
                            <Avatar
                                style={{ width: 90, height: 90 }}
                                src={personnel?.idUrl}
                            />
                        ) : (
                            <Avatar
                                size={90}
                                icon={
                                    <UserOutlined style={{ color: 'black' }} />
                                }
                            />
                        )}
                    </Col>
                    <Col flex={1}>
                        <Typography.Title style={{ color: 'white' }} level={3}>
                            {[personnel?.displayName]}
                        </Typography.Title>
                        <Row
                            gutter={[24, 24]}
                            justify={'start'}
                            style={{
                                color: 'white',
                                letterSpacing: 1,
                            }}
                        >
                            <Col xs={12} lg={6}>
                                <Typography.Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'lighter',
                                        fontSize: 'smaller',
                                    }}
                                >
                                    Earned
                                </Typography.Text>
                                <br />
                                <div
                                    style={{
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    ₱{personnel?.salaryBalance || 0}
                                </div>
                            </Col>
                            <Col xs={12} lg={6}>
                                <Typography.Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'lighter',
                                        fontSize: 'smaller',
                                    }}
                                >
                                    Role
                                </Typography.Text>
                                <br />
                                <div
                                    style={{
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.role}
                                </div>
                            </Col>
                            <Col xs={12} lg={6}>
                                <Typography.Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'lighter',
                                        fontSize: 'smaller',
                                    }}
                                >
                                    Phone Number
                                </Typography.Text>
                                <br />
                                <div style={{ fontWeight: 'bolder' }}>
                                    {personnel?.phone}
                                </div>
                            </Col>
                            <Col xs={12} lg={6}>
                                <Typography.Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'lighter',
                                        fontSize: 'smaller',
                                    }}
                                >
                                    Birth Date
                                </Typography.Text>
                                <br />

                                <div style={{ fontWeight: 'bolder' }}>
                                    {personnel && personnel.birthdate
                                        ? moment
                                              .unix(personnel?.birthdate)
                                              .format('MMM DD, YYYY')
                                        : '--'}
                                </div>
                            </Col>
                            <Col xs={24}>
                                <Typography.Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'lighter',
                                        fontSize: 'smaller',
                                    }}
                                >
                                    Email
                                </Typography.Text>
                                <br />

                                <div style={{ fontWeight: 'bolder' }}>
                                    {personnel && personnel.email
                                        ? personnel?.email
                                        : '--'}
                                </div>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Card>
            <br />

            <Row gutter={[24, 24]}>
                <Col xs={24} md={12}>
                    <Card
                        bordered={false}
                        headStyle={{
                            borderBottom: 'none',
                        }}
                        title={
                            <div style={{ color: 'white' }}>
                                <Row
                                    align={'middle'}
                                    gutter={[12, 12]}
                                    wrap={false}
                                >
                                    <Col>
                                        <div
                                            style={{
                                                height: 25,
                                                width: 10,
                                                borderRadius: 10,
                                                backgroundColor: styles.primary,
                                            }}
                                        ></div>
                                    </Col>
                                    <Col>
                                        <Typography.Title
                                            level={4}
                                            style={{
                                                marginBottom: 0,
                                                color: 'white',
                                            }}
                                        >
                                            Payroll Information
                                        </Typography.Title>
                                    </Col>
                                </Row>
                            </div>
                        }
                        style={{
                            backgroundColor: '#272829',
                            border: 'none',
                            height: '100%',
                            borderRadius: 24,
                        }}
                    >
                        <div>
                            <Descriptions
                                layout={'vertical'}
                                colon={false}
                                style={{ textAlign: 'left' }}
                            >
                                <Descriptions.Item
                                    label="Joining Date"
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                    }}
                                >
                                    {personnel?.startDate &&
                                        moment
                                            .unix(personnel?.startDate)
                                            .format('MMM DD, YYYY')}
                                </Descriptions.Item>
                                <Descriptions.Item
                                    label="Employement Type"
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.employmentStatus}
                                </Descriptions.Item>
                                <Descriptions.Item
                                    label="Daily Salary"
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    ₱{personnel?.salary || '---'}
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} md={12}>
                    <Card
                        bordered={false}
                        headStyle={{
                            borderBottom: 'none',
                        }}
                        title={
                            <div style={{ color: 'white' }}>
                                <Row
                                    align={'middle'}
                                    gutter={[12, 12]}
                                    wrap={false}
                                >
                                    <Col>
                                        <div
                                            style={{
                                                height: 25,
                                                width: 10,
                                                borderRadius: 10,
                                                backgroundColor: styles.primary,
                                            }}
                                        ></div>
                                    </Col>
                                    <Col>
                                        <Typography.Title
                                            level={4}
                                            style={{
                                                marginBottom: 0,
                                                color: 'white',
                                            }}
                                        >
                                            In case of emergency
                                        </Typography.Title>
                                    </Col>
                                </Row>
                            </div>
                        }
                        style={{
                            backgroundColor: '#272829',
                            border: 'none',
                            borderRadius: 24,
                            height: '100%',
                        }}
                    >
                        <div>
                            <Descriptions
                                layout={'horizontal'}
                                colon={false}
                                style={{ textAlign: 'left' }}
                            >
                                <Descriptions.Item
                                    label="Name:"
                                    span={24}
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.emergencyName || '---'}
                                </Descriptions.Item>
                                <Descriptions.Item
                                    span={24}
                                    label="Number:"
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.emergencyPhone || '---'}
                                </Descriptions.Item>
                                <Descriptions.Item
                                    label="Address:"
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.emergencyPhone || '---'}
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    </Card>
                </Col>
            </Row>
            <br />
            <Row gutter={xs ? [8, 24] : [24, 24]}>
                <Col xs={24} md={12}>
                    <Card
                        bordered={false}
                        headStyle={{
                            borderBottom: 'none',
                        }}
                        title={
                            <div style={{ color: 'white' }}>
                                <Row
                                    align={'middle'}
                                    gutter={[12, 12]}
                                    wrap={false}
                                >
                                    <Col>
                                        <div
                                            style={{
                                                height: 25,
                                                width: 10,
                                                borderRadius: 10,
                                                backgroundColor: styles.primary,
                                            }}
                                        ></div>
                                    </Col>
                                    <Col>
                                        <Typography.Title
                                            level={4}
                                            style={{
                                                marginBottom: 0,
                                                color: 'white',
                                            }}
                                        >
                                            Leave Balances
                                        </Typography.Title>
                                    </Col>
                                </Row>
                            </div>
                        }
                        style={{
                            backgroundColor: '#272829',
                            border: 'none',
                            borderRadius: 24,
                            height: '100%',
                        }}
                    >
                        <div>
                            <Descriptions
                                layout={'horizontal'}
                                colon={false}
                                style={{ textAlign: 'left' }}
                            >
                                <Descriptions.Item
                                    label="Sick Leave Balance:"
                                    span={24}
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.sickLeaveBalance || '---'}
                                </Descriptions.Item>
                                <Descriptions.Item
                                    span={24}
                                    label="Vacation Leave Balance:"
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.vacationLeaveBalance || '---'}
                                </Descriptions.Item>
                                <Descriptions.Item
                                    label={
                                        personnel?.gender === 'female'
                                            ? 'Maternity Leave Balance:'
                                            : 'Paternity Leave Balance:'
                                    }
                                    labelStyle={{
                                        color: 'white',
                                        fontSize: 'smaller',
                                    }}
                                    contentStyle={{
                                        color: 'white',
                                        fontWeight: 'bolder',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {personnel?.gender === 'female'
                                        ? personnel?.maternityLeaveBalance ||
                                          '---'
                                        : personnel?.paternityLeaveBalance ||
                                          '---'}
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} md={12}>
                    <Card
                        bordered={false}
                        headStyle={{
                            borderBottom: 'none',
                        }}
                        title={
                            <div style={{ color: 'white' }}>
                                <Row align={'middle'} gutter={[12, 12]}>
                                    <Col>
                                        <div
                                            style={{
                                                height: 25,
                                                width: 10,
                                                borderRadius: 10,
                                                backgroundColor: styles.primary,
                                            }}
                                        ></div>
                                    </Col>
                                    <Col>
                                        <Typography.Title
                                            level={4}
                                            style={{
                                                marginBottom: 0,
                                                color: 'white',
                                            }}
                                        >
                                            Payslips
                                        </Typography.Title>
                                    </Col>
                                </Row>
                            </div>
                        }
                        style={{
                            backgroundColor: '#272829',
                            border: 'none',
                            borderRadius: 24,
                        }}
                    >
                        <div></div>
                    </Card>
                </Col>
            </Row>
            <br />
            <Card
                title={
                    <div style={{ color: 'white' }}>
                        <Row justify={'space-between'}>
                            <Col>
                                <Row align={'middle'} gutter={[12, 12]}>
                                    <Col>
                                        <div
                                            style={{
                                                height: 25,
                                                width: 10,
                                                borderRadius: 10,
                                                backgroundColor: styles.primary,
                                            }}
                                        ></div>
                                    </Col>
                                    <Col>
                                        <Typography.Title
                                            level={4}
                                            style={{
                                                marginBottom: 0,
                                                color: 'white',
                                            }}
                                        >
                                            Attendance History
                                        </Typography.Title>
                                    </Col>
                                </Row>
                            </Col>
                            <Col></Col>
                        </Row>
                    </div>
                }
                headStyle={{ borderBottom: 'none' }}
                style={{
                    backgroundColor: '#272829',
                    border: 'none',
                    borderRadius: 24,
                }}
            >
                <Row gutter={[24, 24]}>
                    {attendance.map((att: Attendance) => {
                        return (
                            <Col key={att.id} xs={24} sm={12} md={8}>
                                <Card
                                    bordered={false}
                                    headStyle={{
                                        borderBottom: 'none',
                                    }}
                                    title={
                                        <div style={{ color: 'white' }}>
                                            <Row
                                                wrap={false}
                                                justify={'space-between'}
                                            >
                                                <Col>
                                                    <ClockCircleOutlined />{' '}
                                                    {att.date}
                                                </Col>
                                                <Col>
                                                    <Tag
                                                        color={
                                                            att.status ===
                                                            'pending'
                                                                ? 'darkorange'
                                                                : att.status ===
                                                                  'absent'
                                                                ? '#bd4c5f'
                                                                : 'darkgreen'
                                                        }
                                                        style={{
                                                            borderRadius: 10,
                                                        }}
                                                    >
                                                        {att.status ===
                                                        'pending'
                                                            ? 'Pending'
                                                            : att.status ===
                                                              'absent'
                                                            ? 'Absent'
                                                            : 'Done'}
                                                    </Tag>
                                                </Col>
                                            </Row>
                                        </div>
                                    }
                                    style={{
                                        backgroundColor: '#434343',
                                        border: 'none',
                                        borderRadius: 24,
                                        width: 250,
                                    }}
                                    bodyStyle={{
                                        color: 'white',
                                        paddingTop: 0,
                                    }}
                                >
                                    {/* <Row
                                        wrap={false}
                                        style={{ fontSize: 'smaller' }}
                                    >
                                        <Col span={12}>Shift Detail</Col>
                                        <Col span={12}>Quota Incentives</Col>
                                    </Row>
                                    <Row>
                                        <Col>
                                            Vehicle
                                        </Col>
                                        <Col>
                                            {att.title} - {att.routeName} - {att.unit}
                                        </Col>
                                    </Row> */}
                                    {att.employeeRole &&
                                    (att.employeeRole === 'driver' ||
                                        att.employeeRole === 'assistant') ? (
                                        <Row>
                                            <Col span={24}>
                                                <Row
                                                    wrap={false}
                                                    style={{
                                                        fontSize: 'smaller',
                                                    }}
                                                >
                                                    <Col span={12}>Tandem</Col>
                                                    <Col span={12}>
                                                        Unit Details
                                                    </Col>
                                                </Row>
                                                <Row
                                                    wrap={false}
                                                    style={{ marginBottom: 12 }}
                                                >
                                                    <Col
                                                        span={12}
                                                        style={{
                                                            fontWeight:
                                                                'bolder',
                                                        }}
                                                    >
                                                        {att.title
                                                            ? att.title
                                                            : '---'}
                                                    </Col>
                                                    <Col
                                                        span={12}
                                                        style={{
                                                            fontWeight:
                                                                'bolder',
                                                        }}
                                                    >
                                                        {att.routeName
                                                            ? `${att.routeName} - ${att.unit}`
                                                            : '---'}
                                                    </Col>
                                                </Row>
                                            </Col>
                                        </Row>
                                    ) : null}
                                    <Row
                                        wrap={false}
                                        style={{ fontSize: 'smaller' }}
                                    >
                                        <Col span={12}>Check in time</Col>
                                        <Col span={12}>Check out time</Col>
                                    </Row>
                                    <Row wrap={false}>
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            {att.timeIn
                                                ? moment
                                                      .unix(att.timeIn)
                                                      .format('hh:mm a')
                                                : '---'}
                                        </Col>
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            {att.timeOut
                                                ? moment
                                                      .unix(att.timeOut)
                                                      .format('hh:mm a')
                                                : '---'}
                                        </Col>
                                    </Row>
                                    <Divider style={{ margin: '8px 0' }} />
                                    <table>
                                        <tr>
                                            <td style={{ width: 100 }}>
                                                Salary
                                            </td>
                                            <td style={{ width: 100 }}>
                                                ₱
                                                {att.salary
                                                    ? att.salary
                                                    : '---'}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>Incentives</td>
                                            <td>
                                                ₱
                                                {att.incentives
                                                    ? att.incentives
                                                    : '---'}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>Overtime Pay</td>
                                            <td>
                                                ₱
                                                {att.overtimePay
                                                    ? att.overtimePay
                                                    : '---'}{' '}
                                                / {att.overtimeHours}h
                                            </td>
                                        </tr>

                                        <tr>
                                            <td></td>
                                            <td>
                                                <hr />
                                            </td>
                                        </tr>

                                        <tr>
                                            <td>Gross Pay</td>
                                            <td>
                                                ₱
                                                {(att.incentives || 0) +
                                                    (att.salary || 0) +
                                                    (att.overtimePay || 0)}
                                            </td>
                                        </tr>
                                    </table>
                                    {/* <Row
                                        wrap={false}
                                        style={{ fontSize: 'smaller' }}
                                    >
                                        <Col span={12}>Salary</Col>
                                        <Col span={12}>Incentives</Col>
                                    </Row>
                                    <Row
                                        wrap={false}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            ₱{att.salary ? att.salary : '---'}
                                        </Col>
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            ₱
                                            {att.incentives
                                                ? att.incentives
                                                : '---'}
                                        </Col>
                                    </Row>
                                    
                                    <Row
                                        wrap={false}
                                        style={{ fontSize: 'smaller' }}
                                    >
                                        <Col span={12}>Overtime Hours</Col>
                                        <Col span={12}>Overtime Pay</Col>
                                    </Row>
                                    <Row
                                        wrap={false}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            {att.overtimeHours ? att.overtimeHours : '---'}h
                                        </Col>
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            ₱
                                            {att.overtimePay
                                                ? att.overtimePay
                                                : '---'}
                                        </Col>
                                    </Row>
                                    <Row
                                        wrap={false}
                                        style={{ fontSize: 'smaller' }}
                                    >
                                        <Col span={12}>To receive</Col>
                                    </Row>
                                    <Row
                                        wrap={false}
                                        style={{ marginBottom: 12 }}
                                    >
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            ₱{(att.incentives || 0) + (att.salary || 0) + (att.overtimePay || 0)}
                                        </Col>
                                    </Row> */}

                                    <br />
                                    {att.status === 'pending' &&
                                        (role === 'hr_manager' ||
                                            role === 'chairman' ||
                                            role === 'general_manager') && (
                                            <Row
                                                justify="space-evenly"
                                                style={{
                                                    borderTop:
                                                        '1px solid rgba(50, 50, 50, .3)',
                                                    paddingTop: 12,
                                                }}
                                            >
                                                <Col>
                                                    <Tooltip title="Delete Attendance">
                                                        <Button
                                                            type="link"
                                                            key="edit"
                                                            onClick={async () => {
                                                                const ref = doc(
                                                                    db,
                                                                    PERSONNEL_ATTENDANCE_REPOSITORY,
                                                                    att.id as string
                                                                )
                                                                const newAtt = [
                                                                    ...attendance,
                                                                ]
                                                                const idx =
                                                                    newAtt.findIndex(
                                                                        (
                                                                            attendance
                                                                        ) =>
                                                                            attendance.id ===
                                                                            att.id
                                                                    )
                                                                if (idx >= 0) {
                                                                    newAtt.splice(
                                                                        idx,
                                                                        1
                                                                    )
                                                                    setAttendance(
                                                                        newAtt
                                                                    )
                                                                    await deleteDoc(
                                                                        ref
                                                                    )
                                                                    message.success(
                                                                        'Successfully deleted'
                                                                    )
                                                                }
                                                            }}
                                                        >
                                                            <DeleteFilled
                                                                style={{
                                                                    fontSize: 24,
                                                                    fontWeight:
                                                                        'bold',
                                                                    color: '#bd4c5f',
                                                                }}
                                                            />
                                                        </Button>
                                                    </Tooltip>
                                                </Col>
                                                <Col>
                                                    <Tooltip title="Mark as Absent">
                                                        <Button
                                                            type="link"
                                                            key="edit"
                                                            onClick={() =>
                                                                handleUpdateAttendance(
                                                                    att,
                                                                    'absent'
                                                                )
                                                            }
                                                        >
                                                            <CloseCircleFilled
                                                                style={{
                                                                    fontSize: 24,
                                                                    fontWeight:
                                                                        'bold',
                                                                    color: '#bd4c5f',
                                                                }}
                                                            />
                                                        </Button>
                                                    </Tooltip>
                                                </Col>
                                                <Col>
                                                    <Tooltip title="Mark as Done">
                                                        <Button
                                                            type="link"
                                                            key="accept"
                                                            onClick={() =>
                                                                handleUpdateAttendance(
                                                                    att,
                                                                    'done'
                                                                )
                                                            }
                                                        >
                                                            <CheckCircleFilled
                                                                style={{
                                                                    fontSize: 24,
                                                                    fontWeight:
                                                                        'bold',
                                                                    color: '#5cb85c',
                                                                }}
                                                            />
                                                        </Button>
                                                    </Tooltip>
                                                </Col>
                                            </Row>
                                        )}
                                </Card>
                            </Col>
                        )
                    })}
                </Row>
            </Card>
            <br />
        </div>
    )
}

export default PersonnelDashboard
