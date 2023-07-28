import { useAppSelector } from '../../../app/store'
import { ProCard } from '@ant-design/pro-components'
import { Row, Col, Button, Grid, Statistic, Typography } from 'antd'
import { useEffect } from 'react'
import { MdPerson } from 'react-icons/md'
import { shallowEqual } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const PersonnelContainer = () => {
    const { xs } = Grid.useBreakpoint()
    const { styles, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const navigate = useNavigate()
    const handleNewDriver = (e: any) => {
        e.preventDefault()
        e.stopPropagation()
        navigate(`new-driver`)
    }

    useEffect(() => {

    }, [activeTeam])
    return (
        <div className="page-layout">
            <ProCard.Group direction={xs ? 'column' : 'row'}>
                <ProCard
                    hoverable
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
                                Total Management Staff
                            </Typography.Title>
                        }
                        value={0}
                        valueStyle={{
                            fontSize: xs ? 16 : undefined,
                        }}
                    />
                </ProCard>
                <ProCard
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
                </ProCard>
                <ProCard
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
                                Issued Payslips Amount
                            </Typography.Title>
                        }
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
    )
}

export default PersonnelContainer