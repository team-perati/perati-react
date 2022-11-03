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

function LoanInterest() {
    const dispatch = useAppDispatch()

    const { user, loanInterestRate, styles, uniformLoanInterest } =
        useAppSelector(
            (state) => ({
                user: state.auth.user,
                loanInterestRate: state.systemConfig.loanInterestRate,
                uniformLoanInterest: state.systemConfig.uniformLoanInterest,
                styles: state.styles,
            }),
            shallowEqual
        )

    const [value, setValue] = useState(0)
    const handleSaveLoanInterest = () => {
        dispatch(
            updateSystemConfig({
                loanInterestRate: value,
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
    }

    const handleChange = (val: string) => {
        setValue(parseFloat(val))
    }

    const handleToggleUniformLoanInterest = (val: boolean) => {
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
    }

    useEffect(() => {
        setValue(loanInterestRate)
    }, [loanInterestRate])

    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>Loan Interest</SettingsTitle>
                        <SettingsDescription>
                            Default interest to be used for loan applications
                        </SettingsDescription>
                        <Input
                            disabled={user.type !== 'superadmin'}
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
                                disabled={user.type !== 'superadmin'}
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
                        {user.type !== 'superadmin' ||
                        value === loanInterestRate ? (
                            <Button disabled>Save</Button>
                        ) : (
                            <Button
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
    )
}

export default LoanInterest
