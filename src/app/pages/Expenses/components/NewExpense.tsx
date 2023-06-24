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
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { Expense } from '../../../../domain/entities/SystemSettings'
import { shallowEqual } from 'react-redux'
import { addExpense } from '../../../redux/expense/expense.slice'
import { arrayUnion, doc, updateDoc } from 'firebase/firestore'
import { TEAM_REPOSITORY } from '../../../../data/repositories/constants'
import { db } from '../../../boot'

function NewExpense() {
    const {
        showNewExpense,
        categories,
        email,
        styles,
        activeTeam,
    } = useAppSelector(
        (state) => ({
            showNewExpense: state.systemConfig.showNewExpense,
            // categories: state.systemConfig.expenseCategories,
            email: state.auth.user.email,
            styles: state.styles,
            activeTeam: state.team.selectedTeamData.partnerCode,
            categories: state.team.selectedTeamData.expenseCategories,
        }),
        shallowEqual
    )
    const [expenseCategories, setExpenseCategories] = useState(categories)

    const [expensesLabelKey, setExpensesLabelKey] = useState<any>([])
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)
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
                showNewExpense: false,
            })
        )
    }
    // eslint-disable-next-line no-console
    console.log(activeTeam);

    const handleSubmit = async (data: any) => {
        setLoading(true)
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
            isRemoved: false,
            partnerCode: activeTeam
        }
        await dispatch(addExpense(payload))
        setLoading(false)
        form.resetFields()
        message.success('Expense successfully added')
        handleCancel()
    }

    const handleAddExpenseCategory = (data: any) => {
        setName(data.target.value)
    }

    const handleAddItem = async (e: {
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

        await updateDoc(doc(db, TEAM_REPOSITORY, activeTeam), {
            expenseCategories: arrayUnion(name.toLowerCase())
        })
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

    useEffect(() => {
        setExpenseCategories(categories)
    }, [categories])
    // eslint-disable-next-line no-console
    console.log(categories, expenseCategories);

    const [categoryOpen, setCategoryOpen] = useState(false)
    return (
        <div>
            <ModalForm<Expense>
                form={form}
                title={
                    <Typography.Title level={3}>New Expense</Typography.Title>
                }
                open={showNewExpense}
                autoFocusFirstInput
                modalProps={{
                    onCancel: handleCancel,
                    okText: 'Submit',
                    centered: true,
                    onOk: () => {
                        form.submit()
                    }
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
                        loading: loading,
                        onClick: () => {
                            form.submit()
                        }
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
                                    open: categoryOpen,
                                    onDropdownVisibleChange: (val) => setCategoryOpen(val),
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
                        fieldProps={{
                            format: 'MMMM DD, YYYY'
                        }}
                    />
                    <ProFormDatePicker
                        fieldProps={{
                            format: 'MMMM DD, YYYY'
                        }}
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
