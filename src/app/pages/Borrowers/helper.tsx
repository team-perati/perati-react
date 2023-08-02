import { ProColumns } from '@ant-design/pro-components'
import { Statistic } from 'antd'
import moment from 'moment'
import { Borrow } from '../../../domain/entities/Borrow'

export const borrowTableColumns: ProColumns<Borrow>[] = [
    {
        title: 'Balance',
        dataIndex: 'remainingBalance',
        width: 250,
        render(dom, entity, index, action, schema) {
            return (
                <Statistic
                    value={entity.remainingBalance}
                    valueStyle={{
                        fontSize: 14,
                    }}
                    prefix={'₱'}
                    prefixCls={'₱'}
                    precision={2}
                />
            )
        },
    },
    {
        title: 'Name',
        dataIndex: 'title',
        width: 300,
        sorter: (a, b) => a.title.localeCompare(b.title),
    },
    {
        title: 'Date',
        dataIndex: 'borrowingDate',
        width: 200,
        sorter: (a, b) => a.borrowingDate - b.borrowingDate,
        renderText(text, record) {
            const newText = moment.unix(text).format('MMM DD, YYYY')
            return newText
        },
    },
    // {
    //     title: 'Amount',
    //     dataIndex: 'amount',
    //     width: 200,
    //     render(dom, entity, index, action, schema) {
    //         return (
    //             <Statistic
    //                 value={entity.amount}
    //                 valueStyle={{
    //                     fontSize: 14,
    //                 }}
    //                 prefix={'₱'}
    //                 prefixCls={'₱'}
    //                 precision={2}
    //             />
    //         )
    //     },
    // },
    {
        title: 'Note',
        dataIndex: 'note',
        width: 200,
    },
]

export function isLate(time: number) {
    const targetTime = moment('08:00 AM', 'hh:mm A')
    const currentTime = moment.unix(time)

    return currentTime.isAfter(targetTime)
}
