import { db } from '../../../app/boot'
import { PAYROLLS_REPOSITORY } from '../../../data/repositories/constants'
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
import { query, collection, where, getDocs } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { MdPerson } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import moment from 'moment'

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
                <Table
                    pagination={false}
                    dataSource={data}
                    columns={[
                        {
                            title: 'Entry',
                            dataIndex: 'currentMonth',
                            sorter: (a, b) =>
                                a.currentMonth.localeCompare(b.currentMonth),
                            // render: (
                            //     text: any
                            //     // record: MemberReceivable,
                            //     // index: number,
                            //     // action: ProCoreActionType
                            // ) => {
                            //     const date = moment.unix(text)
                            //     // eslint-disable-next-line no-console
                            //     console.log(date.format('MMMM DD, YYYY '));

                            //     return `${date.format('MMMM DD, YYYY ')}`
                            // },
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
                            title: '1st Half Release Date',
                            dataIndex: 'salaryReleaseDate15th',
                            width: 200,
                            render: (
                                text: any
                                // record: MemberReceivable,
                                // index: number,
                                // action: ProCoreActionType
                            ) => {
                                const date = moment.unix(text)
                                return `${date.format('ddd, DD')}`
                            },
                        },
                        {
                            title: '2nd Half Release Date',
                            dataIndex: 'salaryReleaseDate30th',
                            width: 200,

                            render: (
                                text: any
                                // record: MemberReceivable,
                                // index: number,
                                // action: ProCoreActionType
                            ) => {
                                const date = moment.unix(text)

                                return `${date.format('ddd, DD')}`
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
