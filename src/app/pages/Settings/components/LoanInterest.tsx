import React, { useEffect, useState } from 'react'
import { Button, Col, Divider, Input, message, Row, Switch } from 'antd'
import { updateSystemConfig } from '../../../redux/system.slice'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import {
    FooterDescription,
    SettingsDescription,
    SettingsFooterDescription,
    SettingsTitle,
} from './template'
import { updateTeam } from '../../../redux/team/team.action'

function LoanInterest() {
    const dispatch = useAppDispatch()

    const [loading, setLoading] = useState(false)
    const {
        activeTeam,
        loanInterestRate,
        styles,
        uniformLoanInterest,
        // currentTeamPermission,
    } = useAppSelector(
        (state) => ({
            loanInterestRate: state.team.selectedTeamData.loanInterestRate,
            uniformLoanInterest:
                state.team.selectedTeamData.uniformLoanInterest,
            styles: state.styles,
            // currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const [value, setValue] = useState(0)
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

    const handleChange = (val: string) => {
        setValue(parseFloat(val))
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

    useEffect(() => {
        setValue(loanInterestRate)
    }, [loanInterestRate])

    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>Loan Interest Rate</SettingsTitle>
                        <SettingsDescription>
                            Default interest to be used for loan applications
                        </SettingsDescription>
                        <Input
                            // disabled={
                            //     currentTeamPermission.role === 'viewer' ||
                            //     currentTeamPermission.status !== 'accepted'
                            // }
                            size={'large'}
                            style={{
                                width: 200,
                            }}
                            value={value}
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
                                // disabled={
                                //     currentTeamPermission.role === 'viewer' ||
                                //     currentTeamPermission.status !== 'accepted'
                                // }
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
                                    Please use whole numbers only. The system
                                    will automatically calculate it for you.
                                </FooterDescription>
                            </Col>
                        </Row>
                    </Col>
                    <Col>
                        {/* {currentTeamPermission.role === 'viewer' ||
                        currentTeamPermission.status !== 'accepted' ? (
                            <Button disabled>Save</Button>
                        ) : ( */}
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
                        {/* )} */}
                    </Col>
                </Row>
            </div>
        </div>
    )
}

export default LoanInterest
