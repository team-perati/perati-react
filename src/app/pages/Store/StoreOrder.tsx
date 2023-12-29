import { Card, Table } from 'antd'
import { collection, getDocs, query, where } from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import { db } from '../../boot'
import { STORE_ORDERS_REPOSITORY } from '../../../data/repositories/constants'
import { useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'

function StoreOrder() {
    const [orders, setOrders] = useState<any[]>([])
    const activeTeam = useAppSelector(
        (state) => state.auth.user.activeTeam,
        shallowEqual
    )
    const getProduct = async () => {
        const ref = collection(db, STORE_ORDERS_REPOSITORY)

        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )
        const docs = await getDocs(q)
        // eslint-disable-next-line no-console
        console.log(docs.size)
        const fetchOrders: any[] = []
        docs.docs.forEach((docSnap) => {
            fetchOrders.push({
                ...docSnap.data(),
                id: docSnap.id,
            })
        })
        // eslint-disable-next-line no-console
        console.log(fetchOrders)

        setOrders(fetchOrders)
    }
    useEffect(() => {
        getProduct()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    // eslint-disable-next-line no-console
    console.log(orders, activeTeam)

    return (
        <Card title={'ORDERS'}>
            <Table
                dataSource={orders}
                columns={[
                    {
                        title: 'Name',
                        dataIndex: 'formData.firstName',
                        render(value, record: any, index) {
                            const name = `${
                                record?.formData?.firstName || ''
                            } ${record?.formData?.lastName || ''}`
                            return name
                        },
                    },
                    {
                        title: 'Email',
                        dataIndex: 'formData.email',
                        render(value, record: any, index) {
                            return record?.formData?.email || ''
                        },
                    },
                    {
                        title: 'Phone',
                        dataIndex: 'formData.phone',
                        render(value, record: any, index) {
                            return record?.formData?.phone || ''
                        },
                    },
                    {
                        title: 'Address',
                        dataIndex: 'formData.address',
                        render(value, record: any, index) {
                            return record?.formData?.address || ''
                        },
                    },
                    {
                        title: 'Product',
                        dataIndex: 'orderData.title',
                        render(value, record: any, index) {
                            return record?.orderData?.title || ''
                        },
                    },
                    {
                        title: 'Variant',
                        dataIndex: 'orderData.productName',
                        render(value, record: any, index) {
                            return record?.orderData?.productName || ''
                        },
                    },
                    {
                        title: 'Quantity',
                        dataIndex: 'orderData.quantity',
                        render(value, record: any, index) {
                            return record?.orderData?.quantity || ''
                        },
                    },
                    {
                        title: 'Total',
                        dataIndex: 'vendorData',
                        render(value, record: any, index) {
                            return (
                                <div>
                                    ₱
                                    {record?.orderData?.productPrice *
                                        record?.orderData?.quantity}
                                </div>
                            )
                        },
                    },
                ]}
            />
        </Card>
    )
}

export default StoreOrder
