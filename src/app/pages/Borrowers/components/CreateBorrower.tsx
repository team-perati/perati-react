import {
    Col,
    DatePicker,
    Form,
    Input,
    InputNumber,
    Modal,
    Row,
    message,
} from 'antd'
import TextArea from 'antd/lib/input/TextArea'
import moment, { Moment } from 'moment'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { Borrow } from '../../../../domain/entities/Borrow'
import { borrow, updateBorrower } from '../../../redux/borrow/borrow.actions'
import { updateTeamState } from '../../../redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../../store'

interface BorrowerForm {
    title: string
    amount: number
    borrowingDate: number | Moment
    note: string
}
const CreateBorrower = () => {
    const [form] = Form.useForm<BorrowerForm>()
    const [loading, setLoading] = useState(false)
    const { styles, partnerCode, showBorrowersForm, borrower } = useAppSelector(
        (state) => ({
            styles: state.styles,
            partnerCode: state.team.selectedTeamData.partnerCode,
            showBorrowersForm: state.team.showBorrowersForm,
            borrower: state.team.borrower,
        }),
        shallowEqual
    )
    const dispatch = useAppDispatch()
    const onSubmit = async (values: BorrowerForm) => {
        setLoading(true)
        const payload: Borrow = {
            title: values.title,
            amount: values.amount,
            borrowingDate: moment.isMoment(values.borrowingDate)
                ? values.borrowingDate.unix()
                : moment(values.borrowingDate).unix(),
            note: values.note,
            remainingBalance: values.amount,
            partnerCode,
            payments: [],
            totalInterestPaid: 0,
            totalPrincipalPaid: 0,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: '',
            isRemoved: false,
        }

        if (borrower) {
            dispatch(
                updateBorrower({
                    id: borrower.id,
                    borrower: payload,
                })
            )
        } else {
            dispatch(borrow(payload))
        }
        form.resetFields()
        setLoading(false)
        onCancel()
    }

    const onCancel = () => {
        dispatch(
            updateTeamState({
                showBorrowersForm: false,
                borrower: undefined,
            })
        )
        form.resetFields()
    }

    useEffect(() => {
        if (!borrower) {
            form.resetFields()
            return
        }

        form.setFieldsValue({
            ...borrower,
            borrowingDate: moment.unix(borrower.borrowingDate),
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [borrower])
    return (
        <Modal
            okText={borrower ? 'Update' : 'Submit'}
            centered
            open={showBorrowersForm}
            onOk={() => form.submit()}
            destroyOnClose
            onCancel={onCancel}
            okButtonProps={{
                formTarget: 'borrower-form',
                htmlType: 'submit',
                style: {
                    backgroundColor: styles.primary,
                },
                loading,
            }}
            maskClosable={false}
        >
            <Form<BorrowerForm>
                id="borrower-form"
                form={form}
                onFinish={onSubmit}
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
                layout="vertical"
                initialValues={{
                    note: '',
                    borrowingDate: moment(),
                }}
            >
                <Form.Item
                    label={'Title'}
                    name="title"
                    rules={[
                        {
                            required: borrower ? false : true,
                        },
                    ]}
                >
                    <Input
                        placeholder="Name of borrower"
                        aria-placeholder="Name of borrower"
                    />
                </Form.Item>
                <Row align="top">
                    <Col span={12}>
                        <Form.Item
                            label={'Amount'}
                            name="amount"
                            rules={[
                                {
                                    required: borrower ? false : true,
                                    type: 'number',
                                },
                            ]}
                        >
                            <InputNumber style={{ width: '80%' }} />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label={'Borrowing Date'}
                            name="borrowingDate"
                            rules={[
                                {
                                    required: borrower ? false : true,
                                    type: 'date',
                                },
                            ]}
                        >
                            <DatePicker format={'MMM D, YYYY'} />
                        </Form.Item>
                    </Col>
                </Row>
                <Form.Item label="Note" name="note">
                    <TextArea
                        style={{ minWidth: 150 }}
                        placeholder="Additional note for the borrower and/or for the next personnel..."
                    />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default CreateBorrower
