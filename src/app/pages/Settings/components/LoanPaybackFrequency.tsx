import { Row, Col, Select, message, Button, Switch } from 'antd'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { Frequency } from '../../../../domain/entities/SystemSettings'
import { updateTeam } from '../../../redux/team/team.action'
import { useAppDispatch, useAppSelector } from '../../../store'
import {
    SettingsTitle,
    SettingsDescription,
    FooterDescription,
    SettingsFooterDescription,
} from './template'

const LoanPaybackFrequency = () => {
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)
    const {
        styles,
        paymentFrequency,
        currentTeamPermission,
        activeTeam,
        withInitialLoanPayment,
    } = useAppSelector(
        (state) => ({
            paymentFrequency: state.team.selectedTeamData.paymentFrequency,
            withInitialLoanPayment:
                state.team.selectedTeamData.withInitialLoanPayment,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
            styles: state.styles,
            // loanPenaltyUniformity: state.systemConfig.loanPenaltyUniformity,
        }),
        shallowEqual
    )
    const [value, setValue] = useState<Frequency>(paymentFrequency)
    const [initialLoanPayment, setInitialLoanPayment] = useState<boolean>(
        withInitialLoanPayment
    )

    const handleToggleUniformLoanInterest = (val: boolean) => {
        setLoading(true)
        dispatch(
            updateTeam({
                withInitialLoanPayment: val,
                id: activeTeam,
            })
        )
        message.success('Successfully updated loan initial payment.')
        setLoading(false)
    }
    const handleSavePaymentFreq = async () => {
        setLoading(true)
        await dispatch(
            updateTeam({
                id: activeTeam,
                paymentFrequency: value,
            })
        )
        // dispatch(
        //     updateSystemConfig({
        //         paymentFrequency: value,
        //         notice: {
        //             type: 'info',
        //             description:
        //                 'This will only apply to incoming loans. IT WILL NOT change existing loans.',
        //             message: 'Loan Payment Frequency successfully changed.',
        //             show: true,
        //         },
        //     })
        // )
        message.success('Successfully updated loan payment frequency.')
        setLoading(false)
    }
    const handleSelect = (val: Frequency) => {
        setValue(val)
    }

    useEffect(() => {
        setValue(paymentFrequency)
    }, [paymentFrequency])

    useEffect(() => {
        setInitialLoanPayment(withInitialLoanPayment)
    }, [withInitialLoanPayment])

    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>
                            Loan Payment Interest Frequency
                        </SettingsTitle>
                        <SettingsDescription>
                            Select when to calculate interest.
                        </SettingsDescription>
                        <Row>
                            <Col span={24}>
                                <Select
                                    disabled={
                                        currentTeamPermission.role === 'viewer'
                                    }
                                    value={value}
                                    style={{
                                        width: 200,
                                    }}
                                    loading={loading}
                                    onSelect={handleSelect}
                                    options={[
                                        // {
                                        //     key: 'daily',
                                        //     value: 'daily',
                                        //     label: 'Daily',
                                        // },
                                        {
                                            key: 'monthly',
                                            value: 'monthly',
                                            label: 'Monthly',
                                        },
                                        {
                                            key: 'weekly',
                                            value: 'weekly',
                                            label: 'Weekly',
                                        },
                                        // {
                                        //     key: 'yearly',
                                        //     value: 'yearly',
                                        //     label: 'Yearly',
                                        // },
                                    ]}
                                />
                                {/* <Switch
                                    disabled={
                                        currentTeamPermission.role ===
                                            'viewer' ||
                                        currentTeamPermission.status !==
                                            'accepted'
                                    }
                                    checked={value}
                                    checkedChildren={'Enabled'}
                                    unCheckedChildren={'Disabled'}
                                    onChange={handleSwitchLoanPenalty}
                                /> */}
                            </Col>
                        </Row>
                    </Col>
                </Row>
                <FooterDescription style={{ marginLeft: 2 }}>
                    {/* {value === 'weekly' &&
                        'Calculates interest every 7 days inclusive since due date.'} */}
                    {value === 'monthly' &&
                        'Calculates interest after 30 days since due date.'}
                </FooterDescription>
            </div>
            <div className={'settings-card-footer'}>
                {/* <Row>
                    <Col span={24}>
                        <SettingsFooterDescription>
                            With initial loan payment{' '}
                            <Switch
                                checked={initialLoanPayment}
                                onChange={handleToggleUniformLoanInterest}
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                            />
                        </SettingsFooterDescription>
                    </Col>
                </Row>
                <Divider /> */}

                {currentTeamPermission.role !== 'viewer' && (
                    // <div className={'settings-card-footer'}>
                    <Row justify={'space-between'}>
                        <Col>
                            <Row>
                                <Col span={24}>
                                    <SettingsFooterDescription>
                                        With initial loan payment{' '}
                                        <Switch
                                            checked={initialLoanPayment}
                                            onChange={
                                                handleToggleUniformLoanInterest
                                            }
                                        />
                                    </SettingsFooterDescription>
                                </Col>
                            </Row>
                        </Col>
                        <Col>
                            {/* {currentTeamPermission.role !== 'viewer' && ( */}
                            <Button
                                loading={loading}
                                onClick={handleSavePaymentFreq}
                                style={{
                                    backgroundColor: styles.primary,
                                    color: 'white',
                                }}
                            >
                                Save
                            </Button>
                            {/* )} */}
                        </Col>
                    </Row>
                    // </div>
                )}
                {/*<Row justify={'space-between'}>*/}
                {/*    <Col>*/}
                {/*        /!*<Row>*!/*/}
                {/*        /!*    <Col span={24}>*!/*/}
                {/*        /!*        <Typography.Text type={'secondary'}>*!/*/}
                {/*        /!*            Please use whole numbers only. The system*!/*/}
                {/*        /!*            will automatically calculate it for you.*!/*/}
                {/*        /!*        </Typography.Text>*!/*/}
                {/*        /!*    </Col>*!/*/}
                {/*        /!*</Row>*!/*/}
                {/*    </Col>*/}
                {/*    <Col>*/}
                {/*        {user.type !== 'superadmin' || value === loanPenalty ? (*/}
                {/*            <Button disabled>Save</Button>*/}
                {/*        ) : (*/}
                {/*            <Button*/}
                {/*                onClick={handleSwitchLoanPenalty}*/}
                {/*                style={{*/}
                {/*                    backgroundColor: styles.primary,*/}
                {/*                    color: 'white',*/}
                {/*                }}*/}
                {/*            >*/}
                {/*                Save*/}
                {/*            </Button>*/}
                {/*        )}*/}
                {/*    </Col>*/}
                {/*</Row>*/}
            </div>
        </div>
    )
}

export default LoanPaybackFrequency
