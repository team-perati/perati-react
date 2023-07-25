import {
    Row,
    Col,
    Button,
    InputNumber,
    Select,
    message,
    DatePicker,
} from 'antd'
import moment from 'moment'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import {
    DividendPayoutFrequency,
    dividendPayoutFrequencyTypes,
} from '../../../../domain/entities/Team'
import { updateTeam } from '../../../redux/team/team.action'
import { useAppDispatch, useAppSelector } from '../../../store'
import { SettingsTitle, SettingsDescription } from './template'
const DistributionPolicy = () => {
    const dispatch = useAppDispatch()

    const [loading, setLoading] = useState(false)
    const [values, setValues] = useState<{
        dividendPayoutRatio: number
        retainedEarnings: number
        dividendFrequency: DividendPayoutFrequency
        dividendPayoutDate: number
    }>({
        dividendPayoutRatio: 0,
        retainedEarnings: 0,
        dividendFrequency: 'annual',
        dividendPayoutDate: 0,
    })
    const {
        activeTeam,
        styles,
        currentTeamPermission,
        dividendPayoutRatio,
        retainedEarnings,
        dividendFrequency,
        dividendPayoutDate,
    } = useAppSelector(
        (state) => ({
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
            dividendPayoutRatio:
                state.team.selectedTeamData?.dividendPayoutRatio || 0,
            dividendPayoutDate:
                state.team.selectedTeamData?.dividendPayoutDate ||
                moment().unix(),
            retainedEarnings:
                state.team.selectedTeamData?.retainedEarnings || 0,
            dividendFrequency:
                state.team.selectedTeamData?.dividendFrequency || 'annual',
        }),
        shallowEqual
    )

    useEffect(() => {
        setValues({
            dividendPayoutRatio,
            retainedEarnings,
            dividendFrequency,
            dividendPayoutDate,
        })
    }, [
        dividendPayoutRatio,
        retainedEarnings,
        dividendFrequency,
        dividendPayoutDate,
    ])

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
        message.success('Successfully updated Dividend Policy settings.')
        setLoading(false)
    }

    // eslint-disable-next-line no-console
    console.log(values)

    return (
        <>
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>
                                Retained Earnings Ratio
                            </SettingsTitle>
                            <SettingsDescription>
                                Portion of earnings or profits to be allocated
                                for retained earnings before distributions can
                                be made
                            </SettingsDescription>
                            <InputNumber
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                addonAfter={'%'}
                                style={{
                                    width: 100,
                                }}
                                value={values.retainedEarnings}
                                onChange={(e) =>
                                    handleValuesChange('retainedEarnings', e)
                                }
                            />
                        </Col>
                    </Row>
                    <br />
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Dividend Payout Ratio</SettingsTitle>
                            <SettingsDescription>
                                Portion of earnings or profits to be distributed
                                as dividends
                            </SettingsDescription>
                            <InputNumber
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                addonAfter={'%'}
                                style={{
                                    width: 100,
                                }}
                                value={values.dividendPayoutRatio}
                                onChange={(e) =>
                                    handleValuesChange('dividendPayoutRatio', e)
                                }
                            />
                        </Col>
                    </Row>
                    <br />
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>
                                Dividend Payout Frequency
                            </SettingsTitle>
                            <SettingsDescription>
                                Number of payouts to be made
                            </SettingsDescription>
                            <Row>
                                <Select
                                    options={dividendPayoutFrequencyTypes}
                                    disabled={
                                        currentTeamPermission.role ===
                                            'viewer' ||
                                        currentTeamPermission.status !==
                                            'accepted'
                                    }
                                    size={'large'}
                                    style={{
                                        width: 200,
                                    }}
                                    value={values.dividendFrequency}
                                    dropdownRender={(prop) => prop}
                                    onChange={(e) =>
                                        handleValuesChange(
                                            'dividendFrequency',
                                            e
                                        )
                                    }
                                />
                            </Row>
                            <br />
                            <SettingsDescription>
                                Annual general assembly date
                            </SettingsDescription>
                            <DatePicker
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                onChange={(e) =>
                                    handleValuesChange(
                                        'dividendPayoutDate',
                                        moment.isMoment(e)
                                            ? e.unix()
                                            : moment(e).unix()
                                    )
                                }
                                value={moment.unix(values.dividendPayoutDate)}
                                format="MMMM DD, YYYY"
                                size="large"
                                // onChange={(e) => handleValuesChange('registrationDate', e.target.value)}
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

export default DistributionPolicy
