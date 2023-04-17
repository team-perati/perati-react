import { ProForm, ProFormSelect, ProFormText } from '@ant-design/pro-components'
import { useState } from 'react'
import { Button, Card, message } from 'antd'
import { useAppDispatch, useAppSelector } from '../../store'
import { capitalize, randomId } from '../utils'
import { Member } from '../../../domain/entities/Member'
import { memberStateInitialValues } from './UpdateMember'
import moment from 'moment'
import { shallowEqual } from 'react-redux'
import { addTeamMember } from '../../redux/team/team.action'
import { TeamMember } from '../../../domain/entities/Team'
import { updateTeamState } from '../../redux/team/team.slice'

function AddMember({
    isModal,
    onFinish,
}: {
    isModal?: boolean
    onFinish?: () => void
}) {
    const { styles, email, activeTeam, currentTeamMembers } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
            currentTeamMembers: state.team.currentTeamMembers,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()
    const [emailRequired, setEmailRequired] = useState(true)
    const [loading, setLoading] = useState(false)
    const [form] = ProForm.useForm()
    const handleFinish = async (values: any) => {
        setLoading(true)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { sendEmail, ...rest } = values
        const payload: TeamMember = {
            ...memberStateInitialValues,
            ...rest,
            creation: moment().unix(),
            name: capitalize(`${rest.firstName} ${rest.lastName}`),
            displayName: capitalize(`${rest.firstName} ${rest.lastName}`),
            modified: moment().unix(),
            modifiedBy: email,
            accountNumber: `${moment().year()}${randomId(7)}`,
            role: 'viewer',
            status: 'accepted',
            dateAccepted: moment().unix(),
            isRemoved: false,
            memberId: undefined,
        }
        const res = await addTeamMember(payload, activeTeam)
        message.success('successfully added member')
        setLoading(false)
        form.resetFields()
        if (typeof res === 'string') {
            payload.memberId = res
            payload.id = res
        }
        dispatch(
            updateTeamState({
                currentTeamMembers: [...currentTeamMembers, payload],
            })
        )
        onFinish && onFinish()
    }

    const onValuesChange = (val: any) => {
        const keys = Object.keys(val)
        const key = keys[0]

        if (key && key === 'sendEmail') {
            const value = val[key]
            if (value.length) {
                setEmailRequired(true)
            } else {
                setEmailRequired(false)
            }
        }
    }
    return (
        <div className={isModal ? '' : 'page-layout'}>
            <Card
                style={{
                    boxShadow: '0 20px 40px rgb(57 76 96 / 15%)',
                    backgroundColor: isModal ? 'transparent' : undefined,
                }}
                bodyStyle={{
                    backgroundColor: isModal ? 'transparent' : undefined,
                }}
            >
                <ProForm<Member>
                    form={form}
                    onFinish={handleFinish}
                    initialValues={{
                        ...memberStateInitialValues,
                        startDate: moment(),
                    }}
                    onValuesChange={onValuesChange}
                    autoFocusFirstInput
                    submitter={false}
                    style={{
                        backgroundColor: isModal ? 'transparent' : undefined,
                    }}
                >
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="First Name"
                        name="firstName"
                        width={'md'}
                    />
                    <ProFormText
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        label="Last Name"
                        name="lastName"
                        width={'md'}
                    />

                    <ProFormText
                        rules={[
                            {
                                required: emailRequired,
                                message: 'Invalid email',
                                type: 'email',
                            },
                        ]}
                        label={'Email'}
                        name="email"
                        width={'md'}
                    />
                    <ProFormSelect
                        style={{
                            width: 250,
                        }}
                        rules={[
                            {
                                required: true,
                                message: 'Missing role',
                            },
                        ]}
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
                        name="role"
                        label={'Role'}
                    />
                    {/* <ProFormText
                        label={'Phone Number'}
                        name="phoneNumber"
                        width={'md'}
                    /> */}
                    {/* <ProFormDatePicker
                        rules={[
                            {
                                required: true,
                                message: 'This field is required.',
                            },
                        ]}
                        name={'startDate'}
                        label="Start Date"
                        width={'sm'}
                    /> */}
                    {/* <ProFormCheckbox.Group
                        name="sendEmail"
                        layout="horizontal"
                        options={['Send email invitation']}
                    /> */}
                    <Button
                        htmlType="submit"
                        size="large"
                        loading={loading}
                        // disabled={password.length > 1 && email.length > 1 ? false : true}
                        style={{
                            fontWeight: 'bold',
                            width: '100%',
                            color: 'white',
                            backgroundColor: styles.primary,
                        }}
                    >
                        Submit
                    </Button>
                </ProForm>
            </Card>
        </div>
    )
}

export default AddMember
