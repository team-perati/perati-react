import { collection, getDocs, limit, query, where } from 'firebase/firestore'
import { db } from '../boot'
import { EXPENSE_REPOSITORY } from '../../data/repositories/constants'
import { capitalize } from '../pages/utils'
import { Expense } from '../../domain/entities/SystemSettings'
// import moment from "moment"

export interface ExpenseCharting {
    chart: {
        item: string
        percent: number
        total: number
    }[]
    data: Expense[]
}
export const expenseScript = async (
    partnerCode: string,
    start: number,
    end: number
): Promise<ExpenseCharting> => {
    const ref = collection(db, EXPENSE_REPOSITORY)
    const q = query(
        ref,
        where('requestDate', '>=', start),
        where('requestDate', '<=', end),
        where('partnerCode', '==', partnerCode),
        where('isRemoved', '==', false),
        limit(50)
    )
    const snapshots = await getDocs(q)
    // const yearlyExpense: any = {}
    const totallyExpense: any = {}
    let totalExpenses = 0
    // let totalRevenue = 0
    // const labels: any = {

    // }
    const dataCategory: any = {}
    const allCategories: any = []
    snapshots.forEach((snap) => {
        const data = snap.data() as Expense
        // const monthly = moment.unix(data.requestDate).format('MMM-YYYY')
        const name =
            data.type === 'payable' ? 'totalExpense' : 'totalCollection'
        // eslint-disable-next-line no-console
        // console.log(name, snap.id, data.amount);
        if (name === undefined) return
        const category = data.category
        const amount = data.amount
        if (name === 'totalExpense') {
            if (!totallyExpense[category]) {
                totallyExpense[category] = 0
            }
            totallyExpense[category] += amount
            totalExpenses += amount
        }
        // annually
        if (!dataCategory[category]) {
            dataCategory[category] = []
        }
        dataCategory[category].push(data)
        allCategories.push({
            ...data,
            id: snap.id,
        })
        // if(!yearlyExpense[monthly][name]){
        //     yearlyExpense[monthly][name] = 0
        // }
        // if(!yearlyExpense[monthly][category]){
        //     yearlyExpense[monthly][category] = 0
        // }

        // yearlyExpense[monthly][category] += amount
        // yearlyExpense[monthly][name] += amount

        // total
        // totally[name] += amount
    })
    // eslint-disable-next-line no-console
    // console.log(yearlyExpense, totallyExpense);
    // eslint-disable-next-line no-console
    // console.log(totalExpenses, totalRevenue);
    let totalOthers = 0
    let totalOthersAmount = 0
    const prepare = Object.keys(totallyExpense)
        .map((category) => {
            const amount = totallyExpense[category]
            const percentage = amount / totalExpenses
            if (percentage <= 0.02) {
                totalOthers += percentage
                totalOthersAmount += amount
                return false
            }
            return {
                item: capitalize(category),
                percent: percentage,
                total: amount,
                data: dataCategory[category],
            }
        })
        .filter(Boolean)
    // eslint-disable-next-line no-console
    // console.log(prepare, totalOthers);

    return {
        chart: [
            ...prepare,
            {
                item: 'others',
                percent: totalOthers,
                total: totalOthersAmount,
            },
        ] as any,
        data: allCategories,
    }
}
