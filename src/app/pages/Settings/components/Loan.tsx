import { Row, Col, Input, Button, Divider, Switch, message, Select } from 'antd'
import {
    SettingsTitle,
    SettingsDescription,
    FooterDescription,
    SettingsFooterDescription,
} from './template'
import { useAppDispatch, useAppSelector } from '../../../store'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { updateSystemConfig } from '../../../redux/system.slice'
import { updateTeam } from '../../../redux/team/team.action'
import { interestCalculations, Team } from '../../../../domain/entities/Team'

const Loan = () => {
    const [value, setValue] = useState(0)
    const [values, setValues] = useState<{
        loanInterestRate: number
        minimumLoanAmount: number
        maximumLoanAmount: number
        loanInterestType: Team['loanInterestType']
    }>({
        loanInterestRate: 0,
        minimumLoanAmount: 0,
        maximumLoanAmount: 0,
        loanInterestType: 'straight-line',
    })
    const [loading, setLoading] = useState(false)
    const dispatch = useAppDispatch()

    const {
        activeTeam,
        loanInterestRate,
        minimumLoanAmount,
        maximumLoanAmount,
        styles,
        uniformLoanInterest,
        currentTeamPermission,
        loanInterestType,
    } = useAppSelector(
        (state) => ({
            loanInterestRate: state.team.selectedTeamData.loanInterestRate,
            loanInterestType: state.team.selectedTeamData.loanInterestType,
            minimumLoanAmount: state.team.selectedTeamData.minimumLoanAmount,
            maximumLoanAmount: state.team.selectedTeamData.maximumLoanAmount,
            uniformLoanInterest:
                state.team.selectedTeamData.uniformLoanInterest,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const handleChange = (val: string) => {
        setValue(parseFloat(val))
    }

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
        message.success('Successfully updated loan settings.')
        setLoading(false)
    }
    const handleToggleUniformLoanInterest = async (val: boolean) => {
        setLoading(true)
        await dispatch(
            updateTeam({
                uniformLoanInterest: val,
                id: activeTeam,
            })
        )

        dispatch(
            updateSystemConfig({
                uniformLoanInterest: val,
                notice: {
                    type: 'info',
                    description:
                        'Interests for loan application can be edited. This will only affect incoming loan application, it will NOT affect PREVIOUS loans.',
                    message: 'Loan interest uniformity was changed.',
                    show: true,
                },
            })
        )
        message.success('Successfully updated loan interest uniformity.')
        setLoading(false)
    }

    const handleSaveLoanInterest = async () => {
        setLoading(true)
        await dispatch(
            updateTeam({
                loanInterestRate: value,
                id: activeTeam,
            })
        )
        dispatch(
            updateSystemConfig({
                notice: {
                    type: 'info',
                    description:
                        'This will affect to all incoming loan application, it will NOT affect PREVIOUS loans.',
                    message: 'Loan interest was changed.',
                    show: true,
                },
            })
        )
        message.success('Successfully updated loan interest rate.')
        setLoading(false)
    }

    useEffect(() => {
        setValues({
            minimumLoanAmount,
            maximumLoanAmount,
            loanInterestRate,
            loanInterestType,
        })
    }, [
        minimumLoanAmount,
        maximumLoanAmount,
        loanInterestRate,
        loanInterestType,
    ])

    return (
        <>
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Loan Interest Rate</SettingsTitle>
                            <SettingsDescription>
                                Default interest to be used for loan
                                applications
                            </SettingsDescription>
                            <Input
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: 200,
                                }}
                                value={values.loanInterestRate}
                                suffix={<>%</>}
                                onChange={(e) => handleChange(e.target.value)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>
                    <Row>
                        <Col span={24}>
                            <SettingsFooterDescription>
                                Uniform to all loan application{' '}
                                <Switch
                                    checked={uniformLoanInterest}
                                    onChange={handleToggleUniformLoanInterest}
                                    loading={loading}
                                    disabled={
                                        currentTeamPermission.role ===
                                            'viewer' ||
                                        currentTeamPermission.status !==
                                            'accepted'
                                    }
                                />
                            </SettingsFooterDescription>
                        </Col>
                    </Row>
                    <Divider />
                    <Row justify={'space-between'} wrap={false}>
                        <Col>
                            <Row>
                                <Col span={24}>
                                    <FooterDescription>
                                        Please use whole numbers only. The
                                        system will automatically calculate it
                                        for you.
                                    </FooterDescription>
                                </Col>
                            </Row>
                        </Col>
                        <Col>
                            {currentTeamPermission.role === 'viewer' ||
                            currentTeamPermission.status !== 'accepted' ? (
                                <Button disabled>Save</Button>
                            ) : (
                                <Button
                                    loading={loading}
                                    onClick={handleSaveLoanInterest}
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
                            <SettingsTitle>Loan Interest Formula</SettingsTitle>
                            <SettingsDescription>
                                Formula to be used when generating the
                                amortization schedule of a loan.
                            </SettingsDescription>

                            <Select
                                options={interestCalculations}
                                size="large"
                                style={{ width: '50%' }}
                                value={values.loanInterestType}
                                onSelect={(val: any) =>
                                    handleValuesChange('loanInterestType', val)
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

            {/* <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Minimum Loan Amount</SettingsTitle>
                            <SettingsDescription>
                                Minimum loan amount this branch is allowed.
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
                                value={values.minimumLoanAmount}
                                onChange={(e) => handleValuesChange('minimumLoanAmount', e)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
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
                            <SettingsTitle>Maximum Loan Amount</SettingsTitle>
                            <SettingsDescription>
                                Maximum loan amount this branch is allowed.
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
                                value={values.maximumLoanAmount}
                                onChange={(e) => handleValuesChange('maximumLoanAmount', e)}
                            />
                        </Col>
                    </Row>
                </div>
                <div className={'settings-card-footer'}>

                    <Row justify={'space-between'} wrap={false}>
                        <Col>

                        </Col>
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
            </div> */}
        </>
    )
}

export default Loan
