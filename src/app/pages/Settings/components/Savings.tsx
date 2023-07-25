import { Row, Col, Button, InputNumber, message } from 'antd'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { updateTeam } from '../../../redux/team/team.action'
import { useAppDispatch, useAppSelector } from '../../../store'
import { SettingsTitle, SettingsDescription } from './template'

const Savings = () => {
    const [values, setValues] = useState({
        maximumBalance: 0,
        minimumBalance: 0,
    })
    const [loading, setLoading] = useState(false)
    const dispatch = useAppDispatch()

    const {
        activeTeam,
        styles,
        currentTeamPermission,
        minimumBalance,
        maximumBalance,
    } = useAppSelector(
        (state) => ({
            minimumBalance: state.team.selectedTeamData.minimumBalance,
            maximumBalance: state.team.selectedTeamData.maximumBalance,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const handleValuesChange = (name: string, val: any) => {
        setValues({
            ...values,
            [name]: val,
        })
    }

    const handleSave = async () => {
        setLoading(true)
        await dispatch(
            updateTeam({
                ...values,
                id: activeTeam,
            })
        )
        message.success('Successfully updated savings settings.')
        setLoading(false)
    }

    useEffect(() => {
        setValues({
            minimumBalance,
            maximumBalance,
        })
    }, [minimumBalance, maximumBalance])

    return (
        <>
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Minimum Balance</SettingsTitle>
                            <SettingsDescription>
                                The minimum required balance for savings
                                accounts.
                            </SettingsDescription>
                            <InputNumber
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: 200,
                                }}
                                value={values.minimumBalance}
                                onChange={(e) =>
                                    handleValuesChange('minimumBalance', e)
                                }
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>
                    <Row justify={'space-between'} wrap={false}>
                        <Col></Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                            currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>

            <br />
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Maximum Balance</SettingsTitle>
                            <SettingsDescription>
                                The maximum allowed balance for savings
                                accounts.
                            </SettingsDescription>
                            <InputNumber
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: 200,
                                }}
                                value={values.maximumBalance}
                                onChange={(e) =>
                                    handleValuesChange('maximumBalance', e)
                                }
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>
                    <Row justify={'space-between'} wrap={false}>
                        <Col></Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                            currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSave}
                                    style={{
                                        backgroundColor: styles.primary,
                                        color: 'white',
                                    }}
                                >
                                    Save
                                </Button>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>
        </>
    )
}

export default Savings
