import { PlusOutlined } from "@ant-design/icons";
import { Row, Col, InputNumber, Button, Input, message } from "antd";
import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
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
        vision,
        mission,
        coreValuesTeam,
        registrationNumber,
        registrationDate,
        socialGoalsTeam
    } = useAppSelector(
        (state) => ({
            address: state.team.selectedTeamData.address || '',
            coreValuesTeam: state.team.selectedTeamData.coreValues || ["", "", ""],
            socialGoalsTeam: state.team.selectedTeamData.socialGoals || ["", "", ""],
            name: state.team.selectedTeamData.name || '',
            contactInfo: state.team.selectedTeamData.contactInfo || '',
            registrationNumber: state.team.selectedTeamData.registrationNumber || '',
            registrationDate: state.team.selectedTeamData.registrationDate || '',
            vision: state.team.selectedTeamData.vision || '',
            mission: state.team.selectedTeamData.mission || '',
            email: state.team.selectedTeamData.email || '',
            phone: state.team.selectedTeamData.phone || '',
            retainedEarnings: state.team.selectedTeamData.retainedEarnings || 0,
            styles: state.styles,
            currentTeamPermission: state.team.currentTeamPermission,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const [values, setValues] = useState<{
        address: string;
        name: string;
        contactInfo: string;
        email: string;
        phone: string;
        retainedEarnings: number
        mission: string;
        vision: string;
        coreValues: string[];
        registrationNumber: string
        registrationDate: string
    }>({
        address,
        name,
        contactInfo,
        email,
        phone,
        retainedEarnings,
        mission: '',
        vision: '',
        registrationNumber: '',
        registrationDate: '',
        coreValues: ["", "", ""]
    })
    const handleValuesChange = (name: string, val: any) => {
        setValues({
            ...values,
            [name]: val
        })
    }
    const [coreValues, setCoreValues] = useState(['', '', ''])
    const [socialGoals, setSocialGoals] = useState(['', '', ''])
    const handleCoreValuesChange = (val: any, idx: number) => {
        const newVals = [...coreValues]
        newVals[idx] = val
        setCoreValues(newVals)
    }
    const handleSocialGoalsChange = (val: any, idx: number) => {
        const newVals = [...socialGoals]
        newVals[idx] = val
        setSocialGoals(newVals)
    }

    const addCoreValue = () => {
        setCoreValues([...coreValues, ""])
    }

    const handleSave = async () => {

        setLoading(true)
        await dispatch(
            updateTeam(
                {
                    ...values,
                    coreValues,
                    socialGoals,
                    id: activeTeam
                }
            )
        )
        message.success('Successfully updated branch settings.')
        setLoading(false)
    }
    useEffect(() => {
        setSocialGoals(socialGoalsTeam)
        setCoreValues(coreValuesTeam)
        const time = setTimeout(() => {
            setValues({
                address,
                name,
                contactInfo,
                email,
                phone,
                retainedEarnings,
                vision,
                mission,
                coreValues: [],
                registrationNumber,
                registrationDate
            })
        }, (3000))

        return () => clearTimeout(time)
    }, [address, name, contactInfo, email, phone, retainedEarnings, vision, mission, registrationNumber, registrationDate, socialGoalsTeam, coreValuesTeam])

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
                            <SettingsTitle>Registration Number</SettingsTitle>
                            <Input.TextArea
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                value={values.registrationNumber}
                                onChange={(e) => handleValuesChange('registrationNumber', e.target.value)}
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
                            <SettingsTitle>Registration Date</SettingsTitle>
                            <Input.TextArea
                                disabled={
                                    currentTeamPermission.role === 'viewer' ||
                                    currentTeamPermission.status !== 'accepted'
                                }
                                size={'large'}
                                value={values.registrationDate}
                                onChange={(e) => handleValuesChange('registrationDate', e.target.value)}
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

                <br />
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
                            <SettingsTitle>Website</SettingsTitle>
                            <SettingsDescription>
                                Social statement of the branch
                            </SettingsDescription>

                            <Row><SettingsTitle level={5}>Vision</SettingsTitle></Row>
                            <Row>

                                <Input.TextArea
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    value={values.vision}
                                    onChange={(e) => handleValuesChange('vision', e.target.value)}
                                />
                            </Row>
                            <br />
                            <Row><SettingsTitle level={5}>Mission</SettingsTitle></Row>
                            <Row>
                                <Input.TextArea
                                    disabled={
                                        currentTeamPermission.role === 'viewer' ||
                                        currentTeamPermission.status !== 'accepted'
                                    }
                                    size={'large'}
                                    value={values.mission}
                                    onChange={(e) => handleValuesChange('mission', e.target.value)}
                                />
                            </Row>
                            <br />
                            <Row><SettingsTitle level={5}>Core Values</SettingsTitle></Row>
                            {coreValues && coreValues.map((value, idx) => (
                                <Row align='middle' style={{ marginBottom: 10 }} wrap={false}>
                                    <Col span={22}>
                                        <Input
                                            disabled={
                                                currentTeamPermission.role === 'viewer' ||
                                                currentTeamPermission.status !== 'accepted'
                                            }
                                            size={'large'}
                                            style={{
                                                width: "100%",
                                            }}
                                            value={value}
                                            onChange={(e) => handleCoreValuesChange(e.target.value, idx)}
                                        />
                                    </Col>
                                    <Col span={2}>
                                        <Button size="small" type="text" onClick={() => {
                                            const newVals = [...coreValues]
                                            newVals.splice(idx, 1)
                                            setCoreValues(newVals)
                                        }} icon={<FaTrash style={{ color: "red" }} />} />
                                    </Col>
                                </Row>
                            ))}

                            <Button icon={<PlusOutlined />} onClick={addCoreValue}>

                                Add More
                            </Button>
                            <br />
                            <br />
                            <Row><SettingsTitle level={5}>Social Goals</SettingsTitle></Row>
                            {socialGoals && socialGoals.map((value, idx) => (
                                <Row align='middle' style={{ marginBottom: 10 }} wrap={false}>
                                    <Col span={22}>
                                        <Input
                                            disabled={
                                                currentTeamPermission.role === 'viewer' ||
                                                currentTeamPermission.status !== 'accepted'
                                            }
                                            size={'large'}
                                            style={{
                                                width: "100%",
                                            }}
                                            value={value}
                                            onChange={(e) => handleSocialGoalsChange(e.target.value, idx)}
                                        />
                                    </Col>
                                    <Col span={2}>
                                        <Button size="small" type="text" onClick={() => {
                                            const newVals = [...socialGoals]
                                            newVals.splice(idx, 1)
                                            setSocialGoals(newVals)
                                        }} icon={<FaTrash style={{ color: "red" }} />} />
                                    </Col>
                                </Row>
                            ))}

                            <Button icon={<PlusOutlined />} onClick={() => {
                                setSocialGoals([...socialGoals, ''])
                            }}>

                                Add More
                            </Button>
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