import React, { useEffect, useState } from 'react'
import { Button, Col, message, Row, Select } from 'antd'
import { SettingsDescription, SettingsTitle } from './template'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { updateSystemConfig } from '../../../redux/system.slice'
import { InfoCircleOutlined } from '@ant-design/icons'

function LoanCompound() {
    const dispatch = useAppDispatch()

    const { user, compoundInterest, styles } = useAppSelector(
        (state) => ({
            user: state.auth.user,
            compoundInterest: state.systemConfig.compoundInterest,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [value, setValue] = useState<string>(compoundInterest)
    const handleSaveDividendFreq = () => {
        dispatch(
            updateSystemConfig({
                compoundInterest: value,
                notice: {
                    type: 'info',
                    description:
                        'This will only apply to incoming loans. IT WILL NOT change existing loans.',
                    message: 'Loan compound successfully changed.',
                    show: true,
                },
            })
        )
        message.success('Successfully updated loan compound.')
    }

    const handleSelect = (val: string) => {
        setValue(val)
    }

    useEffect(() => {
        setValue(compoundInterest)
    }, [compoundInterest])

    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>Loan Compound</SettingsTitle>
                        <SettingsDescription>
                            Compound to be used for every loan.
                        </SettingsDescription>
                        <SettingsDescription>
                            <InfoCircleOutlined
                                style={{
                                    color: styles.primary,
                                }}
                            />{' '}
                            This will only apply to incoming loans.
                        </SettingsDescription>
                        <Select
                            disabled={user.type !== 'superadmin'}
                            value={value}
                            style={{
                                width: 200,
                            }}
                            onSelect={handleSelect}
                            options={[
                                {
                                    key: 'fix',
                                    value: 'fix',
                                    label: 'Fix',
                                },
                                {
                                    key: 'continuous',
                                    value: 'continuous',
                                    label: 'Continuous',
                                },
                            ]}
                        />
                    </Col>
                </Row>
            </div>

            <div className={'settings-card-footer'}>
                <Row justify={'space-between'}>
                    <Col>
                        {/*<Row>*/}
                        {/*    <Col span={24}>*/}
                        {/*        <Typography.Text type={'secondary'}>*/}
                        {/*            Please use whole numbers only. The system*/}
                        {/*            will automatically calculate it for you.*/}
                        {/*        </Typography.Text>*/}
                        {/*    </Col>*/}
                        {/*</Row>*/}
                    </Col>
                    <Col>
                        {user.type !== 'superadmin' ||
                        value === compoundInterest ? (
                            <Button disabled>Save</Button>
                        ) : (
                            <Button
                                onClick={handleSaveDividendFreq}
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

export default LoanCompound
