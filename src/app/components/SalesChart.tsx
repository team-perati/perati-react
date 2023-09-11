import { Expense } from '../../domain/entities/SystemSettings'
import { Chart, LineAdvance } from 'bizcharts'
import moment from 'moment'
import { useEffect, useState } from 'react'

export default function SalesChart({ data }: { data: Expense[] }) {
    const [chart, setChart] = useState<any>([])

    useEffect(() => {
        if (!data) return
        let chartObj: any = {}
        data.forEach((data) => {
            if (!chartObj[data.category]) {
                chartObj[data.category] = []
            }
            chartObj[data.category].push({
                date: moment.unix(data.requestDate).format('M/DD'),
                number: data.amount,
                type: data.type,
            })
        })
        const charts: any = []
        Object.keys(chartObj).forEach((key) => {
            const data = chartObj[key]
            data.forEach((chart: any) => {
                charts.push({
                    item: key,
                    number: chart.number,
                    date: chart.date,
                    type: chart.type === 'payable' ? 'Expenses' : 'Revenue',
                })
            })
        })

        setChart(
            charts.sort((a: any, b: any) => {
                const aDate = moment(a.date, 'M/DD')
                const bDate = moment(b.date, 'M/DD')

                // @ts-ignore
                return aDate - bDate
            })
        )
    }, [data])
    // eslint-disable-next-line no-console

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
            </Chart>
        </div>
    )
}
