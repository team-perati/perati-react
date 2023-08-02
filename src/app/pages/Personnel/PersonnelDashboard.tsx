import { ArrowLeftOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { db } from '../../../app/boot'
import {
    PERSONNEL_ATTENDANCE_REPOSITORY,
    PERSONNEL_REPOSITORY,
} from '../../../data/repositories/constants'
import { Button, Card, Col, Image, Row, Tag, Typography } from 'antd'
import {
    collection,
    doc,
    getDoc,
    onSnapshot,
    query,
    where,
} from 'firebase/firestore'
import moment from 'moment'
import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import { isLate } from '../Borrowers/helper'
import { Personnel } from '@/domain/entities/Transport'

const PersonnelDashboard = () => {
    const params = useParams()
    const [attendance, setAttendance] = useState<any[]>([])
    const [personnel, setPersonnel] = useState<Personnel | undefined>(undefined)

    const { styles } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    React.useEffect(() => {
        if (!params.personnelId) return

        const main = async () => {
            const personnelSnap = await getDoc(
                doc(db, PERSONNEL_REPOSITORY, params.personnelId as string)
            )
            if (personnelSnap) {
                setPersonnel({
                    ...(personnelSnap.data() as Personnel),
                    id: personnelSnap.id,
                })
            }
            const ref = collection(db, PERSONNEL_ATTENDANCE_REPOSITORY)
            const q = query(ref, where('employeeId', '==', params.personnelId))

            onSnapshot(q, (data) => {
                const datum = data.docs.map((docSnap) => ({
                    ...docSnap.data(),
                    id: docSnap.id,
                }))
                setAttendance(datum)
            })
        }

        main()
    }, [params])

    const navigate = useNavigate()
    return (
        <div>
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
                                    style={{ marginBottom: 0, color: 'white' }}
                                >
                                    Personnel Details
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
                        <Image width={90} src={personnel?.idUrl} />
                    </Col>
                    <Col flex={1}>
                        <Typography.Title style={{ color: 'white' }} level={3}>
                            {[personnel?.displayName]}
                        </Typography.Title>
                        <Row
                            wrap={false}
                            gutter={[24, 24]}
                            justify={'start'}
                            style={{
                                color: 'white',
                                maxWidth: 400,
                                letterSpacing: 1,
                            }}
                        >
                            <Col>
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
                                <div style={{ fontWeight: 'bolder' }}>
                                    {personnel?.role}
                                </div>
                            </Col>
                            <Col>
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
                            <Col>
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
                                              .format('MMMM DD YYYY')
                                        : '--'}
                                </div>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Card>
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
                    {attendance.map((att) => {
                        return (
                            <Col key={att.timeIn}>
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
                                                    {moment
                                                        .unix(att.timeIn)
                                                        .format('MMM DD YYYY')}
                                                </Col>
                                                <Col>
                                                    <Tag
                                                        color={
                                                            isLate(att)
                                                                ? 'darkorange'
                                                                : 'darkgreen'
                                                        }
                                                        style={{
                                                            borderRadius: 10,
                                                        }}
                                                    >
                                                        {isLate(att)
                                                            ? 'Late'
                                                            : 'On Time'}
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
                                    }}
                                >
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
                                            {moment
                                                .unix(att.timeOut)
                                                .format('hh:mm a')}
                                        </Col>
                                        <Col
                                            span={12}
                                            style={{ fontWeight: 'bolder' }}
                                        >
                                            {moment
                                                .unix(att.timeOut)
                                                .format('hh:mm a')}
                                        </Col>
                                    </Row>
                                </Card>
                            </Col>
                        )
                    })}
                </Row>
            </Card>
        </div>
    )
}

export default PersonnelDashboard
