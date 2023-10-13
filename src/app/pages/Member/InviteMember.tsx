import { Button, Form, Input, Modal, message } from 'antd'
import React from 'react'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../../store'

interface InviteMemberProps {
    visible: boolean
    onCancel: () => void
}
const InviteMember = ({ visible, onCancel }: InviteMemberProps) => {
    const { styles } = useAppSelector(
        (state) => ({
            errMessage: state.auth.errMessage,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [form] = Form.useForm()
    const handleFinish = async (data: any) => {
        // eslint-disable-next-line no-console
        console.log(data)
    }

    return (
        <Modal
            open={visible}
            onCancel={onCancel}
            centered
            title="Send your member an email invitation"
            footer={null}
            width={456}
        >
            <Form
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
                onFinish={handleFinish}
                style={{ width: '100%' }}
                layout={'vertical'}
            >
                <Form.Item
                    name="email"
                    label={'Email'}
                    rules={[
                        {
                            required: true,
                            message: 'Invalid email',
                            type: 'email',
                        },
                    ]}
                >
                    <Input
                        size="large"
                        placeholder={'user@example.com'}
                        // onChange={(event) => setEmail(event.currentTarget.value)}
                    />
                </Form.Item>

                <Form.Item>
                    <Button
                        htmlType="submit"
                        size="large"
                        block
                        // loading={isLoading}
                        // disabled={password.length > 1 && email.length > 1 ? false : true}
                        style={{
                            fontWeight: 'bold',
                            width: '100%',
                            color: 'whitesmoke',
                            backgroundColor: styles.primary,
                        }}
                    >
                        Send it!
                    </Button>
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default InviteMember
