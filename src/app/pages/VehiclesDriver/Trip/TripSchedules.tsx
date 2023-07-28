import { UserOutlined } from '@ant-design/icons'
import { ProList } from '@ant-design/pro-components'
import {
    Card,
    Button,
    Typography,
    Row,
    Col,
    List,
    Avatar,
    Divider,
    Tag,
    Space,
    Badge,
    BadgeProps,
    Calendar,
} from 'antd'
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { TRIPS_REPOSITORY } from '../../../../data/repositories/constants'
import { Trip, Vehicle } from '../../../../domain/entities/Transport'
import { db } from '../../../boot'
import moment from 'moment'

interface TripSchedulesProps {
    data: Vehicle
    status: Trip['status']
}

const TripSchedules = ({ data, status }: TripSchedulesProps) => {
    const [schedules, setSchedules] = useState<any[]>([])
    const [expandedRowKeys, setExpandedRowKeys] = useState<readonly any[]>([])
    // const dispatch = useAppDispatch()
    useEffect(() => {
        if (!data.id) return

        const main = async () => {
            const ref = collection(db, TRIPS_REPOSITORY)
            const q = query(
                ref,
                where('vehicleId', '==', data.id),
                where('status', '==', status),
                orderBy('modified', 'desc')
            )

            const doc = await getDocs(q)

            const datas = doc.docs.map(
                (docSnap) =>
                    ({
                        ...docSnap.data(),
                        id: docSnap.id,
                    } as Trip)
            )
            // eslint-disable-next-line no-console
            console.log(datas)
            setSchedules(datas)

            const objs: any = {}

            datas.forEach((sched, idx) => {
                const date = sched.shiftStartTime
                    ? moment.unix(sched.shiftStartTime).format('DD-MM-yyyy')
                    : sched.date
                if (!objs[date]) {
                    objs[date] = []
                }

                objs[date].push({
                    id: idx,
                    startAt: sched.shiftStartTime
                        ? moment.unix(sched.shiftStartTime).toISOString()
                        : sched.date,
                    endAt: sched.shiftStartTime
                        ? moment
                              .unix(sched.shiftStartTime)
                              .add(8, 'hours')
                              .toISOString()
                        : sched.date,
                    summary: sched.notes,
                    color: '',
                })
            })
        }

        main()
    }, [data, status])

    const getListData = (date: any) => {
        const nowMonth = date.format('DDDD')
        const nowYear = date.format('YYYY')
        return schedules
            .map((sched: Trip) => {
                const schedMonth = sched.shiftStartTime
                    ? moment.unix(sched.shiftStartTime).format('DDDD')
                    : sched.date
                const schedYear = sched.shiftStartTime
                    ? moment.unix(sched.shiftStartTime).format('YYYY')
                    : sched.date
                if (
                    schedMonth.includes(nowMonth) &&
                    schedYear.includes(nowYear)
                )
                    return {
                        type:
                            sched.paymentStatus === 'pending'
                                ? 'warning'
                                : 'success',
                        content: `${
                            sched.shiftStartTime
                                ? moment
                                      .unix(sched.shiftStartTime)
                                      .format('h:mm A')
                                : ''
                        }`,
                    }
                return false
            })
            .filter(Boolean)
    }

    // const getMonthData = (date: Moment) => {
    //     const nowMonth = date.format("MMMM")
    //     const nowYear = date.format("YYYY")
    //     return schedules.map(sched => {
    //         const schedMonth = sched.shiftStartTime ?   moment.unix(sched.shiftStartTime).format("MMMM") : sched.date
    //         const schedYear = sched.shiftStartTime ?   moment.unix(sched.shiftStartTime).format("YYYY") : sched.date
    //         if(schedMonth.includes(nowMonth) && schedYear.includes(nowYear)) return { type: 'warning', content: sched.date}
    //         return false
    //     }).filter(Boolean)
    // }
    // const monthCellRender = (value: Moment) => {
    //     const num = getMonthData(value);
    //     return num ? (
    //       <div className="notes-month">
    //         <section>{num}</section>
    //         <span>Backlog number</span>
    //       </div>
    //     ) : null;
    //   };

    const dateCellRender = (value: any) => {
        const listData = getListData(value)
        return (
            <ul className="events">
                {listData.map((item: any) => (
                    <li key={item.content}>
                        <Badge
                            status={item.type as BadgeProps['status']}
                            text={item.content}
                        />
                    </li>
                ))}
            </ul>
        )
    }

    //   const cellRender = (current: any, info: any) => {
    //     if (info.type === 'date') return dateCellRender(current);
    //     if (info.type === 'month') return monthCellRender(current);
    //     return info.originNode;
    //   };

    // eslint-disable-next-line no-console
    // console.log(kalendObjs)
    return (
        <div>
            {status === 'waiting' ? (
                <Calendar dateCellRender={dateCellRender} />
            ) : (
                <ProList<Trip>
                    rowKey="id"
                    headerTitle={
                        <Typography.Title level={3}>
                            {data.title}
                        </Typography.Title>
                    }
                    // toolBarRender={() => {
                    //     return [
                    //         <Button key="3" type="primary">
                    //             新建
                    //         </Button>,
                    //     ];
                    // }}
                    expandable={{
                        expandedRowKeys,
                        onExpandedRowsChange: setExpandedRowKeys,
                    }}
                    dataSource={schedules}
                    size="large"
                    bordered
                    cardBordered
                    metas={{
                        title: {
                            dataIndex: 'date',
                            render: (date, record) => {
                                return (
                                    <>
                                        {date} -{' '}
                                        {record?.shiftStartTime
                                            ? moment
                                                  .unix(record.shiftStartTime)
                                                  .format('h:mm A')
                                            : ''}
                                    </>
                                )
                            },
                        },
                        subTitle: {
                            dataIndex: 'driverPayoutStatus',
                            render: (isPaid, record) => {
                                return typeof isPaid === 'boolean' ? (
                                    <Space>
                                        <Tag
                                            color={
                                                !isPaid ? 'warning' : '#5BD8A6'
                                            }
                                        >
                                            Driver:{' '}
                                            {!isPaid ? 'unpaid' : 'paid'}
                                        </Tag>
                                        {typeof record.assistantPayoutStatus ===
                                        'boolean' ? (
                                            <Tag
                                                color={
                                                    record.assistantPayoutStatus
                                                        ? '#5BD8A6'
                                                        : 'warning'
                                                }
                                            >
                                                Assistant:{' '}
                                                {!record.assistantPayoutStatus
                                                    ? 'unpaid'
                                                    : 'paid'}
                                            </Tag>
                                        ) : null}
                                    </Space>
                                ) : null
                            },
                        },
                        // description: {
                        //     render: () => {
                        //         return 'Ant Design, a design language for background applications, is refined by Ant UED Team';
                        //     },
                        // },
                        // avatar: {},
                        description: {
                            render: (dom, schedule) => (
                                <Card>
                                    {/* <Typography.Title level={4} type="secondary">
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                        </Typography.Text>
                                    </Typography.Title> */}

                                    <Typography.Title
                                        level={5}
                                        style={{ margin: 0 }}
                                        type="secondary"
                                    >
                                        Remittance:{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            ₱{schedule.amountCollected}
                                        </Typography.Text>
                                    </Typography.Title>

                                    <Typography.Title
                                        level={5}
                                        style={{ margin: 0 }}
                                        type="secondary"
                                    >
                                        Total round trips:{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            {schedule.totalRoundTrips}
                                        </Typography.Text>
                                    </Typography.Title>
                                    <Typography.Title
                                        level={5}
                                        style={{ margin: 0 }}
                                        type="secondary"
                                    >
                                        Gas Consumption:{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            {schedule?.totalGasConsumed || 0}L
                                        </Typography.Text>
                                    </Typography.Title>
                                    <Typography.Title
                                        level={5}
                                        style={{ margin: 0 }}
                                        type="secondary"
                                    >
                                        Gas Cost:{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            ₱{schedule?.totalGasCost || 0}
                                        </Typography.Text>
                                    </Typography.Title>
                                    <Typography.Title
                                        level={5}
                                        style={{ margin: 0 }}
                                        type="secondary"
                                    >
                                        Notes:{' '}
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        ></Typography.Text>
                                    </Typography.Title>
                                    <Typography.Title
                                        level={5}
                                        style={{ margin: 0 }}
                                        type="secondary"
                                    >
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                            {schedule.notes}
                                        </Typography.Text>
                                    </Typography.Title>
                                    <br />

                                    <Row>
                                        <Col span={12}>
                                            <List.Item>
                                                <List.Item.Meta
                                                    avatar={
                                                        <Avatar
                                                            size="large"
                                                            icon={
                                                                <UserOutlined />
                                                            }
                                                        />
                                                    }
                                                    title={
                                                        schedule?.driver
                                                            ?.displayName
                                                    }
                                                    description={
                                                        <div>
                                                            <Row>
                                                                <Typography.Text
                                                                    style={{}}
                                                                >
                                                                    Driver
                                                                </Typography.Text>
                                                            </Row>
                                                            <Row>
                                                                {
                                                                    schedule
                                                                        ?.driver
                                                                        ?.phone
                                                                }
                                                            </Row>
                                                        </div>
                                                    }
                                                />
                                            </List.Item>
                                        </Col>
                                        <Col span={12}>
                                            <List.Item>
                                                <List.Item.Meta
                                                    avatar={
                                                        <Avatar
                                                            size="large"
                                                            icon={
                                                                <UserOutlined />
                                                            }
                                                        />
                                                    }
                                                    title={
                                                        schedule?.assistant
                                                            ?.displayName
                                                    }
                                                    description={
                                                        <div>
                                                            <Row>
                                                                <Typography.Text
                                                                    style={{}}
                                                                >
                                                                    Assistant
                                                                </Typography.Text>
                                                            </Row>
                                                            <Row>
                                                                {
                                                                    schedule
                                                                        ?.assistant
                                                                        ?.phone
                                                                }
                                                            </Row>
                                                        </div>
                                                    }
                                                />
                                            </List.Item>
                                        </Col>
                                    </Row>
                                    <Divider />
                                    <Row>
                                        <Col span={6}>
                                            <Button
                                                type="link"
                                                style={{
                                                    padding: 0,
                                                    cursor: 'default',
                                                }}
                                            >
                                                Time in
                                            </Button>
                                        </Col>
                                        <Col span={6}>
                                            <Button
                                                type="link"
                                                style={{
                                                    padding: 0,
                                                    cursor: 'default',
                                                }}
                                            >
                                                Time out
                                            </Button>
                                        </Col>
                                        <Col span={6}>
                                            <Button
                                                type="link"
                                                style={{
                                                    padding: 0,
                                                    cursor: 'default',
                                                }}
                                            >
                                                Start Overtime
                                            </Button>
                                        </Col>
                                        <Col span={6}>
                                            <Button
                                                type="link"
                                                style={{
                                                    padding: 0,
                                                    cursor: 'default',
                                                }}
                                            >
                                                End Overtime
                                            </Button>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={6}>
                                            {schedule.timeIn
                                                ? schedule.timeIn
                                                : '--'}
                                        </Col>
                                        {
                                            <Col span={6}>
                                                {schedule.timeOut
                                                    ? schedule.timeOut
                                                    : '--'}
                                            </Col>
                                        }
                                        {
                                            <Col span={6}>
                                                {schedule.startOvertime
                                                    ? schedule.startOvertime
                                                    : '--'}
                                            </Col>
                                        }
                                        {
                                            <Col span={6}>
                                                {schedule.endOvertime
                                                    ? schedule.endOvertime
                                                    : '--'}
                                            </Col>
                                        }
                                    </Row>
                                </Card>
                            ),
                        },
                        // actions: {
                        //     render: () => {
                        //         return <a key="invite">邀请</a>;
                        //     },
                        // },
                    }}
                />
            )}
        </div>
    )
}

export default TripSchedules
