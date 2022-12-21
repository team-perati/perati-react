import { ArrowLeftOutlined } from '@ant-design/icons'
import { Button, Col, Modal, Row, Typography } from 'antd'
import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { BorrowerPayment } from '../../../../domain/entities/Borrow'
import Table from '../../../components/Table'
import {
    deleteBorrowerPayment,
    getPayments,
} from '../../../redux/borrow/borrow.actions'
import { useAppDispatch } from '../../../store'
import { loanPayments } from '../../Member/loans/utils'

const PaymentContainer = () => {
    const query = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const [payments, setPayments] = useState<BorrowerPayment[]>([])
    const [loading, setLoading] = useState(false)
    const borrower = location.state.borrower
    const dispatch = useAppDispatch()
    const handleDeletePayment = async (row: BorrowerPayment, idx: number) => {
        setLoading(true)
        await dispatch(
            deleteBorrowerPayment({
                borrowerId: query.borrowerId as string,
                payment: row,
            })
        )
        const newpays = [...payments]
        newpays.splice(idx, 1)
        setPayments(newpays)
        setLoading(false)
    }
    useEffect(() => {
        if (!query.borrowerId) return
        const handleGetPayments = async () => {
            const payments = await getPayments(query.borrowerId as string)
            setPayments(payments)
        }
        handleGetPayments()
    }, [query.borrowerId])

    return (
        <div className="page-layout">
            <Row align="middle" gutter={[12, 12]}>
                <Col>
                    <Button onClick={() => navigate(-1)} size="large">
                        <ArrowLeftOutlined style={{ fontSize: 24 }} />
                    </Button>
                </Col>
                <Col>
                    <Typography.Title style={{ marginBottom: 6 }}>
                        {borrower.title}
                    </Typography.Title>
                </Col>
            </Row>
            <br />
            <Table
                scroll={{ x: 800 }}
                dataSource={payments}
                columns={[
                    ...loanPayments,
                    {
                        title: '',
                        key: 'option',
                        valueType: 'option',
                        align: 'center',
                        render: (_, row, idx) => {
                            return [
                                <Typography.Link
                                    onClick={() => {
                                        const title =
                                            'Are you sure to delete this payment?'

                                        Modal.confirm({
                                            centered: true,
                                            title,
                                            onOk: () =>
                                                handleDeletePayment(row, idx),
                                            autoFocusButton: 'cancel',
                                            okButtonProps: {
                                                loading,
                                            },
                                        })
                                    }}
                                    disabled={loading}
                                    key={'edit-borrow-table-actions'}
                                    type="danger"
                                >
                                    Delete
                                </Typography.Link>,
                                // <Dropdown
                                //     key="edit-borrow-table-payment-actions-2"
                                //     trigger={['click']}
                                //     overlay={
                                //         <Menu>
                                //             <Menu.Item
                                //                 // onClick={() =>
                                //                 //     handleShowEditBorrower(item)
                                //                 // }
                                //                 icon={
                                //                     <EditOutlined
                                //                         style={{
                                //                             color: '#1890ff',
                                //                         }}
                                //                     />
                                //                 }
                                //             >
                                //                 Update
                                //             </Menu.Item>
                                //             <Menu.Item
                                //                 icon={
                                //                     <DeleteOutlined
                                //                         style={{ color: 'red' }}
                                //                     />
                                //                 }
                                //             >
                                //                 Delete
                                //             </Menu.Item>
                                //         </Menu>
                                //     }
                                // >
                                //     <Typography.Link
                                //         key={'edit-borrow-table-actions'}
                                //     >
                                //         More <CaretDownFilled />
                                //     </Typography.Link>
                                // </Dropdown>,
                            ]
                        },
                    },
                ]}
                search={false}
                toolBarRender={false}
                pagination={false}
            />
        </div>
    )
}

export default PaymentContainer
