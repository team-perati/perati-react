import React from 'react'
import { ModalForm } from '@ant-design/pro-components'
import { Typography } from 'antd'
// @ts-ignore

function NewExpense() {
    // const state = useAppSelector((state) => state)
    // const dispatch = useAppDispatch()

    const handleFieldChange = () => {}
    const handleCancel = () => {}
    const handleSubmit = async () => {}
    return (
        <div>
            <ModalForm
                title={
                    <Typography.Title level={3}>Title here</Typography.Title>
                }
                autoFocusFirstInput
                modalProps={{
                    onCancel: handleCancel,
                    okText: 'Submit',

                    centered: true,
                }}
                onFinish={handleSubmit}
                onValuesChange={handleFieldChange}
            ></ModalForm>
        </div>
    )
}

export default NewExpense
