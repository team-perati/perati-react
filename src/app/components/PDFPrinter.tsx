import React, { useEffect, useState } from 'react'
// import { Document, Page,  StyleSheet, Font, View, PDFDownloadLink } from '@react-pdf/renderer';
// import html2canvas from 'html2canvas'
import { Button, Col, Modal, Row, Segmented } from 'antd'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useAppSelector } from '../store'
import { shallowEqual } from 'react-redux'
import moment, { Moment } from 'moment'
import { SiGoogleanalytics } from 'react-icons/si'
import { MdToday } from 'react-icons/md'
import { capitalize } from '../pages/utils'
// Font.register({
//     family: 'Roboto',
//     src: 'https://fonts.googleapis.com/css?family=Roboto+Mono:100i,300,300i,400,400i,500,500i,700,700i&display=swap'
//   });

// Create styles
// const styles = StyleSheet.create({
//   page: {
//     backgroundColor: '#E4E4E4'
//   },
//   section: {
//     margin: 10,
//     padding: 10,
//     flexGrow: 1
//   }
// });

// Create Document Component
interface PDFPrinterProps {
    dataSource: any[]
    title?: React.ReactNode
    dates: [Moment, Moment]
    children?: any
}
const PDFPrinter = ({
    dataSource,
    title,
    dates,
    children,
}: PDFPrinterProps) => {
    // const { team } = useAppSelector(
    //     (state) => ({
    //         team: state.team.selectedTeamData,
    //     }),
    //     shallowEqual
    // )
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [table, setTable] = useState(undefined)
    const [data, setData] = useState<any[]>([])
    const [columns, setColumns] = useState<any[]>([])
    const [, setIsReady] = useState(false)

    const { teamName } = useAppSelector(
        (state) => ({
            teamName: state.team.selectedTeamData.name,
        }),
        shallowEqual
    )
    const handleShowPreviewPrint = () => {
        setOpen(true)
    }
    const handlePrint = async (width: number, height: number) => {
        // if (!dates[0] || !dates[1]) {
        //     message.error('Dates missing. Try again')
        //     return
        // }
        const newData = data.map((datum) => {
            const objs: any[] = []
            Object.keys(datum).forEach((key) => {
                const data: string | number = datum[key] || ''
                if (typeof data == 'string' || typeof data === 'number') {
                    objs.push(
                        typeof data === 'string'
                            ? data.replace('na', '--').replace('NA', '--')
                            : data
                    )
                }
            })
            return objs
        })
        const first: any = table ? table[0] : undefined
        const second: any = newData ? newData[0] : undefined
        if (first || second) {
            const keys = first
            const pdf = new jsPDF('p', 'mm', 'a4')
            setLoading(true)
            const cols: any = []
            Object.keys(keys).forEach((key) => cols.push(key))

            const sortedCols: any = []
            const unsorted: any = []
            cols.forEach((col: any) => {
                if (
                    col !== 'supplier' &&
                    col !== 'category' &&
                    col !== 'purpose'
                ) {
                    const dateKey = moment(col, 'MMMM DD, YYYY').unix()
                    unsorted.push(dateKey)
                } else {
                    sortedCols.push({
                        header: capitalize(col),
                        dataKey: col,
                    })
                }
            })

            unsorted.sort().forEach((date: number) => {
                const dateums = moment.unix(date)
                sortedCols.push({
                    header: dateums.format('ddd, MMM DD'),
                    key: dateums.format('MMMM DD, YYYY'),
                })
            })
            // eslint-disable-next-line no-console
            console.log(sortedCols)

            autoTable(pdf, {
                columns: qFilter === 'today' ? undefined : sortedCols,
                head:
                    qFilter === 'today'
                        ? [
                              [
                                  'Category',
                                  'Supplier',
                                  'Purpose',
                                  'Original',
                                  'Current Remaining',
                              ],
                          ]
                        : undefined,
                body: qFilter === 'today' ? newData : table,
            })

            pdf.save(
                `${teamName}-inventory report for ${dates[0].format(
                    'MM-DD-YYYY'
                )} to ${dates[1].format('MM-DD-YYYY')}.pdf`
            )
            setLoading(false)
        }
        // setIsPrinting(false)
    }
    const handleClosePreviewPrint = () => {
        setOpen(false)
    }
    useEffect(() => {
        const obj: any = {}
        // let biggestHistory = 0
        // const objDates: any = {}
        const uniqueCategories = [
            // @ts-ignore
            ...new Set([...dataSource].map((expense) => expense.category)),
        ]
        // dataSource.forEach((data) => {
        //     // const {category,
        //     //     quantity,
        //     //     remainingQuantity,
        //     //     productHistory,
        //     //     purpose,
        //     //     title} = data

        //         const creationDate = moment.unix(data.requestDate).format("MMMM DD, YYYY")
        //         if(!objDates[creationDate]) {
        //             objDates[creationDate] = []
        //         }
        //         objDates[creationDate].push({
        //             total: data.quantity,
        //             category: data.category
        //         })
        //         if(data.productHistory && data.productHistory.length > biggestHistory){
        //             biggestHistory = data.productHistory.length
        //             data.productHistory.sort((a: any, b: any) => a.date - b.date).forEach((history: any)=> {
        //                 // newData.push(history.total || 0)
        //                 const date = moment.unix(history.date).format("MMMM DD, YYYY")
        //                 if(!tempColumns.includes(date)){
        //                     tempColumns.push(date)
        //                 }
        //                 if(!objDates[date]) {
        //                     objDates[date] = []
        //                 }
        //                 objDates[date].push({
        //                     total: history.total,
        //                     category: data.category
        //                 })
        //             })
        //         }
        //     if(!obj[data.category]){
        //         obj[data.category] = data
        //     }
        // })
        // const columns = ["Category", "Supplier", "Original Quantity"]
        // @ts-ignore
        const uniqueDates = [
            // @ts-ignore
            ...new Set(
                [...dataSource].map((expense) =>
                    moment.unix(expense.requestDate).format('MMMM DD, YYYY')
                )
            ),
        ].sort()
        const newUniqueDates: any = []
        const productData: any = []
        dataSource.forEach((data) => {
            if (!obj[data.category]) {
                obj[data.category] = {
                    remaining: 0,
                    data: data,
                }
            }
            obj[data.category]['remaining'] += data.remainingQuantity
            data.productHistory &&
                data.productHistory.forEach((history: any) => {
                    const date = moment
                        .unix(history.date)
                        .format('MMMM DD, YYYY')
                    // if(!newUniqueDates.includes(date)){
                    newUniqueDates.push(date)
                    // }
                    productData.push({
                        category: data.category,
                        requestDate: date,
                        quantity: history.total,
                    })
                })
        })
        // const data: any = []
        let table: any = []
        // eslint-disable-next-line no-console
        // console.log(team.product);

        uniqueCategories.forEach((category) => {
            const todate = moment().format('MMMM DD, YYYY')
            let row: any = {
                category: category,
                [todate]: obj[category]['remaining'],
                supplier: obj[category]['data']['title'],
                purpose: obj[category]['data']['purpose'],
            }

            uniqueDates.forEach((date) => {
                const expenseForDate = [...dataSource].find(
                    (exp) =>
                        exp.category === category &&
                        moment.unix(exp.requestDate).format('MMMM DD, YYYY') ===
                            date
                )
                if (expenseForDate) {
                    // eslint-disable-next-line no-console
                    console.log(date, expenseForDate)
                }
                row[date] = expenseForDate ? expenseForDate.quantity : 0
            })
            // @ts-ignore
            ;[...new Set([...newUniqueDates])].forEach((date: any) => {
                const expenseForDate2 = productData.find(
                    (exp: any) =>
                        exp.category === category && exp.requestDate === date
                )
                if (expenseForDate2) {
                    // eslint-disable-next-line no-console
                    console.log(date, productData)
                }
                row[date] = expenseForDate2 ? expenseForDate2.quantity : 0
            })
            //

            table.push(row)
        })
        // const arrDates: any = []
        // const tempData: any = []
        // const newCols = tempColumns.sort()
        // newCols.push(moment().format("MMMM DD, YYYY"))
        // newCols.push("Remaining Quantity")

        // eslint-disable-next-line no-console
        // console.log(table)
        setTable(table)
        setData(
            dataSource.map((expense) => {
                const {
                    category,
                    quantity,
                    remainingQuantity,
                    title,
                    purpose,
                } = expense
                return {
                    // "Date Modified": moment.unix(modified).format("MM/DD/YYYY h:mmA"),
                    Supplier: title,
                    Notes: purpose || '--',
                    Category: category,
                    Original: quantity || '--',
                    'Current Remaining': remainingQuantity || '--',
                }
            })
        )
    }, [dataSource])
    useEffect(() => {
        setIsReady(false)
        if (!data[0]) return setColumns([])
        const obj = data[0]

        const columns = Object.keys(obj).map((key) =>
            typeof key === 'string' ? key : false
        )
        setColumns(columns.filter(Boolean))
        setIsReady(true)
    }, [data])
    // eslint-disable-next-line no-console
    // console.log(data)
    const [qFilter, setQFilter] = useState('today')
    const onQFilter = (data: any) => {
        setQFilter(data)
    }
    return (
        <>
            <Modal
                destroyOnClose
                closable={false}
                closeIcon={null}
                footer={null}
                open={open}
                onCancel={handleClosePreviewPrint}
                width={'230mm'}
                bodyStyle={{
                    width: '210mm',
                    minHeight: '300mm',
                }}
            >
                <Row justify={'space-between'} style={{ padding: '6px 0' }}>
                    <Col>
                        <Segmented
                            value={qFilter}
                            size="large"
                            onChange={onQFilter}
                            seamless
                            options={[
                                {
                                    value: 'today',
                                    label: 'Today',
                                    icon: <MdToday />,
                                },
                                {
                                    value: 'overtime',
                                    label: 'Overtime',
                                    icon: <SiGoogleanalytics />,
                                },
                            ]}
                        />
                    </Col>
                    <Col>
                        <Button
                            loading={loading}
                            onClick={() => handlePrint(210, 297)}
                            shape={'round'}
                            size="large"
                            type="primary"
                        >
                            Download
                        </Button>
                    </Col>
                </Row>
                <Row justify={'center'}>
                    <Col>
                        <div
                            id={'divToPrint'}
                            style={{
                                backgroundColor: '#fff',
                                width: '210mm',
                                minHeight: '297mm',
                                padding: 10,
                            }}
                        >
                            <div>
                                <Row style={{ padding: '6px 0' }}>
                                    <Col>{title}</Col>
                                </Row>

                                <table
                                    style={{
                                        border: '1px solid #efefef',
                                    }}
                                >
                                    <tr style={{ backgroundColor: '#f3f3f3' }}>
                                        {columns.map((columnName) => (
                                            <th
                                                key={columnName}
                                                style={{
                                                    width: 200,
                                                    textAlign: 'left',
                                                }}
                                            >
                                                {columnName}
                                            </th>
                                        ))}
                                    </tr>
                                    {data.map((datum, idx) => {
                                        return (
                                            <tr key={idx}>
                                                {columns.map((columnName) => (
                                                    <td>{datum[columnName]}</td>
                                                ))}
                                            </tr>
                                        )
                                    })}
                                </table>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Modal>
            <Button
                onClick={handleShowPreviewPrint}
                size="large"
                type="primary"
            >
                {children ? children : 'Print'}
            </Button>
        </>
    )
}

export default PDFPrinter
