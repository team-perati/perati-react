import React, { useEffect, useState } from 'react'
import {
    ModalForm,
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormSelect,
    ProFormText,
    ProFormTextArea,
} from '@ant-design/pro-components'
import { Loan } from '../../../../domain/entities/Loan'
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
import { useAppDispatch, useAppSelector } from '../../../store'
import {
    updateSystemConfig,
    updateSystemState,
} from '../../../redux/system.slice'
import { randomId } from '../../utils'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { Expense } from '../../../../domain/entities/SystemSettings'
import { shallowEqual } from 'react-redux'

function NewExpense() {
    const {
        showNewExpense,
        categories,
        email,
        expenses,
        overallExpenses,
        styles,
    } = useAppSelector(
        (state) => ({
            showNewExpense: state.systemConfig.showNewExpense,
            categories: state.systemConfig.expenseCategories,
            expenses: state.systemConfig.expenses,
            overallExpenses: state.systemConfig.overallExpenses,
            email: state.auth.user.email,
            styles: state.styles,
        }),
        shallowEqual
    )
    const [expenseCategories, setExpenseCategories] = useState(categories)
    const [expensesLabelKey, setExpensesLabelKey] = useState<any>([])
    const [name, setName] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const dispatch = useAppDispatch()

    const [form] = Form.useForm()
    // const handleFieldChange = (field: any) => {
    //     const key = Object.keys(field)[0]
    //     if (key === 'loanSelection') {
    //         setSelectedLoan(field[key])
    //     }
    // }
    const handleCancel = () => {
        dispatch(
            updateSystemState({
                name: 'showNewExpense',
                value: false,
            })
        )
    }
    const handleSubmit = async (data: any) => {
        const { amount, title, purpose, requestDate, releaseDate, category } =
            data
        const payload: Expense = {
            amount,
            title,
            purpose,
            requestDate: moment(requestDate).unix(),
            releaseDate: moment(releaseDate).unix(),
            category,
            creation: moment().unix(),
            modified: moment().unix(),
            modifiedBy: email,
            id: randomId(10),
            isRemoved: false,
        }
        const yearOfRelease = moment.unix(payload.releaseDate).format('YYYY')
        const monthOfRelease = moment.unix(payload.releaseDate).format('MMMM')

        const overallExpensesObject = {
            ...overallExpenses,
        }
        if (!overallExpensesObject[yearOfRelease][monthOfRelease]) {
            overallExpensesObject[yearOfRelease][monthOfRelease] = 0
        }
        overallExpensesObject[yearOfRelease]['Annual'] += payload.amount
        overallExpensesObject[yearOfRelease][monthOfRelease] += payload.amount

        const newExpenses = [...expenses, payload]
        dispatch(
            updateSystemConfig({
                expenses: newExpenses,
                overallExpenses: overallExpensesObject,
            })
        )
        form.resetFields()
        message.success('Expense successfully added')
        handleCancel()
    }

    const handleAddExpenseCategory = (data: any) => {
        setName(data.target.value)
    }

    const handleAddItem = (e: {
        preventDefault: () => void
        stopPropagation: () => void
    }) => {
        e.preventDefault()
        e.stopPropagation()
        if (!name) return
        if (expenseCategories.includes(name)) {
            message.error(`${name} already exists in expense categories.`)
            return
        }

        const expenseCategoriesCopy = [...expenseCategories, name.toLowerCase()]
        dispatch(
            updateSystemConfig({
                expenseCategories: expenseCategoriesCopy,
            })
        )

        setExpenseCategories(expenseCategoriesCopy)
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
            setExpenseCategories(newExpenseCategories)
        }
    }

    useEffect(() => {
        const mapped = expenseCategories.map((expenseCategory: string) => ({
            label: expenseCategory,
            key: expenseCategory,
        }))
        setExpensesLabelKey(mapped)
    }, [expenseCategories])

    return (
        <div>
            <ModalForm<Loan>
                form={form}
                title={
                    <Typography.Title level={3}>New Expense</Typography.Title>
                }
                visible={showNewExpense}
                autoFocusFirstInput
                modalProps={{
                    onCancel: handleCancel,
                    okText: 'Submit',
                    centered: true,
                }}
                onFinish={handleSubmit}
                initialValues={{
                    creation: moment(),
                    purpose: '',
                }}
                width={500}
                submitter={{
                    submitButtonProps: {
                        style: {
                            backgroundColor: styles.primary,
                            color: 'white',
                        },
                    },
                }}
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
                                        <div style={{ width: 200 }}>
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
                                                    placeholder="Enter here"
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
                                                    disabled={name === ''}
                                                >
                                                    <PlusOutlined /> Add item
                                                </Typography.Link>
                                            </Space>
                                        </div>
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
                        initialValue={moment()}
                    />
                    <ProFormDatePicker
                        name={'releaseDate'}
                        label={'Release Date'}
                        initialValue={moment()}
                    />
                </ProForm.Group>
            </ModalForm>
        </div>
    )
}

export default NewExpense
