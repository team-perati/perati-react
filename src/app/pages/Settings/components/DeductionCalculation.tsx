import React, { useEffect, useState } from 'react'
import { Button, Col, message, Row, Select } from 'antd'
import { SettingsDescription, SettingsTitle } from './template'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { updateSystemConfig } from '../../../redux/system.slice'
import { updateTeam } from '../../../redux/team/team.action'

function DeductionCalculation() {
    const dispatch = useAppDispatch()

    const {
        currentTeamPermission,
        deductionFrequency,
        deductionFormula,
        styles,
        activeTeam,
    } = useAppSelector(
        (state) => ({
            deductionFrequency: state.team.selectedTeamData.deductionFrequency,
            deductionFormula: state.team.selectedTeamData.deductionFormula,
            uniformLoanInterest:
                state.team.selectedTeamData.uniformLoanInterest,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const [value, setValue] = useState({
        deductionFrequency,
        deductionFormula,
    })

    const handleSelect = (val: string, name: string) => {
        setValue({
            ...value,
            [name]: val,
        })
    }

    const handleSaveDeductionFreq = async () => {
        await dispatch(
            updateTeam({
                deductionFrequency: value.deductionFrequency,
                deductionFormula: value.deductionFormula,
                id: activeTeam,
            })
        )
        dispatch(
            updateSystemConfig({
                notice: {
                    type: 'info',
                    description:
                        'This will change the entire calculations for the deduction receivable reports, but the data remains the same.',
                    message: 'Deduction Frequency was changed.',
                    show: true,
                },
            })
        )
        message.success('Successfully updated loan interest rate.')
    }
    useEffect(() => {
        setValue({ deductionFrequency, deductionFormula })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deductionFrequency])
    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>Expense Calculation</SettingsTitle>
                        <SettingsDescription>
                            Frequency and formula to be used to calculate the
                            deduction per member.
                        </SettingsDescription>
                        <Row gutter={[12, 12]}>
                            <Col>
                                <Row>
                                    <Col span={24}>Formula</Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Select
                                            disabled={
                                                currentTeamPermission.role ===
                                                    'viewer' ||
                                                currentTeamPermission.status !==
                                                    'accepted'
                                            }
                                            value={value.deductionFormula}
                                            style={{
                                                width: 200,
                                            }}
                                            onSelect={(val: string) =>
                                                handleSelect(
                                                    val,
                                                    'deductionFormula'
                                                )
                                            }
                                            options={[
                                                {
                                                    key: 'equal',
                                                    value: 'equal',
                                                    label: 'Equal',
                                                },
                                                {
                                                    key: 'percentage',
                                                    value: 'percentage',
                                                    label: 'Percentage Based',
                                                },
                                                // {
                                                //     key: 'reversePercentage',
                                                //     value: 'reversePercentage',
                                                //     label: 'Reverse Percentage',
                                                // },
                                            ]}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                            <Col>
                                <Row>
                                    <Col span={24}>Frequency</Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Select
                                            value={value.deductionFrequency}
                                            disabled={
                                                currentTeamPermission.role ===
                                                    'viewer' ||
                                                currentTeamPermission.status !==
                                                    'accepted'
                                            }
                                            style={{
                                                width: 200,
                                            }}
                                            onSelect={(val: string) =>
                                                handleSelect(
                                                    val,
                                                    'deductionFrequency'
                                                )
                                            }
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
                            </Col>
                        </Row>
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
                        {currentTeamPermission.role === 'viewer' ||
                        currentTeamPermission.status !== 'accepted' ||
                        value.deductionFrequency === deductionFrequency ? (
                            <Button disabled>Save</Button>
                        ) : (
                            <Button
                                onClick={handleSaveDeductionFreq}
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

export default DeductionCalculation
