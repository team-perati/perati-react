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
} from 'antd'
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { TRIPS_REPOSITORY } from '../../../../data/repositories/constants'
import { Trip, Vehicle } from '../../../../domain/entities/Transport'
import { db } from '../../../boot'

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

            const datas = doc.docs.map((docSnap) => ({
                ...docSnap.data(),
                id: docSnap.id,
            }))
            // eslint-disable-next-line no-console
            console.log(datas)
            setSchedules(datas)
        }

        main()
    }, [data, status])
    return (
        <div>
            <ProList<Trip>
                rowKey="id"
                headerTitle={
                    <Typography.Title level={3}>{data.title}</Typography.Title>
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
                    },
                    subTitle: {
                        dataIndex: 'driverPayoutStatus',
                        render: (isPaid, record) => {
                            return typeof isPaid === 'boolean' ? (
                                <Space>
                                    <Tag
                                        color={!isPaid ? 'warning' : '#5BD8A6'}
                                    >
                                        Driver: {!isPaid ? 'unpaid' : 'paid'}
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
                                <Typography.Title level={4} type="secondary">
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {schedule.date}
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
                                    Collection Amount:{' '}
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        {schedule.amountCollected}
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
                                                        icon={<UserOutlined />}
                                                    />
                                                }
                                                // title={schedule?.displayName}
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
                                                            {/* {schedule?.phone} */}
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
                                                        icon={<UserOutlined />}
                                                    />
                                                }
                                                // title={assistantData?.displayName}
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
                                                            {/* {assistantData?.phone} */}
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
        </div>
    )
}

export default TripSchedules
