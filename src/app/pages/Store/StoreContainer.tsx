import { OrderedListOutlined } from '@ant-design/icons'
import { Menu, MenuProps } from 'antd'
import React, { useEffect, useState } from 'react'
import { FaProductHunt } from 'react-icons/fa'
import StoreOrder from './StoreOrder'
import StoreProducts from './StoreProducts'
// import StoreSettings from './StoreSettings'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { STORE_PRODUCT_REPOSITORY } from '../../../data/repositories/constants'
import { db } from '../../boot'
import { updateTeamState } from '../../redux/team/team.slice'
import { useAppDispatch, useAppSelector } from '../../store'
import { shallowEqual } from 'react-redux'
const items: MenuProps['items'] = [
    {
        label: 'Orders',
        key: 'orders',
        icon: <OrderedListOutlined />,
    },
    {
        label: 'Products',
        key: 'products',
        icon: <FaProductHunt />,
    },
    // {
    //     label: 'Settings',
    //     key: 'settings',
    //     icon: <SettingOutlined />,
    // },
]
function StoreContainer() {
    const [current, setCurrent] = useState('orders')

    const { activeTeam } = useAppSelector(
        (state) => ({
            activeTeam: state.team.selectedTeamData.partnerCode,
        }),
        shallowEqual
    )
    const onClick: MenuProps['onClick'] = (e) => {
        // eslint-disable-next-line no-console
        console.log('click ', e)
        setCurrent(e.key)
    }

    const main = async () => {
        const resp = await fetch(
            `https://getproductinformation-azkdhzpsoa-uc.a.run.app`,
            {
                body: new URLSearchParams({
                    productId: 'UFJtAvYBNp2P1MG57Psa',
                }),
                method: 'POST',
                headers: {
                    'Access-Control-Allow-Origin': '*',
                },
            }
        )
        // eslint-disable-next-line no-console
        console.log(resp)
    }
    const dispatch = useAppDispatch()
    useEffect(() => {
        if (!activeTeam) return
        main()
        const ref = collection(db, STORE_PRODUCT_REPOSITORY)
        const q = query(
            ref,
            where('partnerCode', '==', activeTeam),
            where('isRemoved', '==', false)
        )

        const unsub = onSnapshot(q, async (docSnap) => {
            // const source = docSnap.metadata.fromCache ? 'local cache' : 'server'
            const data = docSnap.docs.map((docSnaps) => {
                return {
                    ...docSnaps.data(),
                    id: docSnaps.id,
                } as any
            })
            // const promises = await Promise.all(data)
            dispatch(
                updateTeamState({
                    storeProducts: data,
                })
            )
        })
        return () => unsub()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    return (
        <div>
            <div className="page-layout-wide">
                <Menu
                    onClick={onClick}
                    selectedKeys={[current]}
                    mode="horizontal"
                    items={items}
                />
                {current === 'orders' && <StoreOrder />}
                {current === 'products' && <StoreProducts />}
                {/* {current === 'settings' && <StoreSettings />} */}
            </div>
        </div>
    )
}

export default StoreContainer
