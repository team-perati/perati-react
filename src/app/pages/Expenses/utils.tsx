import { ProColumns } from '@ant-design/pro-components'
import { Expense } from '../../../domain/entities/SystemSettings'
import moment from 'moment'
import { Statistic, Typography } from 'antd'
import React from 'react'

export const expensesColumns: ProColumns<Expense>[] = [
    {
        title: 'Amount',
        dataIndex: 'amount',
        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            return (
                <Statistic
                    value={text}
                    prefix={<Typography.Text>₱</Typography.Text>}
                    prefixCls={'₱'}
                    precision={2}
                />
            )
        },
    },
    {
        title: 'Category',
        dataIndex: 'category',
        sorter: (a, b) => a.category.localeCompare(b.category),
    },
    {
        title: 'Title',
        dataIndex: 'title',
        width: 200,
    },
    {
        title: 'Purpose',
        dataIndex: 'purpose',
        width: 200,
    },
    {
        title: 'Request Date',
        dataIndex: 'requestDate',
        sorter: true,
        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            return `${moment.unix(text).format('MMM DD, YYYY')}`
        },
    },
    {
        title: 'Release Date',
        dataIndex: 'releaseDate',
        sorter: true,
        renderText: (
            text: any
            // record: MemberReceivable,
            // index: number,
            // action: ProCoreActionType
        ) => {
            return `${moment.unix(text).format('MMM DD, YYYY')}`
        },
    },
]
