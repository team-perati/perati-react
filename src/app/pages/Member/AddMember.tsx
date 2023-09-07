/* eslint-disable no-unused-vars */
import {
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
    ProFormTextArea,
} from '@ant-design/pro-components'
import { useState } from 'react'
import { Button, Card, Col, Row, Typography, message } from 'antd'
import { useAppDispatch, useAppSelector } from '../../store'
import { capitalize, randomId } from '../utils'
import { Member } from '../../../domain/entities/Member'
import { memberStateInitialValues } from './UpdateMember'
import moment from 'moment'
import { shallowEqual } from 'react-redux'
import { addTeamMember } from '../../redux/team/team.action'
import { CoopMember, TeamMember } from '../../../domain/entities/Team'
import { updateTeamState } from '../../redux/team/team.slice'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { civilStatuses } from '../../../data/repositories/constants'

export const teamRoleOptions = [
    {
        label: 'Owner',
        value: 'owner',
    },
    {
        label: 'Editor',
        value: 'editor',
    },
    {
        label: 'Member',
        value: 'viewer',
    },
]

export const getRoleValue = (role: string) => {
    let value = role

    const found = teamRoleOptions.find((opt) => opt.value === role)
    if (found) {
        value = found.label
    }
    return value
}

function AddMember() {
    const { styles, email, activeTeam, team, currentTeamMembers } =
        useAppSelector(
            (state) => ({
                styles: state.styles,
                email: state.auth.user.email,
                activeTeam: state.auth.user.activeTeam,
                team: state.team.selectedTeamData,
                currentTeamMembers: state.team.currentTeamMembers,
            }),
            shallowEqual
        )
    const [isEdit] = useState(false)
    const dispatch = useAppDispatch()
    const [emailRequired, setEmailRequired] = useState(true)
    const [loading, setLoading] = useState(false)
    const [form] = ProForm.useForm()
    function formatNumberWithLeadingZeros(number: number) {
        return String(number ? number : 1).padStart(5, '0')
    }
    const handleFinish = async (values: any) => {
        setLoading(true)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const payload: Member = {
            ...memberStateInitialValues,
            ...values,
            creation: moment().unix(),
            name: capitalize(`${values.firstName} ${values.lastName}`),
            displayName: capitalize(`${values.firstName} ${values.lastName}`),
            modified: moment().unix(),
            modifiedBy: email,
            accountNumber: `${moment().year()}C${formatNumberWithLeadingZeros(
                team.totalMembers
            )}`,
            status: 'accepted',
            dateAccepted: moment().unix(),
            isRemoved: false,
            memberId: undefined,
            partnerCode: activeTeam,
            role: 'regular_member',
            memberShares: values.initialShare,
            currentSavingsBalance: values.initialSavings,
            dateOfBirth: moment(values.birthdate, 'MMM DD, YYYY').unix(),
        }
        // eslint-disable-next-line no-console
        // console.log(payload, String(1).padStart(5, '0'))

        const res = await addTeamMember(payload, activeTeam)
        message.success('successfully added member')
        setLoading(false)
        form.resetFields()
        if (typeof res === 'string') {
            payload.id = res
        }
        dispatch(
            updateTeamState({
                currentTeamMembers: [...currentTeamMembers, payload],
            })
        )
        navigate(-1)
        // onFinish && onFinish()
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

    const navigate = useNavigate()
    return (
        <div
            style={{
                paddingTop: 24,
                maxWidth: 936,
            }}
        >
            <br />
            <Row justify={'center'}>
                <Col xs={24} lg={18}>
                    <Card
                        style={{
                            boxShadow: '0 20px 40px rgb(57 76 96 / 15%)',
                        }}
                        bodyStyle={{}}
                        title={
                            <Row>
                                <Col span={8}>
                                    <Button
                                        type="link"
                                        onClick={() => navigate(-1)}
                                    >
                                        <ArrowLeftOutlined
                                            style={{ fontSize: 18 }}
                                        />
                                    </Button>
                                </Col>
                                <Col span={8} style={{ textAlign: 'center' }}>
                                    {isEdit ? 'Update' : 'New'} Member
                                </Col>
                                <Col span={8}></Col>
                            </Row>
                        }
                    >
                        <ProForm<Member>
                            form={form}
                            onFinish={handleFinish}
                            onValuesChange={onValuesChange}
                            autoFocusFirstInput
                            submitter={false}
                            style={{}}
                        >
                            <ProForm.Item
                                label={
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        Basic Information
                                    </Typography.Text>
                                }
                            >
                                <Row gutter={[12, 12]}>
                                    <Col xs={24} lg={8}>
                                        <ProFormText
                                            rules={[
                                                {
                                                    required: true,
                                                    message:
                                                        'This field is required.',
                                                },
                                            ]}
                                            label="First Name"
                                            name="firstName"
                                            width={'md'}
                                        />
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ProFormText
                                            rules={[
                                                {
                                                    required: true,
                                                    message:
                                                        'This field is required.',
                                                },
                                            ]}
                                            label="Last Name"
                                            name="lastName"
                                            width={'md'}
                                        />
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ProFormText
                                            label="Middle Name"
                                            name="middleName"
                                            width={'md'}
                                        />
                                    </Col>
                                </Row>
                                <Row gutter={[12, 12]}>
                                    <Col xs={24} sm={24} lg={8}>
                                        <ProFormSelect
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            options={[
                                                {
                                                    label: 'Male',
                                                    value: 'male',
                                                },
                                                {
                                                    label: 'Female',
                                                    value: 'female',
                                                },
                                            ]}
                                            name="gender"
                                            label={'Gender'}
                                        />
                                    </Col>
                                    <Col xs={24} sm={24} lg={8}>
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
                                        />
                                    </Col>
                                    <Col xs={24} sm={24} lg={8}>
                                        <ProFormText
                                            label={'Phone Number'}
                                            name="phoneNumber"
                                        />
                                    </Col>
                                </Row>
                                <Row gutter={[12, 12]}>
                                    <Col xs={24} lg={8}>
                                        <ProFormDatePicker
                                            rules={[
                                                {
                                                    required: true,
                                                    message:
                                                        'This field is required.',
                                                },
                                            ]}
                                            fieldProps={{
                                                style: {
                                                    width: '100%',
                                                },
                                                format: 'MMM DD, YYYY',
                                            }}
                                            name={'birthdate'}
                                            label="Birthday"
                                        />
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ProFormSelect
                                            rules={[
                                                {
                                                    required: true,
                                                },
                                            ]}
                                            options={civilStatuses}
                                            label={'Civil Status'}
                                            name="maritalStatus"
                                        />
                                    </Col>
                                </Row>

                                <ProFormTextArea
                                    rules={[
                                        {
                                            required: true,
                                        },
                                    ]}
                                    label={'Address'}
                                    name="address"
                                />
                            </ProForm.Item>

                            <ProForm.Item
                                label={
                                    <Typography.Text
                                        style={{ fontWeight: 'bold' }}
                                    >
                                        Membership Information
                                    </Typography.Text>
                                }
                            >
                                <Row gutter={[12, 12]}>
                                    <Col xs={24} lg={8}>
                                        <ProFormDigit
                                            label={'Membership Fee'}
                                            name="membershipFee"
                                        />
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ProFormDigit
                                            label={'Initial Savings Balance'}
                                            name="initialSavings"
                                        />
                                    </Col>
                                    <Col xs={24} lg={8}>
                                        <ProFormDigit
                                            label={'Initial Share Capital'}
                                            name="initialShare"
                                        />
                                    </Col>
                                </Row>
                            </ProForm.Item>
                            <Button
                                htmlType="submit"
                                size="large"
                                loading={loading}
                                // disabled={password.length > 1 && email.length > 1 ? false : true}
                                style={{
                                    fontWeight: 'bold',
                                    // width: '100%',
                                    color: 'white',
                                    backgroundColor: styles.primary,
                                }}
                            >
                                Submit
                            </Button>
                        </ProForm>
                    </Card>
                </Col>
            </Row>
            <br />
            <br />
            <br />
            <br />
        </div>
    )
}

export default AddMember
