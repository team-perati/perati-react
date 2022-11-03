import React, { useEffect, useState } from 'react'
import { useAppSelector } from '../../../../store'
// import { getMembers } from '../../../../redux/members/members.slice'
import { ModalForm, ProFormSelect } from '@ant-design/pro-components'
import { Member } from '../../../../../domain/entities/Member'
import { shallowEqual } from 'react-redux'
import { Divider, Form, Steps } from 'antd'
import { SolutionOutlined, UserOutlined } from '@ant-design/icons'

interface SelectMemberProp {
    onCancel: () => void
    handleSuccess: (prop: any) => void
}

function SelectMember({ onCancel, handleSuccess }: SelectMemberProp) {
    const { members, styles } = useAppSelector(
        (state) => ({
            members: state.members.members,
            styles: state.styles,
        }),
        shallowEqual
    )

    const [form] = Form.useForm()

    const [filteredMembers, setFilteredMembers] = useState<
        {
            label: string
            value: string
        }[]
    >([])

    const onSubmit = async (data: any) => {
        handleSuccess(data.selectedMember)
        onCancel()
    }

    useEffect(() => {
        const newMembers: {
            label: string
            value: string
        }[] = []
        members.forEach((member: Member) => {
            if (member.id === 'default') return
            newMembers.push({
                label: member.name,
                value: member.id,
            })
        })

        setFilteredMembers(newMembers)
    }, [members])

    useEffect(() => {
        // dispatch(getMembers())
    }, [])

    return (
        <ModalForm
            visible
            form={form}
            autoFocusFirstInput
            modalProps={{
                onCancel: () => onCancel(),
                okText: 'Next',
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
            <div
                style={{
                    padding: '24px 24px 0 24px',
                }}
            >
                <Steps
                    current={0}
                    type={'navigation'}
                    style={{
                        padding: 0,
                    }}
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
                <Divider />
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
            </div>
        </ModalForm>
    )
}

export default SelectMember
