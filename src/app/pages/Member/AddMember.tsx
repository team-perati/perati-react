import {
    ProForm,
    ProFormCheckbox,
    ProFormText,
} from '@ant-design/pro-components'
import React, { useState } from 'react'
import { Button, Card, message } from 'antd'
import { useAppDispatch, useAppSelector } from '../../store'
import { addMember } from '../../redux/members/members.slice'
import { capitalize, randomId } from '../utils'
import { useNavigate } from 'react-router-dom'
import { Member } from '../../../domain/entities/Member'
import { memberStateInitialValues } from './UpdateMember'
import moment from 'moment'
import { shallowEqual } from 'react-redux'

function AddMember() {
    const dispatch = useAppDispatch()
    const { styles, email, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            email: state.auth.user.email,
            activeTeam: state.auth.user.activeTeam,
        }),
        shallowEqual
    )

    const [emailRequired, setEmailRequired] = useState(false)
    const [form] = ProForm.useForm()
    const navigate = useNavigate()
    const handleFinish = async (values: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { sendEmail, ...rest } = values
        const payload: Member = {
            ...memberStateInitialValues,
            ...rest,
            creation: moment().unix(),
            id: randomId(10),
            name: capitalize(`${rest.firstName} ${rest.lastName}`),
            modified: moment().unix(),
            modifiedBy: email,
            accountNumber: `${moment().year()}${randomId(7)}`,
        }
        dispatch(addMember(payload))
        message.success('successfully added member')
        navigate(`teams/${activeTeam}/members`, {
            replace: true,
        })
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
        <div
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
                height: '100%',
            }}
        >
            <Card
                style={{
                    maxWidth: 500,

                    boxShadow: '0 20px 40px rgb(57 76 96 / 15%)',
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

                    <ProFormText
                        label={'Phone Number'}
                        name="phoneNumber"
                        width={'md'}
                    />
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
                    <ProFormCheckbox.Group
                        name="sendEmail"
                        layout="horizontal"
                        options={['Send email invitation']}
                    />
                    <Button
                        htmlType="submit"
                        size="large"
                        // loading={isLoading}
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
