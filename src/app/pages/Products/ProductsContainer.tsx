import { ExpenseCharting, capExScript } from '../../../app/components/script'
import InventoryChart from '../../../app/components/InventoryChart'
import PDFPrinter from '../../../app/components/PDFPrinter'
import { useAppSelector } from '../../../app/store'
import { Expense } from '@/domain/entities/SystemSettings'
import {
    Row,
    Col,
    Button,
    Tag,
    Typography,
    Statistic,
    Tooltip,
    Modal,
    message,
    Grid,
} from 'antd'
import React, { useEffect, useState } from 'react'
import { shallowEqual } from 'react-redux'
import { MinusOutlined, PlusCircleFilled } from '@ant-design/icons'
import moment from 'moment'
import {
    ProCard,
    ProForm,
    ProFormDatePicker,
    ProFormDigit,
    ProFormTextArea,
} from '@ant-design/pro-components'
import {
    EXPENSE_REPOSITORY,
    TEAM_REPOSITORY,
} from '../../../data/repositories/constants'
import { updateDoc, arrayUnion, increment, doc } from 'firebase/firestore'
import { db } from '../../boot'
import Table from '../../../app/components/Table'
import NewCapEx from '../Expenses/components/NewCapEx'

function ProductsContainer() {
    const {
        activeTeam,
        capExCategories,
        // expenseCategories,
        // collectionCategories,
        styles,
    } = useAppSelector(
        (state) => ({
            styles: state.styles,
            activeTeam: state.auth.user.activeTeam,
            capExCategories: state.team.selectedTeamData?.capExCategories || [],
            expenseCategories:
                state.team.selectedTeamData?.expenseCategories || [],
            collectionCategories:
                state.team.selectedTeamData?.collectionCategories || [],
            // data: state.vehicle.selectedVehicleId
            //     ? state.vehicle.vehicles.entities[
            //           state.vehicle.selectedVehicleId
            //       ]
            //     : undefined,
            // selectedVehicleId: state.vehicle.selectedVehicleId,
        }),
        shallowEqual
    )
    const [, setFilteredChart] = useState<ExpenseCharting['chart']>([])
    // const [currentFilter, setCurrentFilter] = useState<FinanceFilter>('sales')
    const [expenses, setExpenses] = useState<Expense[]>([])
    const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([])
    const [selectedCategories, setSelectedCategories] = useState<string[]>([])
    const [categories, setCategories] = useState<string[]>([])
    const [chartExpense, setChartExpense] = useState<ExpenseCharting['chart']>(
        []
    )

    // const selectFilter = (filter: FinanceFilter) => {
    //     setCurrentFilter(filter)
    // }
    // const [dates, ] = useState<[Moment, Moment]>([
    //     moment().startOf('month'),
    //     moment().endOf('day'),
    // ])

    useEffect(() => {
        const main = async () => {
            // eslint-disable-next-line no-console
            // console.log(dates[0].unix(), dates[1].unix());

            const resp = await capExScript(activeTeam)
            setExpenses(resp.data)
            setChartExpense(resp.chart)
            // eslint-disable-next-line no-console
            // console.log(resp, dates[0].unix());
        }
        main()
    }, [activeTeam])
    useEffect(() => {
        const obj: any = {
            inventory: capExCategories,
            // expenses: expenseCategories,
            // sales: collectionCategories,
        }
        const currentFilter = 'inventory'
        // eslint-disable-next-line no-console
        // console.log(chartExpense)
        const filtered: Expense[] = []
        expenses.forEach((expense: Expense) => {
            // if (currentFilter === 'expenses' && expense.type === 'payable') {
            //     filtered.push(expense)
            // }
            if (currentFilter === 'inventory' && expense.isCapEx) {
                filtered.push(expense)
            }
            // if (currentFilter === 'sales' && expense.type === 'receivable') {
            //     filtered.push(expense)
            // }
        })
        // const filteredData = filtered.filter((item) =>
        //     selectedCategories.includes(item.category)
        // )

        setFilteredExpenses(
            selectedCategories.length
                ? filtered.filter((item) =>
                      selectedCategories.includes(item.category)
                  )
                : filtered
        )

        const charts = chartExpense.filter((item) =>
            selectedCategories.includes(item.item.toLowerCase())
        )

        const totalNewCharts: any = []
        let totalCharts = 0
        charts.forEach((chart) => {
            chart.data.forEach((chartObj) => {
                // @ts-ignore
                totalCharts += chartObj.total
                totalNewCharts.push(chartObj)
            })
        })
        // const newPercent = totalNewCharts.map()
        // eslint-disable-next-line no-console
        // console.log(totalNewCharts, charts, chartExpense)
        const updatedCharts = totalNewCharts.map((totals: any) => {
            const percentage = totals.total / totalCharts
            return {
                item: totals.item,
                percent: percentage,
                total: totals.total,
            }
        })
        // eslint-disable-next-line no-console
        // console.log(updatedCharts, chartExpense)
        setFilteredChart(
            selectedCategories.length ? updatedCharts : chartExpense
        )
        // setTotalChartAmount(totalCharts)
        setCategories(obj[currentFilter])

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [expenses, selectedCategories, chartExpense])
    const onSelectCategory = (category: string) => {
        if (category === 'all') {
            setSelectedCategories([])
            return
        }
        if (selectedCategories.includes(category)) {
            onDeselectCategory(category)
            return
        }
        setSelectedCategories([...selectedCategories, category])
    }
    const onDeselectCategory = (category: string) => {
        const copies = [...selectedCategories]
        const idx = copies.findIndex((categ) => categ === category)
        if (idx >= 0) {
            copies.splice(idx, 1)
            setSelectedCategories(copies)
        }
    }

    const [productInventory, setProductInventory] = useState<any>({
        open: false,
        data: undefined,
    })
    const showProductUsage = (data: any) => {
        setProductInventory({
            open: true,
            data,
        })
    }

    const closeProductUsage = () => {
        setProductInventory({
            open: false,
            data: undefined,
        })
    }

    const [form] = ProForm.useForm()
    const [loading, setLoading] = useState(false)
    const onFinishWriteOff = async (data: any) => {
        try {
            // eslint-disable-next-line no-console
            // console.log(productInventory.data, data)
            setLoading(true)
            const expenseData = productInventory.data as Expense

            // let obj = team.product || {}
            // let remaining = 0
            // if(obj && obj[expenseData.category]){
            //     remaining = obj[expenseData.category]
            // }

            const productWriteOffPayload = {
                date: moment(data.date, 'MMMM DD, YYYY').unix(),
                total: -data.numberOfProductsRemaining,
                remaining: data.numberOfProductsRemaining,
            }

            // const toAdd = [{
            //     date: moment(data.date, "MMMM DD, YYYY").unix(),
            //     numberOfProductsReduced: expenseData.remainingQuantity,
            //     notes: "remaining balance"
            // }, productWriteOffPayload]
            // eslint-disable-next-line no-console
            // console.log(toAdd);

            const ref = doc(db, EXPENSE_REPOSITORY, expenseData.id as string)
            const teamref = doc(
                db,
                TEAM_REPOSITORY,
                expenseData.partnerCode as string
            )
            await updateDoc(ref, {
                productHistory: arrayUnion(productWriteOffPayload),
                remainingQuantity: increment(-data.numberOfProductsRemaining),
                total: data.numberOfProductsRemaining,
            })
            await updateDoc(teamref, {
                [`product.${expenseData.category}`]: arrayUnion(
                    productWriteOffPayload
                ),
            })
            message.success('Successfully reduced product quantity.')
            setLoading(false)
            closeProductUsage()
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }
    }
    const [show, setShow] = useState(false)

    const handleShowNewCapEx = () => {
        setShow(true)
    }

    const { xs } = Grid.useBreakpoint()
    return (
        <div className="page-layout-wide">
            <Row gutter={[12, 12]}>
                <Col lg={6} xs={12}>
                    <ProCard
                        hoverable
                        bordered
                        style={{
                            maxHeight: 100,
                            cursor: 'pointer',
                        }}
                        bodyStyle={{
                            padding: 16,
                        }}
                        onClick={handleShowNewCapEx}
                        colSpan={xs ? 100 : '150px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <PlusCircleFilled
                                    style={{
                                        fontSize: xs ? 16 : 28,
                                        color: styles.primary,
                                    }}
                                />
                            </Col>
                        </Row>
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <Button
                                    style={{
                                        color: styles.primary,
                                        fontSize: xs ? 16 : 16,
                                        padding: 0,
                                    }}
                                    type={'text'}
                                    onClick={handleShowNewCapEx}
                                >
                                    Product
                                    {xs ? <br /> : ' '}
                                    Item
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
            </Row>
            {show && (
                <NewCapEx
                    onClose={() => {
                        setShow(false)
                    }}
                    title={
                        <Typography.Title level={3}>
                            New Product
                        </Typography.Title>
                    }
                />
            )}
            <Modal
                title={
                    productInventory.data
                        ? `Inventory write-down: ${productInventory.data?.category}`
                        : undefined
                }
                open={productInventory.open}
                onCancel={closeProductUsage}
                footer={null}
                confirmLoading={loading}
            >
                <ProForm
                    form={form}
                    onFinish={onFinishWriteOff}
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
                >
                    <Row gutter={[12, 12]}>
                        <Col span={12}>
                            <ProFormDatePicker
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                                name="date"
                                label="Date"
                                fieldProps={{
                                    format: 'MMMM DD, YYYY',
                                    style: {
                                        width: '100%',
                                    },
                                }}
                            />
                        </Col>
                        <Col span={12}>
                            <ProFormDigit
                                rules={[
                                    {
                                        required: true,
                                        message: 'This field is required',
                                    },
                                ]}
                                name="numberOfProductsRemaining"
                                label="No. of Products Remaining"
                                max={
                                    productInventory?.data?.remainingQuantity ||
                                    0
                                }
                            />
                        </Col>
                    </Row>
                    <ProFormTextArea
                        rules={[
                            {
                                required: true,
                                message: 'This field is required',
                            },
                        ]}
                        name="notes"
                        label="Notes"
                    />
                </ProForm>
            </Modal>
            <div>
                <Row
                    gutter={[3, 3]}
                    style={{
                        backgroundColor: '#f3f3f3',
                        padding: '12px 6px',
                    }}
                >
                    <Col>
                        <Button type="link" style={{ padding: 0, margin: 0 }}>
                            <Tag
                                onClick={() => onSelectCategory('all')}
                                style={{
                                    padding: '0 6px',
                                    fontSize: 14,
                                    backgroundColor:
                                        selectedCategories.length === 0
                                            ? styles.primary
                                            : undefined,
                                    color:
                                        selectedCategories.length === 0
                                            ? 'white'
                                            : undefined,
                                    margin: 0,
                                    textTransform: 'capitalize',
                                    borderRadius: 10,
                                }}
                            >
                                All
                            </Tag>
                        </Button>
                    </Col>
                    {categories.map((category) => {
                        return (
                            <Col key={category}>
                                <Button
                                    type="link"
                                    style={{ padding: 0, margin: 0 }}
                                >
                                    <Tag
                                        onClick={() => {
                                            // if(currentFilter === 'inventory'){
                                            //     setSelectedCategories([category])
                                            //     return
                                            // }
                                            onSelectCategory(category)
                                        }}
                                        style={{
                                            padding: '0 6px',
                                            fontSize: 14,
                                            backgroundColor:
                                                selectedCategories.includes(
                                                    category
                                                )
                                                    ? styles.primary
                                                    : undefined,
                                            color: selectedCategories.includes(
                                                category
                                            )
                                                ? 'white'
                                                : undefined,
                                            margin: 0,
                                            textTransform: 'capitalize',
                                            borderRadius: 10,
                                        }}
                                    >
                                        {category}
                                    </Tag>
                                </Button>
                            </Col>
                        )
                    })}
                </Row>
                {filteredExpenses.length > 0 ? (
                    <InventoryChart data={filteredExpenses} />
                ) : null}
                <br />
                <Row justify={'center'} gutter={[12, 12]}>
                    <Col>
                        <PDFPrinter dataSource={filteredExpenses}>
                            PRINT PRODUCT INVENTORY
                        </PDFPrinter>
                    </Col>
                </Row>
            </div>

            <Table
                toolBarRender={false}
                dataSource={filteredExpenses}
                columns={[
                    {
                        title: 'Date',
                        dataIndex: 'requestDate',
                        width: 100,
                        sorter: (a, b) => b.requestDate - a.requestDate,
                        render: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return `${moment.unix(text).format('MMM DD, YYYY')}`
                        },
                    },
                    {
                        title: 'Category',
                        dataIndex: 'category',
                        width: 150,
                        // onFilter: (value: string, record: any) =>
                        //     record.role.indexOf(value) === 0,
                        sorter: (a: Expense, b: Expense) =>
                            a.category.localeCompare(b.category),
                        // specify the condition of filtering result
                        // here is that finding the name started with `value`
                        // render: (text: string) => {
                        //     return <div>{text}</div>
                        // },
                    },
                    {
                        title: 'Supplier',
                        dataIndex: 'title',
                        width: 150,
                    },
                    {
                        title: 'Amount',
                        dataIndex: 'amount',
                        sorter: (a, b) => b.amount - a.amount,
                        render: (
                            text: any
                            // record: MemberReceivable,
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return (
                                <Statistic
                                    value={text}
                                    prefix={
                                        <Typography.Text>₱</Typography.Text>
                                    }
                                    prefixCls={'₱'}
                                    precision={2}
                                />
                            )
                        },
                    },
                    {
                        title: 'Remaining Quantity',
                        dataIndex: 'remainingQuantity',
                        // sorter: (a, b) => a.referenceNumber.localeCompare(b.referenceNumber),
                        // defaultSortOrder: "descend"

                        render: (
                            text: any,
                            record: any
                            // index: number,
                            // action: ProCoreActionType
                        ) => {
                            return (
                                <Row gutter={[12, 12]} justify={'center'}>
                                    <Col>{text}</Col>
                                    {record.isCapEx &&
                                    record.remainingQuantity >= 0 ? (
                                        <Col>
                                            <Tooltip title="Product usage">
                                                <Button
                                                    danger
                                                    size="small"
                                                    onClick={() =>
                                                        showProductUsage(record)
                                                    }
                                                >
                                                    <MinusOutlined />
                                                </Button>
                                            </Tooltip>
                                        </Col>
                                    ) : null}
                                </Row>
                            )
                        },
                    },
                    {
                        title: 'Purpose',
                        dataIndex: 'purpose',
                        width: 200,
                        render(text) {
                            return (
                                <Typography.Paragraph
                                    ellipsis={{
                                        rows: 1,
                                        expandable: true,
                                        symbol: 'More',
                                    }}
                                    style={{ maxWidth: 200 }}
                                >
                                    {text}
                                </Typography.Paragraph>
                            )
                        },
                    },
                ]}
            />
        </div>
    )
}

export default ProductsContainer
