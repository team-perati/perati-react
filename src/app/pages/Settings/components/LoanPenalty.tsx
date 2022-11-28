import { useEffect, useState } from 'react'
import { Col, message, Row, Switch } from 'antd'
import {
    FooterDescription,
    SettingsDescription,
    // SettingsFooterDescription,
    SettingsTitle,
} from './template'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import { updateSystemConfig } from '../../../redux/system.slice'
import { updateTeam } from '../../../redux/team/team.action'

function LoanPenalty() {
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)

    const { loanPenalty, currentTeamPermission, activeTeam } = useAppSelector(
        (state) => ({
            loanPenalty: state.team.selectedTeamData.loanPenalty,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
            // loanPenaltyUniformity: state.systemConfig.loanPenaltyUniformity,
        }),
        shallowEqual
    )

    const [value, setValue] = useState(loanPenalty)

    const handleSwitchLoanPenalty = async (val: boolean) => {
        setLoading(true)
        await dispatch(
            updateTeam({
                loanPenalty: val,
                id: activeTeam,
            })
        )

        dispatch(
            updateSystemConfig({
                notice: {
                    type: 'info',
                    description:
                        'This will apply to incoming new loans, but not to the loans who have existing due date penalty.',
                    message: 'Loan Penalty was changed.',
                    show: true,
                },
            })
        )
        message.success(
            `Successfully ${val ? 'enabled' : 'disabled'} loan penalty.`,
            10
        )
        setLoading(false)
    }

    // const handleSwitchLoanPenaltyUniformity = (val: boolean) => {
    //     dispatch(
    //         updateSystemConfig({
    //             loanPenaltyUniformity: val,
    //             notice: {
    //                 type: 'info',
    //                 description:
    //                     'This will apply to incoming new loans, but not to the loans who have existing due date penalty.',
    //                 message: 'Loan Penalty was changed.',
    //                 show: true,
    //             },
    //         })
    //     )
    //     message.success(
    //         `Successfully ${
    //             val ? 'enabled' : 'disabled'
    //         } loan penalty uniformity.`
    //     )
    // }

    useEffect(() => {
        setValue(loanPenalty)
    }, [loanPenalty])
    return (
        <div className={'settings-card'}>
            <div className={'settings-card-content'}>
                <Row>
                    <Col span={24}>
                        <SettingsTitle>Loan Penalty</SettingsTitle>
                        <SettingsDescription>
                            Default loan due date penalty
                        </SettingsDescription>
                        <Row>
                            <Col span={24}>
                                <Switch
                                    loading={loading}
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
                                />
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </div>
            <div className={'settings-card-footer'}>
                {/*<Row>*/}
                {/*    <Col span={24}>*/}
                {/*        <SettingsFooterDescription>*/}
                {/*            Uniform to all new loan application{' '}*/}
                {/*            <Switch*/}
                {/*                checked={value.loanPenaltyUniformity}*/}
                {/*                onChange={handleSwitchLoanPenaltyUniformity}*/}
                {/*                checkedChildren={'Yes'}*/}
                {/*                unCheckedChildren={'No'}*/}
                {/*                disabled={user.type !== 'superadmin'}*/}
                {/*            />*/}
                {/*        </SettingsFooterDescription>*/}
                {/*    </Col>*/}
                {/*</Row>*/}
                {/*<Divider />*/}
                <FooterDescription>
                    As you click the switch, it will automatically save.
                </FooterDescription>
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

export default LoanPenalty
