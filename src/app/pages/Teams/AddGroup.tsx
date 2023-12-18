import { useEffect, useState } from 'react'
import { Col, Form, Row, Typography, message } from 'antd'
import {
    ModalForm,
    ProFormCheckbox,
    ProFormSelect,
    ProFormText,
    ProFormTimePicker,
} from '@ant-design/pro-components'
import { shallowEqual } from 'react-redux'
import moment from 'moment'
import { collection, addDoc, updateDoc, doc } from 'firebase/firestore'
import { useAppSelector } from '../../store'
import { db } from '../../boot'
// import { getTeamMembers } from '../../redux/team/team.action'
import { TeamGroup } from '../../../domain/entities/Group'

interface AddGroupProps {
    onCancel: () => void
    toEdit?: TeamGroup | null
}
function AddGroup({ onCancel, toEdit }: AddGroupProps) {
    const [filteredMembers, setFilteredMembers] = useState<
        {
            label: string
            value: string
        }[]
    >([])
    const [filteredLeaders, setFilteredLeaders] = useState<
        {
            label: string
            value: string
        }[]
    >([])
    const [form] = Form.useForm()

    const [loading, setLoading] = useState(false)
    const { activeTeam, styles, members } = useAppSelector(
        (state) => ({
            members: state.team.currentTeamMembers,
            activeTeam: state.auth.user.activeTeam,
            user: state.auth.user,
            styles: state.styles,
            currentYear: state.systemConfig.currentYear,
            // dueDate: 'sat',
            // frequency: 'weekly'
        }),
        shallowEqual
    )

    // eslint-disable-next-line no-console
    console.log(members, filteredMembers)
    const handleSubmit = async (data: TeamGroup) => {
        if (toEdit) {
            handleSubmitUpdate(data)
            return
        }
        setLoading(true)
        // const member = members.find((member) => member.id === data.memberId)
        // if (!member) return
        const payload: Omit<TeamGroup, 'id'> = {
            ...data,
            isRemoved: false,
            partnerCode: activeTeam,
        }
        // eslint-disable-next-line no-console
        console.log(payload)

        const paymentRef = collection(db, 'teamGroups')
        const resp = await addDoc(paymentRef, payload)
        if (resp) {
            message.success(`Success`)
        }
        // await dispatch(addShare(payload))
        setLoading(false)
        handleCancel()
        // dispatch(getMembers())
    }

    const handleSubmitUpdate = async (data: TeamGroup) => {
        if (!toEdit) return
        setLoading(true)
        // const member = members.find((member) => member.id === data.memberId)
        // if (!member) return
        const payload: Omit<TeamGroup, 'id'> = {
            ...data,
        }
        // eslint-disable-next-line no-console
        console.log(payload)
        const paymentRef = doc(db, 'teamGroups', toEdit.id as string)
        await updateDoc(paymentRef, payload)
        message.success(`Successfully updated`)
        // await dispatch(addShare(payload))
        setLoading(false)
        handleCancel()
        // dispatch(getMembers())
    }

    const handleCancel = () => {
        form.resetFields()
        onCancel()
    }

    useEffect(() => {
        const newMembers: {
            label: string
            value: string
        }[] = []
        members.forEach((member) => {
            newMembers.push({
                label: member.displayName as string,
                value: member.id,
            })
        })
        const filteredLeaders: {
            label: string
            value: string
        }[] = []

        members.forEach((member) => {
            if (member.role === 'team_leader') {
                filteredLeaders.push({
                    label: member.displayName as string,
                    value: member.id,
                })
            }
        })
        setFilteredMembers(newMembers)
        setFilteredLeaders(filteredLeaders)
    }, [members])
    useEffect(() => {
        if (toEdit) {
            // const isPastDue = calculateDueDate(frequency, dueDate)
            form.setFieldsValue({
                ...toEdit,
                scheduleIn: moment(toEdit.scheduleIn, 'h:mmA'),
                scheduleOut: moment(toEdit.scheduleOut, 'h:mmA'),
            })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [toEdit])

    return (
        <ModalForm<TeamGroup>
            title={toEdit ? `Update: ${toEdit.name}` : 'New Group'}
            form={form}
            onFinishFailed={(err) => {
                if (err.errorFields.length) {
                    const firstError = err.errorFields[0]
                    message.destroy()
                    message.error(firstError.errors)
                    form.scrollToField(firstError.name, {
                        behavior: 'smooth',
                        block: 'center',
                    })
                }
            }}
            // title={
            //     <>
            //         <Typography.Title level={3}>
            //             {addData.name}
            //         </Typography.Title>
            //         Total Contribution:{' '}
            //         <Typography.Text style={{ fontWeight: 700, fontSize: 18 }}>
            //             {currency}
            //             {memberTotalShareAmount}
            //         </Typography.Text>
            //         <div>
            //             <Typography.Text
            //                 style={{ fontWeight: 700, fontSize: 18 }}
            //             >
            //                 {addData.frequency}
            //             </Typography.Text>
            //         </div>
            //     </>
            // }
            open
            autoFocusFirstInput
            modalProps={{
                onCancel: onCancel,
                okText: toEdit ? 'Update' : 'Submit',
                centered: true,
                closable: false,
            }}
            submitTimeout={2000}
            onFinish={handleSubmit}
            width={540}
            initialValues={{
                creation: moment(),
            }}
            submitter={{
                submitButtonProps: {
                    style: {
                        backgroundColor: styles.primary,
                        color: 'white',
                    },
                    loading,
                },
            }}
            // @ts-ignore
        >
            <ProFormText
                label="Name"
                name="name"
                rules={[
                    {
                        required: true,
                    },
                ]}
            />
            <ProFormSelect
                name={'supervisorId'}
                options={filteredLeaders}
                label={'Team Leader'}
                showSearch
                placeholder={"Please enter member's name"}
                rules={[
                    {
                        required: true,
                    },
                ]}
            />
            <ProFormSelect
                name={'members'}
                options={filteredMembers}
                label={'Team Members'}
                showSearch
                mode={'multiple'}
                placeholder={"Please enter member's name"}
                rules={[
                    {
                        required: true,
                    },
                ]}
            />

            <Row gutter={[12, 12]}>
                <Col span={12}>
                    <ProFormTimePicker
                        name={'scheduleIn'}
                        label={'Schedule In'}
                        fieldProps={{
                            format: 'h:mmA',
                            minuteStep: 15,
                            use12Hours: true,
                            style: {
                                width: '100%',
                            },
                        }}
                        rules={[
                            {
                                required: true,
                                message: 'This field is required',
                            },
                        ]}
                    />
                </Col>
                <Col span={12}>
                    <ProFormTimePicker
                        name={'scheduleOut'}
                        label={'Schedule Out'}
                        fieldProps={{
                            format: 'h:mmA',
                            use12Hours: true,
                            style: {
                                width: '100%',
                            },
                            minuteStep: 15,
                        }}
                        rules={[
                            {
                                required: true,
                                message: 'This field is required',
                            },
                        ]}
                    />
                </Col>
            </Row>

            <ProFormCheckbox name="lateEnabled">
                <Typography.Text style={{ fontWeight: 'bolder' }}>
                    Enable Late
                </Typography.Text>
            </ProFormCheckbox>
            {/* <ProFormSelect
                rules={[
                    {
                        required: true,
                        message: 'This field is required',
                    },
                ]}
                options={[
                    {
                        value: 'common',
                        label: 'Common Share',
                    },
                    {
                        value: 'preferred',
                        label: 'Preferred Share',
                    },
                ]}
                name="type"
                label={'Type'}
            /> */}
        </ModalForm>
    )
}

export default AddGroup
