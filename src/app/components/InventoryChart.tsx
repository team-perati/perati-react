import { Chart, Legend, LineAdvance } from 'bizcharts'
import { Expense } from '../../domain/entities/SystemSettings'
import React, { useEffect, useState } from 'react'
import moment from 'moment'
import { shallowEqual } from 'react-redux'
import { useAppSelector } from '../store'
// import { ChartProps } from './ExpenseChart'

export default function InventoryChart({ data }: { data: Expense[] }) {
    const { team } = useAppSelector(
        (state) => ({
            team: state.team.selectedTeamData,
        }),
        shallowEqual
    )
    const [chart, setChart] = useState<any>([])
    useEffect(() => {
        if (team.product === undefined) return
        try {
            const obj = team.product
            const charts: any = []
            Object.keys(obj).forEach((key) => {
                const data = obj[key]
                let current = 0
                try {
                    data.forEach((hist) => {
                        current = current + hist.total
                        charts.push({
                            item: key,
                            date: moment.unix(hist.date).format('M/DD'),
                            number: current,
                        })
                    })
                } catch (err) {
                    // eslint-disable-next-line no-console
                    console.log(data, key, obj)
                    if (!data) return
                }
            })
            setChart(
                charts.sort((a: any, b: any) => {
                    const aDate = moment(a.date, 'M/DD')
                    const bDate = moment(b.date, 'M/DD')

                    // @ts-ignore
                    return aDate - bDate
                })
            )
        } catch (err) {
            // eslint-disable-next-line no-console
            console.log(err)
        }
    }, [team.product])
    return (
        <div>
            <Chart autoFit height={350} data={chart}>
                <LineAdvance
                    shape="smooth"
                    point
                    area
                    position="date*number"
                    color="item"
                />
                <Legend />
            </Chart>
        </div>
    )
}
