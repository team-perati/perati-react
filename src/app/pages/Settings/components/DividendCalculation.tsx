import React, { useEffect, useState } from 'react'
import { Button, Col, message, Row, Select } from 'antd'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { updateSystemConfig } from '../../../redux/system.slice'
import { SettingsDescription, SettingsTitle } from './template'

function DividendCalculation() {
    const dispatch = useAppDispatch()

    const { user, shareDividendFrequency, styles } = useAppSelector(
        (state) => ({
            user: state.auth.user,
            shareDividendFrequency: state.systemConfig.shareDividendFrequency,
            uniformLoanInterest: state.systemConfig.uniformLoanInterest,
            notice: state.systemConfig.notice,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [value, setValue] = useState<string>(shareDividendFrequency)

    // const handleChange = (val: number) => {
    //     setValues({
    //         ...values,
    //         shareDividendFrequency: val,
    //     })
    // }
    //
    // const handleToggleUniformLoanInterest = (val: boolean) => {
    //     dispatch(
    //         updateSystemConfig({
    //             shareDividendFrequency: val,
    //             notice: {
    //                 type: 'info',
    //                 description:
    //                     'Interests for loan application can be edited. This will only affect incoming loan application, it will NOT affect PREVIOUS loans.',
    //                 message: 'Loan interest uniformity was changed.',
    //                 show: true,
    //             },
    //         })
    //     )
    // }

    const handleSaveDividendFreq = () => {
        dispatch(
            updateSystemConfig({
                shareDividendFrequency: value,
                notice: {
                    type: 'info',
                    description:
                        'This will change the entire calculations for the receivable reports, but the data remains the same.',
                    message: 'Dividend Frequency was changed.',
                    show: true,
                },
            })
        )
        message.success('Successfully updated loan interest rate.')
    }

    const handleSelect = (val: string) => {
        setValue(val)
    }

    useEffect(() => {
        setValue(shareDividendFrequency)
    }, [shareDividendFrequency])

    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>Share Dividend</SettingsTitle>
                        <SettingsDescription>
                            Frequency to be used to calculate the dividend per
                            member.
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
                                    key: 'monthly',
                                    value: 'monthly',
                                    label: 'Monthly',
                                },
                                // {
                                //     key: 'quarterly',
                                //     value: 'quarterly',
                                //     label: 'Quarterly',
                                // },
                                {
                                    key: 'annually',
                                    value: 'annually',
                                    label: 'Annually',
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
                        value === shareDividendFrequency ? (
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

export default DividendCalculation
