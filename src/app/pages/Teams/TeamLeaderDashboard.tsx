import {
    ClockCircleOutlined,
    DeleteFilled,
    EditFilled,
} from '@ant-design/icons'
import {
    Card,
    Row,
    Col,
    Typography,
    Empty,
    Tag,
    Divider,
    Tooltip,
    Popconfirm,
    message,
    Button,
} from 'antd'
import { doc, deleteDoc } from 'firebase/firestore'
import moment from 'moment'
import React, { useState } from 'react'
import { PERSONNEL_ATTENDANCE_REPOSITORY } from '../../../data/repositories/constants'
import { Attendance } from '../../../domain/entities/Attendance'
import { db } from '../../boot'
import { useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'

function TeamLeaderDashboard() {
    const [attendance, setAttendance] = useState<any>([])
    const { styles } = useAppSelector(
        (state) => ({
            styles: state.styles,
            userId: state.auth.user.id,
            role: state.auth.user.role,
            email: state.auth.user.email,
            hr: state.team.selectedTeamData.hr,
            // activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const handleShowUpdateAttendance = (data: any) => {}
    return (
        <div>
            <div className="page-layout">
                <Row gutter={[24, 24]}>
                    <Col xs={24} lg={12}>
                        <Card
                            title={
                                <div style={{ color: 'white' }}>
                                    <Row justify={'space-between'}>
                                        <Col>
                                            <Row
                                                align={'middle'}
                                                gutter={[12, 12]}
                                            >
                                                <Col>
                                                    <div
                                                        style={{
                                                            height: 25,
                                                            width: 10,
                                                            borderRadius: 10,
                                                            backgroundColor:
                                                                styles.primary,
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
                                                        Time In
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
                                borderRadius: 12,
                            }}
                        >
                            {!attendance.length && (
                                <Empty style={{ color: 'white' }} />
                            )}
                            <Row gutter={[24, 24]}>
                                {attendance.map((att: Attendance) => {
                                    return (
                                        <Col
                                            key={att.id}
                                            xs={24}
                                            sm={12}
                                            md={8}
                                        >
                                            <Card
                                                bordered={false}
                                                headStyle={{
                                                    borderBottom: 'none',
                                                }}
                                                title={
                                                    <div
                                                        style={{
                                                            color: 'white',
                                                        }}
                                                    >
                                                        <Row
                                                            wrap={false}
                                                            justify={
                                                                'space-between'
                                                            }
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
                                                    borderRadius: 12,
                                                }}
                                                bodyStyle={{
                                                    color: 'white',
                                                    padding: '0 0 12px 0',
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        padding:
                                                            '0 12px 0 18px',
                                                    }}
                                                >
                                                    {att.employeeRole &&
                                                    (att.employeeRole ===
                                                        'driver' ||
                                                        att.employeeRole ===
                                                            'assistant') ? (
                                                        <Row>
                                                            <Col span={24}>
                                                                <Row
                                                                    wrap={false}
                                                                    style={{
                                                                        fontSize:
                                                                            'smaller',
                                                                    }}
                                                                >
                                                                    <Col
                                                                        span={
                                                                            12
                                                                        }
                                                                    >
                                                                        Tandem
                                                                    </Col>
                                                                    <Col
                                                                        span={
                                                                            12
                                                                        }
                                                                    >
                                                                        Unit
                                                                        Details
                                                                    </Col>
                                                                </Row>
                                                                <Row
                                                                    wrap={false}
                                                                    style={{
                                                                        marginBottom: 12,
                                                                    }}
                                                                >
                                                                    <Col
                                                                        span={
                                                                            12
                                                                        }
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
                                                                        span={
                                                                            12
                                                                        }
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
                                                        style={{}}
                                                    >
                                                        <Col span={12}>
                                                            <span
                                                                style={{
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Check In
                                                            </span>
                                                        </Col>
                                                        <Col span={12}>
                                                            <span
                                                                style={{
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Check Out
                                                            </span>
                                                        </Col>
                                                    </Row>
                                                    <Row wrap={false}>
                                                        <Col
                                                            span={12}
                                                            style={{
                                                                fontWeight:
                                                                    'bolder',
                                                            }}
                                                        >
                                                            {att.timeIn
                                                                ? moment
                                                                      .unix(
                                                                          att.timeIn
                                                                      )
                                                                      .format(
                                                                          'hh:mm a'
                                                                      )
                                                                : '---'}
                                                        </Col>
                                                        <Col
                                                            span={12}
                                                            style={{
                                                                fontWeight:
                                                                    'bolder',
                                                            }}
                                                        >
                                                            {att.timeOut
                                                                ? moment
                                                                      .unix(
                                                                          att.timeOut
                                                                      )
                                                                      .format(
                                                                          'hh:mm a'
                                                                      )
                                                                : '---'}
                                                        </Col>
                                                    </Row>
                                                    <Divider
                                                        style={{
                                                            margin: '8px 0',
                                                        }}
                                                    />
                                                    <table>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Time Rendered
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                {att.hoursRendered
                                                                    ? att.hoursRendered
                                                                    : '---'}
                                                                h
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Late
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                {att.minutesLate
                                                                    ? att.minutesLate
                                                                    : '---'}
                                                                m
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Salary
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                ₱
                                                                {att.salary
                                                                    ? att.salary
                                                                    : '---'}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Incentives
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                ₱
                                                                {att.incentives
                                                                    ? att.incentives
                                                                    : '---'}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Overtime Pay
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                ₱
                                                                {att.overtimePay
                                                                    ? att.overtimePay
                                                                    : '---'}{' '}
                                                                /{' '}
                                                                {
                                                                    att.overtimeHours
                                                                }
                                                                h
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
                                                                {(att.incentives ||
                                                                    0) +
                                                                    (att.salary ||
                                                                        0) +
                                                                    (att.overtimePay ||
                                                                        0)}
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </div>

                                                <br />
                                                {att.status === 'pending' && (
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
                                                                <Popconfirm
                                                                    title={
                                                                        "This can't be undone. Are you sure?"
                                                                    }
                                                                    onConfirm={async () => {
                                                                        const ref =
                                                                            doc(
                                                                                db,
                                                                                PERSONNEL_ATTENDANCE_REPOSITORY,
                                                                                att.id as string
                                                                            )
                                                                        const newAtt =
                                                                            [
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
                                                                        if (
                                                                            idx >=
                                                                            0
                                                                        ) {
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
                                                                    <Button
                                                                        type="link"
                                                                        key="edit"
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
                                                                </Popconfirm>
                                                            </Tooltip>
                                                        </Col>
                                                        {/* <Col>
                                                    <Tooltip title="Mark as Absent">
                                                        <Popconfirm
                                                            title={
                                                                "This can't be undone. Are you sure?"
                                                            }
                                                            onConfirm={() =>
                                                                handleUpdateAttendance(
                                                                    att,
                                                                    'absent'
                                                                )
                                                            }
                                                        >
                                                            <Button
                                                                type="link"
                                                                key="edit"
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
                                                        </Popconfirm>
                                                    </Tooltip>
                                                </Col> */}
                                                        <Col>
                                                            <Tooltip
                                                                title={
                                                                    'Update Attendance'
                                                                }
                                                            >
                                                                <Button
                                                                    type="link"
                                                                    onClick={() =>
                                                                        handleShowUpdateAttendance(
                                                                            att
                                                                        )
                                                                    }
                                                                >
                                                                    <EditFilled
                                                                        style={{
                                                                            fontSize: 24,
                                                                            fontWeight:
                                                                                'bold',
                                                                        }}
                                                                    />
                                                                </Button>
                                                            </Tooltip>
                                                        </Col>
                                                        {/* <Col>
                                                    <Tooltip title="Mark as Done">
                                                        <Popconfirm
                                                            title={
                                                                "This can't be undone. Are you sure?"
                                                            }
                                                            onConfirm={() =>
                                                                handleUpdateAttendance(
                                                                    att,
                                                                    'done'
                                                                )
                                                            }
                                                        >
                                                            <Button
                                                                type="link"
                                                                key="accept"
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
                                                        </Popconfirm>
                                                    </Tooltip>
                                                </Col> */}
                                                    </Row>
                                                )}
                                            </Card>
                                        </Col>
                                    )
                                })}
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} lg={12}>
                        <Card
                            title={
                                <div style={{ color: 'white' }}>
                                    <Row justify={'space-between'}>
                                        <Col>
                                            <Row
                                                align={'middle'}
                                                gutter={[12, 12]}
                                            >
                                                <Col>
                                                    <div
                                                        style={{
                                                            height: 25,
                                                            width: 10,
                                                            borderRadius: 10,
                                                            backgroundColor:
                                                                styles.primary,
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
                                                        Time Out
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
                                borderRadius: 12,
                            }}
                        >
                            {!attendance.length && (
                                <Empty style={{ color: 'white' }} />
                            )}
                            <Row gutter={[24, 24]}>
                                {attendance.map((att: Attendance) => {
                                    return (
                                        <Col
                                            key={att.id}
                                            xs={24}
                                            sm={12}
                                            md={8}
                                        >
                                            <Card
                                                bordered={false}
                                                headStyle={{
                                                    borderBottom: 'none',
                                                }}
                                                title={
                                                    <div
                                                        style={{
                                                            color: 'white',
                                                        }}
                                                    >
                                                        <Row
                                                            wrap={false}
                                                            justify={
                                                                'space-between'
                                                            }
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
                                                    borderRadius: 12,
                                                }}
                                                bodyStyle={{
                                                    color: 'white',
                                                    padding: '0 0 12px 0',
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        padding:
                                                            '0 12px 0 18px',
                                                    }}
                                                >
                                                    {att.employeeRole &&
                                                    (att.employeeRole ===
                                                        'driver' ||
                                                        att.employeeRole ===
                                                            'assistant') ? (
                                                        <Row>
                                                            <Col span={24}>
                                                                <Row
                                                                    wrap={false}
                                                                    style={{
                                                                        fontSize:
                                                                            'smaller',
                                                                    }}
                                                                >
                                                                    <Col
                                                                        span={
                                                                            12
                                                                        }
                                                                    >
                                                                        Tandem
                                                                    </Col>
                                                                    <Col
                                                                        span={
                                                                            12
                                                                        }
                                                                    >
                                                                        Unit
                                                                        Details
                                                                    </Col>
                                                                </Row>
                                                                <Row
                                                                    wrap={false}
                                                                    style={{
                                                                        marginBottom: 12,
                                                                    }}
                                                                >
                                                                    <Col
                                                                        span={
                                                                            12
                                                                        }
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
                                                                        span={
                                                                            12
                                                                        }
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
                                                        style={{}}
                                                    >
                                                        <Col span={12}>
                                                            <span
                                                                style={{
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Check In
                                                            </span>
                                                        </Col>
                                                        <Col span={12}>
                                                            <span
                                                                style={{
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Check Out
                                                            </span>
                                                        </Col>
                                                    </Row>
                                                    <Row wrap={false}>
                                                        <Col
                                                            span={12}
                                                            style={{
                                                                fontWeight:
                                                                    'bolder',
                                                            }}
                                                        >
                                                            {att.timeIn
                                                                ? moment
                                                                      .unix(
                                                                          att.timeIn
                                                                      )
                                                                      .format(
                                                                          'hh:mm a'
                                                                      )
                                                                : '---'}
                                                        </Col>
                                                        <Col
                                                            span={12}
                                                            style={{
                                                                fontWeight:
                                                                    'bolder',
                                                            }}
                                                        >
                                                            {att.timeOut
                                                                ? moment
                                                                      .unix(
                                                                          att.timeOut
                                                                      )
                                                                      .format(
                                                                          'hh:mm a'
                                                                      )
                                                                : '---'}
                                                        </Col>
                                                    </Row>
                                                    <Divider
                                                        style={{
                                                            margin: '8px 0',
                                                        }}
                                                    />
                                                    <table>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Time Rendered
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                {att.hoursRendered
                                                                    ? att.hoursRendered
                                                                    : '---'}
                                                                h
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Late
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                {att.minutesLate
                                                                    ? att.minutesLate
                                                                    : '---'}
                                                                m
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Salary
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                ₱
                                                                {att.salary
                                                                    ? att.salary
                                                                    : '---'}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Incentives
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                ₱
                                                                {att.incentives
                                                                    ? att.incentives
                                                                    : '---'}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td
                                                                style={{
                                                                    width: 150,
                                                                    fontWeight:
                                                                        'lighter',
                                                                    fontSize: 12,
                                                                }}
                                                            >
                                                                Overtime Pay
                                                            </td>
                                                            <td
                                                                style={{
                                                                    width: 100,
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                ₱
                                                                {att.overtimePay
                                                                    ? att.overtimePay
                                                                    : '---'}{' '}
                                                                /{' '}
                                                                {
                                                                    att.overtimeHours
                                                                }
                                                                h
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
                                                                {(att.incentives ||
                                                                    0) +
                                                                    (att.salary ||
                                                                        0) +
                                                                    (att.overtimePay ||
                                                                        0)}
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </div>

                                                <br />
                                                {att.status === 'pending' && (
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
                                                                <Popconfirm
                                                                    title={
                                                                        "This can't be undone. Are you sure?"
                                                                    }
                                                                    onConfirm={async () => {
                                                                        const ref =
                                                                            doc(
                                                                                db,
                                                                                PERSONNEL_ATTENDANCE_REPOSITORY,
                                                                                att.id as string
                                                                            )
                                                                        const newAtt =
                                                                            [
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
                                                                        if (
                                                                            idx >=
                                                                            0
                                                                        ) {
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
                                                                    <Button
                                                                        type="link"
                                                                        key="edit"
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
                                                                </Popconfirm>
                                                            </Tooltip>
                                                        </Col>
                                                        {/* <Col>
                                                    <Tooltip title="Mark as Absent">
                                                        <Popconfirm
                                                            title={
                                                                "This can't be undone. Are you sure?"
                                                            }
                                                            onConfirm={() =>
                                                                handleUpdateAttendance(
                                                                    att,
                                                                    'absent'
                                                                )
                                                            }
                                                        >
                                                            <Button
                                                                type="link"
                                                                key="edit"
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
                                                        </Popconfirm>
                                                    </Tooltip>
                                                </Col> */}
                                                        <Col>
                                                            <Tooltip
                                                                title={
                                                                    'Update Attendance'
                                                                }
                                                            >
                                                                <Button
                                                                    type="link"
                                                                    onClick={() =>
                                                                        handleShowUpdateAttendance(
                                                                            att
                                                                        )
                                                                    }
                                                                >
                                                                    <EditFilled
                                                                        style={{
                                                                            fontSize: 24,
                                                                            fontWeight:
                                                                                'bold',
                                                                        }}
                                                                    />
                                                                </Button>
                                                            </Tooltip>
                                                        </Col>
                                                        {/* <Col>
                                                    <Tooltip title="Mark as Done">
                                                        <Popconfirm
                                                            title={
                                                                "This can't be undone. Are you sure?"
                                                            }
                                                            onConfirm={() =>
                                                                handleUpdateAttendance(
                                                                    att,
                                                                    'done'
                                                                )
                                                            }
                                                        >
                                                            <Button
                                                                type="link"
                                                                key="accept"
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
                                                        </Popconfirm>
                                                    </Tooltip>
                                                </Col> */}
                                                    </Row>
                                                )}
                                            </Card>
                                        </Col>
                                    )
                                })}
                            </Row>
                        </Card>
                    </Col>
                </Row>
            </div>
        </div>
    )
}

export default TeamLeaderDashboard
