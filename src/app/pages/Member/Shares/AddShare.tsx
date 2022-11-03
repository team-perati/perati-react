import React, { useEffect, useState } from 'react'
import { Form, message, Typography } from 'antd'
import {
    ModalForm,
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
} from '@ant-design/pro-components'
import { useAppDispatch, useAppSelector } from '../../../store'
import { shallowEqual } from 'react-redux'
import {
    addShare,
    getMemberShare,
    updateSharesState,
} from '../../../redux/shares/shares.slice'
import { memberStateInitialValues } from '../UpdateMember'
import { Share } from '../../../../domain/entities/Share'
import { getMembers } from '../../../redux/members/members.slice'
import moment from 'moment'
import { randomId } from '../../utils'

function AddShare() {
    const dispatch = useAppDispatch()
    const [memberTotalShareAmount, setMemberTotalShareAmount] = useState(0)
    const [form] = Form.useForm()

    const { addData, user, currency, styles } = useAppSelector(
        (state) => ({
            addData: state.shares.addData,
            user: state.auth.user,
            currency: state.systemConfig.currency,
            styles: state.styles,
            // dueDate: 'sat',
            // frequency: 'weekly'
        }),
        shallowEqual
    )

    const handleSubmit = async (data: Share) => {
        const payload: Share = {
            memberId: addData.id,
            amount: data.amount,
            creation: moment(data.creation).unix(),
            modified: moment().unix(),
            modifiedBy: user.email,
            id: randomId(10),
        }
        dispatch(addShare(payload))
        message.success(`Share of '${payload.amount}' successfully purchased`)
        handleCancel()
        dispatch(getMembers())
    }

    const handleCancel = () => {
        dispatch(
            updateSharesState({
                name: 'addData',
                value: {
                    ...memberStateInitialValues,
                    show: false,
                },
            })
        )
        form.resetFields()
    }

    useEffect(() => {
        if (addData.show) {
            const shares = getMemberShare(addData.id)
            let totalShare = 0
            shares.forEach((share: Share) => (totalShare += share.amount))
            setMemberTotalShareAmount(totalShare)
            // const isPastDue = calculateDueDate(frequency, dueDate)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [addData.show])

    return (
        <ModalForm<Share>
            form={form}
            title={
                <>
                    <Typography.Title level={3}>
                        {addData.name}
                    </Typography.Title>
                    Total Contribution:{' '}
                    <Typography.Text style={{ fontWeight: 700, fontSize: 18 }}>
                        {currency}
                        {memberTotalShareAmount}
                    </Typography.Text>
                    <div>
                        <Typography.Text
                            style={{ fontWeight: 700, fontSize: 18 }}
                        >
                            {addData.frequency}
                        </Typography.Text>
                    </div>
                </>
            }
            visible={addData.show}
            autoFocusFirstInput
            modalProps={{
                onCancel: handleCancel,
                okText: 'Submit',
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
                },
            }}
            // @ts-ignore
        >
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
                <ProFormDatePicker
                    name={'creation'}
                    label={'Date added'}
                    width={'sm'}
                    // @ts-ignore
                    format={'MMM D, YYYY'}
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
