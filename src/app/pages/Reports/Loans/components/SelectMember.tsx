import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../../../store'
// import { getMembers } from '../../../../redux/members/members.slice'
import { ModalForm } from '@ant-design/pro-components'
import { shallowEqual } from 'react-redux'
import { Form, message } from 'antd'
import { getTeamMembers } from '../../../../redux/team/team.action'
import { TeamMember } from '../../../../../domain/entities/Team'
import { useLocation } from 'react-router-dom'
import SelectList from '../../../../components/SelectList'

interface SelectMemberProp {
    onCancel: () => void
    handleSuccess: (prop: TeamMember) => void
}

function SelectMember({ onCancel, handleSuccess }: SelectMemberProp) {
    const { members, styles, currentYear, activeTeam } = useAppSelector(
        (state) => ({
            members: state.team.currentTeamMembers,
            currentYear: state.systemConfig.currentYear,
            styles: state.styles,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()
    const [form] = Form.useForm()

    const [filteredMembers, setFilteredMembers] = useState<
        {
            label: string
            value: string
        }[]
    >([])

    const onSubmit = async (data: any) => {
        const member = members.find((member) => member.id === data.member)
        if (!member) {
            message.error('No member found')
            return
        }
        handleSuccess(member)
        onCancel()
    }

    useEffect(() => {
        const newMembers: {
            label: string
            value: string
            member: any
        }[] = []
        members.forEach((member) => {
            if (member.id === 'default') return
            newMembers.push({
                label: member.displayName as string,
                value: member.id,
                member: `${member.displayName}`,
            })
        })

        setFilteredMembers(newMembers)
    }, [members])

    const location = useLocation()
    useEffect(() => {
        if (!activeTeam) return
        dispatch(
            getTeamMembers({
                activeTeam,
                currentYear,
                pageName: 'Member Selection',
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam, currentYear, location.pathname])

    return (
        <ModalForm
            open
            form={form}
            autoFocusFirstInput
            modalProps={{
                onCancel: () => onCancel(),
                okText: 'Next',
                centered: true,
            }}
            submitter={{
                submitButtonProps: {
                    style: {
                        backgroundColor: styles.primary,
                        color: 'white',
                    },
                },
            }}
            onFinish={onSubmit}
            width={540}
        >
            <SelectList
                placeholder={"Please enter member's name"}
                dataSource={filteredMembers}
                form={form}
                name="member"
            />
            {/* <div
                style={{
                    padding: xs ? undefined : '24px 24px 0 24px',
                }}
            >
                <Steps
                    current={0}
                    style={{
                        padding: 0,
                    }}
                    type={xs ? 'default' : 'navigation'}
                    progressDot={xs}
                    size={xs ? 'small' : 'default'}
                >
                    <Steps.Step
                        icon={<UserOutlined />}
                        status={'process'}
                        title={'Select a member'}
                    />
                    <Steps.Step
                        icon={<SolutionOutlined />}
                        status={'wait'}
                        title={'Fill in details'}
                    />
                </Steps>
                {!xs && <Divider />}
                <ProFormSelect
                    name={'selectedMember'}
                    options={filteredMembers}
                    showSearch
                    placeholder={"Please enter member's name"}
                    rules={[
                        {
                            required: true,
                            type: 'string',
                            message:
                                'Member not found. Select a member in the list.',
                        },
                    ]}
                    fieldProps={{
                        onKeyUp: (event) => {
                            if (event.key === 'Enter') {
                                form.submit()
                            }
                        },
                    }}
                />
            </div> */}
        </ModalForm>
    )
}

export default SelectMember
