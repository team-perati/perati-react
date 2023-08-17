/* eslint-disable no-unused-vars */
import { UserOutlined } from '@ant-design/icons'
import { ProList } from '@ant-design/pro-components'
import {
    Card,
    Typography,
    Row,
    Col,
    List,
    Avatar,
    Divider,
    Badge,
    BadgeProps,
    Calendar,
    Spin,
    Statistic,
} from 'antd'
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { TRIPS_REPOSITORY } from '../../../../data/repositories/constants'
import { Trip, Vehicle } from '../../../../domain/entities/Transport'
import { db } from '../../../boot'
import moment from 'moment'

import { BiTimer } from 'react-icons/bi'
import { MdTimerOff } from 'react-icons/md'
// import { GiPathDistance } from 'react-icons/gi'
import GoogleMap from '../../../../app/components/GoogleMap'
import Marker from '../../../../app/components/Marker'
import ShiftScheduler from '../ShiftScheduler'

interface TripSchedulesProps {
    data: Vehicle
    status: Trip['status']
}

const TripSchedules = ({ data, status }: TripSchedulesProps) => {
    const [schedules, setSchedules] = useState<any[]>([])
    const [expandedRowKeys, setExpandedRowKeys] = useState<readonly any[]>([])
    const [loading, setLoading] = useState(false)
    // const dispatch = useAppDispatch()
    useEffect(() => {
        if (!data.id) return

        const main = async () => {
            setLoading(true)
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
            setLoading(false)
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
                <div>
                    <div></div>
                    <br />
                    {loading ? <Spin /> : <ShiftScheduler />}
                </div>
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
                    loading={loading}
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
                        // subTitle: {
                        //     dataIndex: 'driverPayoutStatus',
                        //     render: (isPaid, record) => {
                        //         return typeof isPaid === 'boolean' ? (
                        //             <Space>
                        //                 <Tag
                        //                     color={
                        //                         !isPaid ? 'warning' : '#5BD8A6'
                        //                     }
                        //                 >
                        //                     Driver:{' '}
                        //                     {!isPaid ? 'unpaid' : 'paid'}
                        //                 </Tag>
                        //                 {typeof record.assistantPayoutStatus ===
                        //                 'boolean' ? (
                        //                     <Tag
                        //                         color={
                        //                             record.assistantPayoutStatus
                        //                                 ? '#5BD8A6'
                        //                                 : 'warning'
                        //                         }
                        //                     >
                        //                         Assistant:{' '}
                        //                         {!record.assistantPayoutStatus
                        //                             ? 'unpaid'
                        //                             : 'paid'}
                        //                     </Tag>
                        //                 ) : null}
                        //             </Space>
                        //         ) : null
                        //     },
                        // },
                        // description: {
                        //     render: () => {
                        //         return 'Ant Design, a design language for background applications, is refined by Ant UED Team';
                        //     },
                        // },
                        // avatar: {},
                        description: {
                            render: (dom, schedule) => (
                                <Card bodyStyle={{ padding: 0 }}>
                                    {/* <Typography.Title level={4} type="secondary">
                                        <Typography.Text
                                            style={{ fontWeight: 'bold' }}
                                        >
                                        </Typography.Text>
                                    </Typography.Title> */}
                                    <Row>
                                        <Col span={12}>
                                            <Card
                                                style={{ height: '100%' }}
                                                bordered={false}
                                            >
                                                <p
                                                    style={{
                                                        margin: 0,
                                                        fontSize: 24,
                                                    }}
                                                >
                                                    {data.title}
                                                </p>

                                                <Typography.Paragraph
                                                    style={{ marginBottom: 6 }}
                                                >
                                                    <Typography.Text>
                                                        {data.plate}
                                                    </Typography.Text>{' '}
                                                    {' | '}
                                                    <Typography.Text>
                                                        {data.routeName}
                                                    </Typography.Text>
                                                </Typography.Paragraph>
                                            </Card>
                                        </Col>
                                        <Col span={12}>
                                            <Card bordered={false}>
                                                <Row>
                                                    <Col span={24}>
                                                        <Row
                                                            gutter={[6, 12]}
                                                            align={'middle'}
                                                        >
                                                            <Col span={2}>
                                                                <BiTimer
                                                                    style={{
                                                                        color: 'yellowgreen',
                                                                        fontSize: 20,
                                                                        marginLeft:
                                                                            -2,
                                                                        marginTop: 6,
                                                                    }}
                                                                />
                                                            </Col>
                                                            <Col>
                                                                <Typography.Text
                                                                    style={{
                                                                        marginBottom: 4,
                                                                    }}
                                                                >
                                                                    {schedule?.shiftStartTime
                                                                        ? moment
                                                                              .unix(
                                                                                  schedule.shiftStartTime
                                                                              )
                                                                              .format(
                                                                                  'ddd · MMM DD · h:mmA'
                                                                              )
                                                                        : '--'}
                                                                </Typography.Text>
                                                            </Col>
                                                        </Row>
                                                        <Row
                                                            gutter={[6, 12]}
                                                            align={'middle'}
                                                        >
                                                            <Col span={2}>
                                                                <MdTimerOff
                                                                    style={{
                                                                        color: 'red',
                                                                        fontSize: 18,
                                                                        marginTop: 6,
                                                                    }}
                                                                />
                                                            </Col>
                                                            <Col>
                                                                <Typography.Text
                                                                    style={{
                                                                        marginBottom: 4,
                                                                    }}
                                                                >
                                                                    {schedule?.shiftEndTime
                                                                        ? moment
                                                                              .unix(
                                                                                  schedule.shiftEndTime
                                                                              )
                                                                              .format(
                                                                                  'ddd · MMM DD · h:mmA'
                                                                              )
                                                                        : '--'}
                                                                </Typography.Text>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>
                                                {/* <Row>
                                                    <Col span={24}>
                                                        <Row
                                                            gutter={[6, 12]}
                                                            align={'middle'}
                                                        >
                                                            <Col span={2}>
                                                                <GiPathDistance
                                                                    style={{
                                                                        color: 'lightblue',
                                                                        fontSize: 18,
                                                                        marginTop: 6,
                                                                    }}
                                                                />
                                                            </Col>
                                                            <Col>
                                                                <Typography.Text
                                                                    style={{
                                                                        marginBottom: 4,
                                                                    }}
                                                                >
                                                                    {schedule?.distanceTraveled ||
                                                                        '--'}
                                                                </Typography.Text>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row> */}
                                            </Card>
                                        </Col>
                                    </Row>
                                    <Card
                                        loading={loading}
                                        bordered={false}
                                        bodyStyle={{ padding: '0 24px 24px' }}
                                    >
                                        <Row gutter={[24, 24]}>
                                            <Col span={8}>
                                                <Statistic
                                                    title="Total Gross"
                                                    value={
                                                        schedule.totalRevenue
                                                    }
                                                    prefix={'₱'}
                                                    precision={2}
                                                />
                                            </Col>
                                            <Col span={8}>
                                                <Statistic
                                                    title="Total Expenses"
                                                    value={
                                                        schedule.totalExpenses ||
                                                        0
                                                    }
                                                    prefix={'₱'}
                                                    precision={2}
                                                />
                                            </Col>
                                            <Col>
                                                <Statistic
                                                    title="Net Income"
                                                    value={
                                                        (schedule?.totalRevenue ||
                                                            0) -
                                                        (schedule?.totalExpenses ||
                                                            0)
                                                    }
                                                    prefix={'₱'}
                                                    precision={2}
                                                />
                                            </Col>
                                        </Row>
                                    </Card>
                                    {data.withGps ? (
                                        <GoogleMap>
                                            {data.coords && (
                                                <Marker
                                                    {...data.coords}
                                                    vehicle={data}
                                                    id={data?.id as string}
                                                    // use your hover state (from store, react-controllables etc...)
                                                />
                                            )}
                                        </GoogleMap>
                                    ) : (
                                        <Divider />
                                    )}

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
                                                            <Row>
                                                                In:
                                                                {schedule
                                                                    ?.driver
                                                                    ?.timeInOfTheDay
                                                                    ? schedule
                                                                          ?.driver
                                                                          ?.timeInOfTheDay
                                                                    : '--'}
                                                            </Row>
                                                            <Row>
                                                                Out:
                                                                {schedule
                                                                    ?.driver
                                                                    ?.timeOutOfTheDay
                                                                    ? schedule
                                                                          ?.driver
                                                                          ?.timeOutOfTheDay
                                                                    : '--'}
                                                            </Row>
                                                        </div>
                                                    }
                                                />
                                            </List.Item>
                                        </Col>
                                        {schedule?.assistant && (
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
                                                                <Row>
                                                                    In:
                                                                    {schedule
                                                                        ?.assistant
                                                                        ?.timeInOfTheDay
                                                                        ? schedule
                                                                              ?.assistant
                                                                              ?.timeInOfTheDay
                                                                        : '--'}
                                                                </Row>
                                                                <Row>
                                                                    Out:
                                                                    {schedule
                                                                        ?.assistant
                                                                        ?.timeOutOfTheDay
                                                                        ? schedule
                                                                              ?.assistant
                                                                              ?.timeOutOfTheDay
                                                                        : '--'}
                                                                </Row>
                                                            </div>
                                                        }
                                                    />
                                                </List.Item>
                                            </Col>
                                        )}
                                    </Row>
                                </Card>
                            ),
                        },
                    }}
                />
            )}
        </div>
    )
}

export default TripSchedules
