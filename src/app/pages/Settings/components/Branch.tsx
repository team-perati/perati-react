import { Row, Col, InputNumber, Button, Input, message } from "antd";
import { useEffect, useState } from "react";
import { shallowEqual } from "react-redux";
import { updateTeam } from "../../../redux/team/team.action";
import { useAppDispatch, useAppSelector } from "../../../store";
import { SettingsTitle, SettingsDescription } from "./template";

const Branch = () => {
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)

    const {
        activeTeam,
        styles,
        currentTeamPermission,
        address,
        name,
        contactInfo,
        email,
        phone,
        retainedEarnings,
    } = useAppSelector(
        (state) => ({
            address: state.team.selectedTeamData.address || '',
            name: state.team.selectedTeamData.name || '',
            contactInfo: state.team.selectedTeamData.contactInfo || '',
            email: state.team.selectedTeamData.email || '',
            phone: state.team.selectedTeamData.phone || '',
            retainedEarnings: state.team.selectedTeamData.retainedEarnings || 0,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const [values, setValues] = useState({
        address,
        name,
        contactInfo,
        email,
        phone,
        retainedEarnings,
    })
    const handleValuesChange = (name: string, val: any) => {
        setValues({
            ...values,
            [name]: val
        })
    }

    const handleSave = async () => {

        setLoading(true)
        await dispatch(
            updateTeam(
                {
                    ...values,
                    id: activeTeam
                }
            )
        )
        message.success('Successfully updated branch settings.')
        setLoading(false)
    }

    useEffect(() => {
        setValues({
            address,
            name,
            contactInfo,
            email,
            phone,
            retainedEarnings,
        })
    }, [address,
        name,
        contactInfo,
        email,
        phone,
        retainedEarnings,])
    return (
        <>
            <div className={'settings-card'}>
                <div className={'settings-card-content'}>
                    <Row>
                        <Col span={24}>
                            <SettingsTitle>Name</SettingsTitle>
                            <SettingsDescription>
                                The name or identifier of the branch.
                            </SettingsDescription>
                            <Input
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                style={{
                                    width: "50%",
                                }}
                                value={values.name}
                                onChange={(e) => handleValuesChange('name', e.target.value)}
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
                            <SettingsTitle>Address</SettingsTitle>
                            <SettingsDescription>
                                The physical address of the branch.
                            </SettingsDescription>
                            <Input.TextArea
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                value={values.address}
                                onChange={(e) => handleValuesChange('address', e.target.value)}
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
                            <SettingsTitle>Contact Info</SettingsTitle>
                            <SettingsDescription>
                                Contact information for the branch (phone, email, etc.)
                            </SettingsDescription>
                            <Row><SettingsTitle level={5}>Phone</SettingsTitle></Row>
                            <Row>
                                <Input
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    style={{
                                        width: 200,
                                    }}
                                    value={values.phone}
                                    onChange={(e) => handleValuesChange('phone', e.target.value)}
                                />
                            </Row>
                            <Row><SettingsTitle level={5}>Email</SettingsTitle></Row>
                            <Row>
                                <Input
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    style={{
                                        width: 200,
                                    }}
                                    value={values.email}
                                    onChange={(e) => handleValuesChange('email', e.target.value)}
                                />
                            </Row>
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
                            <SettingsTitle>Retained Earnings</SettingsTitle>
                            <SettingsDescription>
                                The minimum required balance for savings accounts.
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
                                value={values.retainedEarnings}
                                addonAfter={'%'}
                                onChange={(e) => handleValuesChange('retainedEarnings', e)}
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
        </>
    );
}

export default Branch;