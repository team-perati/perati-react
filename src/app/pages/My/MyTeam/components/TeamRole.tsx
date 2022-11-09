import {
    InfoCircleOutlined,
    SettingOutlined,
    MinusCircleOutlined,
} from '@ant-design/icons'
import {
    Row,
    Col,
    Typography,
    Button,
    Dropdown,
    Select,
    Divider,
    Popconfirm,
    Tooltip,
    message,
} from 'antd'
import { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { TeamMember } from '../../../../../domain/entities/Team'
import { useAppSelector } from '../../../../store'

interface TeamRoleProps {
    team: TeamMember
    text: string
    onSuccess: (val: TeamMember) => Promise<void>
    removeMember: (val: string) => Promise<void>
}
const TeamRole = ({ team, onSuccess, removeMember }: TeamRoleProps) => {
    // const [team, setTeam] = useState(teamMember)
    const [role, setRole] = useState('')
    const { selectedTeamData, currentTeamPermission } = useAppSelector(
        (state) => ({
            selectedTeamData: state.team.selectedTeamData,
            currentTeamPermission: state.team.currentTeamPermission,
        }),
        shallowEqual
    )

    const [canEdit, setCanEdit] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [visible, setVisible] = useState(false)
    const handleChangeRole = (val: any) => {
        setRole(val)
    }

    const handleCloseRoleChange = () => {
        setVisible(false)
    }

    // const handleShowRoleChange = () => {
    //     setVisible(true)
    // }

    const handleSave = async () => {
        setIsSaving(true)
        const teamCpy: any = {
            ...team,
            role,
            status: 'accepted',
        }
        await onSuccess(teamCpy)
        setIsSaving(false)
        handleCloseRoleChange()
        message.success('Role updated successfully.', 5)
    }

    const handleRemoveMember = async () => {
        setIsSaving(true)
        await removeMember(team.id)
        setIsSaving(false)
        message.success('Successfully removed member.', 5)
    }

    useEffect(() => {
        setRole(team.role)
    }, [team.role])

    useEffect(() => {
        if (team.email === selectedTeamData.owner) return setCanEdit(false)
        setCanEdit(
            currentTeamPermission.role !== 'viewer' &&
                currentTeamPermission.status === 'accepted'
        )
    }, [
        currentTeamPermission.role,
        currentTeamPermission.status,
        team.email,
        selectedTeamData.owner,
    ])

    return (
        <Row align="middle" gutter={[4, 0]} wrap={false}>
            <Col>
                <Row align="middle" wrap={false} gutter={[6, 6]}>
                    {team.status === 'pending' && (
                        <Col className="hide-on-mobile">
                            <InfoCircleOutlined
                                style={{
                                    color: '#ffe58f',
                                    backgroundColor: '#fffbe6',
                                    fontSize: 24,
                                    borderRadius: 10,
                                }}
                            />
                        </Col>
                    )}
                    <Col>
                        <Typography.Text
                            type={
                                team.status === 'pending'
                                    ? 'warning'
                                    : team.status === 'accepted'
                                    ? undefined
                                    : 'danger'
                            }
                            className="primary-text"
                            style={{
                                textTransform: 'capitalize',
                            }}
                        >
                            {team.status === 'accepted'
                                ? team.role
                                : team.status}
                        </Typography.Text>
                    </Col>
                    <Col>
                        <Button type="link" style={{ padding: 0, margin: 0 }}>
                            <Row align="middle">
                                <Dropdown
                                    open={visible}
                                    placement="bottom"
                                    trigger={['click']}
                                    onOpenChange={(val) => setVisible(val)}
                                    overlay={
                                        <div
                                            style={{
                                                backgroundColor: 'white',
                                                border: '1px solid #eaeaea',
                                                borderRadius: 5,
                                            }}
                                        >
                                            <div
                                                style={{
                                                    padding: '16px 16px 10px',
                                                }}
                                            >
                                                <Typography.Paragraph
                                                    // type="secondary"
                                                    style={{
                                                        color: 'gray',
                                                    }}
                                                >
                                                    {team.status === 'pending'
                                                        ? 'Accept as'
                                                        : 'Edit role'}
                                                </Typography.Paragraph>
                                                <Select
                                                    onSelect={handleChangeRole}
                                                    value={role}
                                                    style={{
                                                        width: 250,
                                                    }}
                                                    options={[
                                                        {
                                                            label: 'Owner',
                                                            value: 'owner',
                                                        },
                                                        {
                                                            label: 'Editor',
                                                            value: 'editor',
                                                        },
                                                        {
                                                            label: 'Viewer',
                                                            value: 'viewer',
                                                        },
                                                    ]}
                                                />
                                            </div>
                                            <Divider
                                                style={{
                                                    margin: '10px 0 15px',
                                                }}
                                            />
                                            <div
                                                style={{
                                                    padding: '0 12px 12px',
                                                }}
                                            >
                                                <Row
                                                    justify="end"
                                                    gutter={[12, 12]}
                                                >
                                                    <Col>
                                                        <Button
                                                            onClick={
                                                                handleCloseRoleChange
                                                            }
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </Col>
                                                    <Col>
                                                        {canEdit ? (
                                                            <Button
                                                                loading={
                                                                    isSaving
                                                                }
                                                                onClick={
                                                                    handleSave
                                                                }
                                                                style={{
                                                                    backgroundColor:
                                                                        'rgb(19, 121, 170, .9)',
                                                                    border: 'none',
                                                                    color: 'white',
                                                                }}
                                                            >
                                                                Save
                                                            </Button>
                                                        ) : (
                                                            <Button disabled>
                                                                Save
                                                            </Button>
                                                        )}
                                                    </Col>
                                                </Row>
                                            </div>
                                        </div>
                                    }
                                >
                                    <SettingOutlined style={{ fontSize: 16 }} />
                                </Dropdown>
                            </Row>
                        </Button>
                    </Col>
                    {/* <Typography.Text
                                style={{
                                    textTransform: 'capitalize',
                                    fontSize: 18,
                                }}
                            >
                                {text.toLowerCase()}(
                            </Typography.Text>
                            <Typography.Text
                                type={
                                    data.status === 'pending'
                                        ? 'warning'
                                        : data.status === 'accepted'
                                        ? 'success'
                                        : 'danger'
                                }
                            >
                                {data.status}
                            </Typography.Text>
                            <Typography.Text
                                style={{
                                    textTransform: 'capitalize',
                                    fontSize: 18,
                                }}
                            >
                                )
                            </Typography.Text> */}
                </Row>
            </Col>

            <Col flex={1}>
                <Row justify="end">
                    <Col>
                        {/* <Dropdown
                            placement="bottom"
                            trigger={['click']}
                            overlay={
                                <div
                                    style={{
                                        backgroundColor: 'white',
                                        border: '1px solid #eaeaea',
                                        borderRadius: 5,
                                    }}
                                >
                                    <div
                                        style={{
                                            padding: '16px 16px 10px',
                                        }}
                                    ></div>
                                </div>
                            }
                        > */}
                        {canEdit && (
                            <Popconfirm
                                title={'Are you sure to remove this member?'}
                                okButtonProps={{
                                    style: {
                                        backgroundColor:
                                            'rgb(19, 121, 170, .9)',
                                        border: 'none',
                                        color: 'white',
                                    },
                                    loading: isSaving,
                                }}
                                okText="Remove"
                                onConfirm={handleRemoveMember}
                            >
                                <Button type="link" style={{ padding: 0 }}>
                                    <Tooltip title="Remove member">
                                        <MinusCircleOutlined
                                            style={{
                                                fontSize: 16,
                                                color: 'red',
                                            }}
                                        />
                                    </Tooltip>
                                </Button>
                            </Popconfirm>
                        )}
                        {/* </Dropdown> */}
                    </Col>
                </Row>
            </Col>
        </Row>
    )
}

export default TeamRole
