import { useEffect, useState } from 'react'
import { Form, message } from 'antd'
import {
    ModalForm,
    ProForm,
    ProFormDateTimePicker,
    ProFormDigit,
    ProFormSelect,
} from '@ant-design/pro-components'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import {
    addShare,
    initialShareState,
    updateSharesState,
} from '../../../redux/shares/shares.slice'
import { Share } from '../../../../domain/entities/Share'
import moment from 'moment'
import { getTeamMembers } from '../../../redux/team/team.action'

function AddShare() {
    const dispatch = useAppDispatch()

    const [filteredMembers, setFilteredMembers] = useState<
        {
            label: string
            value: string
        }[]
    >([])
    const [form] = Form.useForm()

    const [loading, setLoading] = useState(false)
    const { showAddShare, activeTeam, user, styles, members, currentYear } =
        useAppSelector(
            (state) => ({
                showAddShare: state.shares.addData.show,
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

    const handleSubmit = async (data: Share) => {
        setLoading(true)
        const member = members.find((member) => member.id === data.memberId)
        const payload: Omit<Share, 'id'> = {
            memberId: data.memberId,
            amount: data.amount,
            creation: moment(data.creation).unix(),
            modified: moment().unix(),
            modifiedBy: user.email,
            partnerCode: activeTeam,
            isRemoved: false,
            memberUid: member?.memberId as string,
            displayName: member?.displayName,
        }
        await dispatch(addShare(payload))
        message.success(`Share of successfully added`)
        setLoading(false)
        handleCancel()
        // dispatch(getMembers())
    }

    const handleCancel = () => {
        dispatch(
            updateSharesState({
                name: 'addData',
                value: {
                    ...initialShareState.addData,
                    show: false,
                },
            })
        )
        form.resetFields()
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

        setFilteredMembers(newMembers)
    }, [members])
    useEffect(() => {
        if (!activeTeam) return
        dispatch(
            getTeamMembers({
                activeTeam,
                currentYear,
                pageName: 'share',
            })
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam, currentYear, showAddShare])
    // useEffect(() => {
    //     if (showAddShare) {
    //         const shares = getMemberShare(addData.id)
    //         let totalShare = 0
    //         shares.forEach((share: Share) => (totalShare += share.amount))
    //         setMemberTotalShareAmount(totalShare)
    //         // const isPastDue = calculateDueDate(frequency, dueDate)
    //     }
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [showAddShare])

    return (
        <ModalForm<Share>
            title={'Add share'}
            form={form}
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
            open={showAddShare}
            autoFocusFirstInput
            modalProps={{
                onCancel: handleCancel,
                okText: 'Submit',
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
            <ProFormSelect
                name={'memberId'}
                options={filteredMembers}
                label={'Name of member'}
                showSearch
                placeholder={"Please enter member's name"}
                rules={[
                    {
                        required: true,
                        type: 'string',
                        message: (
                            <div>
                                Name can't be blank.
                                <div>
                                    Select a member in the list, or invite a
                                    member in your team.
                                </div>
                                <br />
                            </div>
                        ),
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
            <ProForm.Group>
                <ProFormDigit
                    rules={[
                        {
                            required: true,
                            type: 'number',
                            message: 'This field is required',
                        },
                    ]}
                    width="sm"
                    name="amount"
                    label="Amount"
                    placeholder="360.50"
                    fieldProps={{
                        onKeyUp: (event) => {
                            if (event.key === 'Enter') {
                                form.submit()
                            }
                        },
                    }}
                />
                <ProFormDateTimePicker
                    name={'creation'}
                    label={'Date added'}
                    width={'sm'}
                    // @ts-ignore
                    format={'MMMM D, YYYY'}
                    rules={[
                        {
                            required: true,
                            type: 'date',
                            message: 'This field is required',
                        },
                    ]}
                />
            </ProForm.Group>
        </ModalForm>
    )
}

export default AddShare
