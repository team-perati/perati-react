import React, { useEffect, useState } from 'react'
import {
    Col,
    Divider,
    Form,
    Input,
    message,
    Row,
    Space,
    Typography,
} from 'antd'
import moment from 'moment'
import {
    ModalForm,
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
    ProFormTextArea,
} from '@ant-design/pro-components'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { Expense } from '../../../../domain/entities/SystemSettings'
import { capitalize } from '../../utils'
import { useAppDispatch, useAppSelector } from '../../../store'
import { updateSystemConfig } from '../../../redux/system.slice'
import { shallowEqual } from 'react-redux'

interface UpdateExpenseProp {
    data: Expense
    onCancel: () => void
    onSuccess?: () => void
}
function UpdateExpense({
    data: propData,
    onCancel,
    onSuccess,
}: UpdateExpenseProp) {
    // @ts-ignore
    const { show, ...data } = propData
    const [expensesLabelKey, setExpensesLabelKey] = useState<any>([])
    const [selectedCategory, setSelectedCategory] = useState(data.category)
    const [name, setName] = useState('')

    const { expenseCategories, expenses, email, styles, overallExpenses } =
        useAppSelector(
            (state) => ({
                expenseCategories: state.systemConfig.expenseCategories,
                overallExpenses: state.systemConfig.overallExpenses,
                expenses: state.systemConfig.expenses,
                email: state.auth.user.email,
                styles: state.styles,
            }),
            shallowEqual
        )

    const dispatch = useAppDispatch()

    const handleAddExpenseCategory = (data: any) => {
        setName(data.target.value)
    }
    const [form] = Form.useForm()
    const handleSubmit = async (dt: Expense) => {
        const payload: Expense = {
            ...data,
            ...dt,
            requestDate: moment(dt.requestDate).unix(),
            releaseDate: moment(dt.releaseDate).unix(),
            modified: moment().unix(),
            modifiedBy: email,
        }
        const expensesCopy = [...expenses]
        const idx = expensesCopy.findIndex((exp) => exp.id === payload.id)
        if (idx >= 0) {
            expensesCopy[idx] = {
                ...expensesCopy[idx],
                ...payload,
            }

            const prevExpense = data.amount
            const newExpense = dt.amount
            const prevExpenseYear = moment.unix(data.releaseDate).format('YYYY')
            const prevExpenseMonth = moment
                .unix(data.releaseDate)
                .format('MMMM')

            const newExpenseYear = moment
                .unix(payload.releaseDate)
                .format('YYYY')
            const newExpenseMonth = moment
                .unix(payload.releaseDate)
                .format('YYYY')

            const expensesSummary = {
                ...overallExpenses,
            }

            if (prevExpense !== newExpense) {
                expensesSummary[prevExpenseYear]['Annual'] -= prevExpense
                if (!expensesSummary[prevExpenseYear][prevExpenseMonth]) {
                    expensesSummary[prevExpenseYear][prevExpenseMonth] = 0
                }
                expensesSummary[prevExpenseYear][prevExpenseMonth] -=
                    prevExpense

                expensesSummary[newExpenseYear]['Annual'] += newExpense
                if (!expensesSummary[newExpenseYear][newExpenseMonth]) {
                    expensesSummary[newExpenseYear][newExpenseMonth] = 0
                }
                expensesSummary[newExpenseYear][newExpenseMonth] += newExpense
            }

            dispatch(
                updateSystemConfig({
                    expenses: expensesCopy,
                    overallExpenses: expensesSummary,
                })
            )
            message.success('Successfully updated expense.')
            onSuccess && onSuccess()
            onCancel()
        }
    }

    const handleAddItem = () => {
        if (!name) return
        if (expenseCategories.includes(name)) {
            message.error(`${name} already exists in expense categories.`)
            return
        }

        const expenseCategoriesCopy = [...expenseCategories, name]
        dispatch(
            updateSystemConfig({
                expenseCategories: expenseCategoriesCopy,
            })
        )
        setName('')
    }

    const handleDeleteCategory = (e: any, key: string) => {
        e.preventDefault()
        e.stopPropagation()
        const newExpenseCategories = [...expenseCategories]
        const keyIdx = newExpenseCategories.indexOf(key)
        if (keyIdx >= 0) {
            newExpenseCategories.splice(keyIdx, 1)
            dispatch(
                updateSystemConfig({
                    expenseCategories: newExpenseCategories,
                })
            )
            message.success('Successfully delete category.')
        }
    }

    useEffect(() => {
        const mapped = expenseCategories.map((expenseCategory: string) => ({
            label: capitalize(expenseCategory),
            key: expenseCategory,
        }))
        setExpensesLabelKey(mapped)
    }, [expenseCategories])

    return (
        <ModalForm<Expense>
            form={form}
            title={
                <Typography.Title level={3}>Update Expense</Typography.Title>
            }
            open
            autoFocusFirstInput
            modalProps={{
                onCancel: onCancel,
                okText: 'Update',
                centered: true,
            }}
            onFinish={handleSubmit}
            initialValues={{
                ...data,
                requestDate: moment.unix(data.requestDate),
                releaseDate: moment.unix(data.releaseDate),
            }}
            submitter={{
                submitButtonProps: {
                    style: {
                        backgroundColor: styles.primary,
                        color: 'white',
                    },
                },
            }}
            width={500}
        // onValuesChange={handleFieldChange}
        >
            <ProFormText
                rules={[
                    {
                        required: true,
                        message: 'This field is required',
                    },
                ]}
                name="title"
                label="Title"
                placeholder="Please Enter"
            />

            <Row wrap={false} gutter={[24, 24]}>
                <Col span={'416px'}>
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
                            placeholder="Please Enter"
                        />
                        <ProFormSelect
                            style={{
                                width: 200,
                            }}
                            placeholder={'Select category'}
                            label={'Category'}
                            rules={[
                                {
                                    required: true,
                                    message: 'This field is required',
                                },
                            ]}
                            name={'category'}
                            options={expensesLabelKey}
                            fieldProps={{
                                value: selectedCategory,
                                dropdownRender: (menu: any) => (
                                    <>
                                        {menu}
                                        <Divider
                                            style={{
                                                margin: '8px 0',
                                            }}
                                        />
                                        <Space
                                            align="center"
                                            style={{
                                                padding: '0 8px 4px',
                                            }}
                                        >
                                            <Input
                                                placeholder="Please enter item"
                                                value={name}
                                                onChange={
                                                    handleAddExpenseCategory
                                                }
                                            />
                                            <Typography.Link
                                                onClick={handleAddItem}
                                                style={{
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                <PlusOutlined /> Add item
                                            </Typography.Link>
                                        </Space>
                                    </>
                                ),
                                optionItemRender: (item: any) => {
                                    return (
                                        <>
                                            <Row
                                                wrap={false}
                                                justify={'space-between'}
                                            >
                                                <Col
                                                    span={22}
                                                    onClick={() =>
                                                        setSelectedCategory(
                                                            item.key
                                                        )
                                                    }
                                                >
                                                    {item.label}
                                                </Col>
                                                <Col span={2}>
                                                    <DeleteOutlined
                                                        onClick={(e) =>
                                                            handleDeleteCategory(
                                                                e,
                                                                item.key
                                                            )
                                                        }
                                                        style={{
                                                            color: 'red',
                                                        }}
                                                    />
                                                </Col>
                                            </Row>
                                        </>
                                    )
                                },
                            }}
                        />
                    </ProForm.Group>
                    <ProFormTextArea
                        name={'purpose'}
                        label={'Purpose'}
                        style={{
                            width: '100%',
                        }}
                    />
                </Col>
            </Row>
            <ProForm.Group>
                <ProFormDatePicker
                    name={'requestDate'}
                    label={'Request Date'}
                    fieldProps={{
                        format: 'MMMM DD, YYYY'
                    }}
                />
                <ProFormDatePicker
                    name={'releaseDate'}
                    label={'Release Date'}
                    fieldProps={{
                        format: 'MMMM DD, YYYY'
                    }}
                />
            </ProForm.Group>
        </ModalForm>
    )
}

export default UpdateExpense
