import React, { useEffect, useState } from 'react'
import { Button, Col, Grid, Row } from 'antd'
import { ProCard } from '@ant-design/pro-components'
import { GiPayMoney } from 'react-icons/gi'
import { useAppSelector } from '../../../app/store'
import { shallowEqual } from 'react-redux'
import { db } from '../../../app/boot'
import { EXPENSE_REPOSITORY } from '../../../data/repositories/constants'
import {
    collection,
    query,
    where,
    getDocs,
    orderBy,
    limit,
} from 'firebase/firestore'
import { Expense } from '../../../domain/entities/SystemSettings'
import { cashierColumns } from '../Expenses/utils'
import Table from '../../../app/components/Table'
import NewCollectionCashier from './NewCollectionCashier'

function CashierDashboard() {
    const { styles, activeTeam } = useAppSelector(
        (state) => ({
            styles: state.styles,
            // totalExpenses:
            //     state.team.selectedTeamData?.financialPerformance?.totalExpense,
            //     totalCollection:
            //         state.team.selectedTeamData?.financialPerformance?.totalCollection || 0,
            // expenses: state.expense.expenses,
            activeTeam: state.team.selectedTeamData.partnerCode,
        }),
        shallowEqual
    )
    const [showCollection, setShowCollection] = useState({
        show: false,
        data: undefined,
    })
    const { xs } = Grid.useBreakpoint()

    const handleShowNewCollection = () => {
        setShowCollection({
            ...showCollection,
            show: true,
        })
    }
    const handleCloseNewCollection = () => {
        setShowCollection({
            ...showCollection,
            show: false,
        })
    }
    const [expenses, setExpenses] = useState<Expense[]>([])

    useEffect(() => {
        if (!activeTeam) return
        // dispatch(getTeamSavings(activeTeam))
        const main = async () => {
            const ref = collection(db, EXPENSE_REPOSITORY)
            const q = query(
                ref,
                where('partnerCode', '==', activeTeam),
                where('isRemoved', '==', false),
                orderBy('creation', 'desc'),
                limit(5)
            )
            const snapshot = await getDocs(q)
            const data = snapshot.docs.map(
                (docSnap) =>
                    ({
                        ...docSnap.data(),
                        id: docSnap.id,
                    } as Expense)
            )
            setExpenses(data)
        }

        main()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeam])
    return (
        <div className="page-layout">
            {showCollection.show && (
                <NewCollectionCashier onClose={handleCloseNewCollection} />
            )}
            <Row>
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
                        onClick={handleShowNewCollection}
                        colSpan={xs ? 100 : '150px'}
                    >
                        <Row justify={'center'} align={'middle'}>
                            <Col>
                                <GiPayMoney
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
                                        fontSize: xs ? 16 : 20,
                                        padding: 0,
                                    }}
                                    type={'text'}
                                    onClick={handleShowNewCollection}
                                >
                                    Accounts
                                    {xs ? <br /> : null}
                                    Receivable
                                </Button>
                            </Col>
                        </Row>
                    </ProCard>
                </Col>
            </Row>
            <br />
            <Table
                scroll={{ x: 800 }}
                dataSource={expenses}
                columns={cashierColumns}
                toolBarRender={false}
            />
        </div>
    )
}

export default CashierDashboard
