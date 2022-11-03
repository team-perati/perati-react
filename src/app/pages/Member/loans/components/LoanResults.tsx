import React, { useEffect, useState } from 'react'
import {
    calculateLoanInterest,
    calculateMonthlyPayment,
    calculateTotalPayments,
} from '../loanHelper'
import { capitalize } from '../../../utils'
import { LoanProps } from '../../../../../domain/entities/Loan'

function LoanResults({ values }: { values: LoanProps }) {
    const [totalInterest, setTotalInterest] = useState(0)
    const [totalPayment, setTotalPayment] = useState(0)
    const [monthlyPayment, setMonthlyPayment] = useState(0)
    const [numberOfPayments, setNumberOfPayments] = useState(0)
    useEffect(() => {
        const { termYears, termMonths, amount, interest, payback, compound } =
            values
        if (!((termYears || termMonths) && amount && interest)) return
        // let yearFreq = termYears
        // let monthFreq = termMonths
        // if (payback.toLowerCase() === 'weekly') monthFreq *= 4
        const monthsToPay = calculateTotalPayments({
            termMonths,
            termYears,
            payback,
            compound,
        })

        // const monthsToPay = termYears * yearFreq + monthFreq
        setNumberOfPayments(monthsToPay)
        let monthly = calculateMonthlyPayment(amount, interest, {
            termYears,
            termMonths,
            payback,
            compound,
        })
        const overallInterest = calculateLoanInterest(amount, interest, {
            termYears,
            termMonths,
            payback,
            compound,
        })
        setMonthlyPayment(monthly)
        setTotalPayment(monthly * monthsToPay)
        setTotalInterest(overallInterest)
    }, [values])
    return (
        <table className={'large-rows'} cellPadding={'5px 10px'}>
            <tr>
                <td>{capitalize(values.payback)} Payment</td>
                <td align={'right'}>₱{monthlyPayment.toFixed(2)}</td>
            </tr>
            <tr>
                <td>
                    Total of {numberOfPayments} Payment
                    {numberOfPayments > 1 ? 's' : ''}
                </td>

                <td align={'right'}>₱{totalPayment.toFixed(2)}</td>
            </tr>
            <tr>
                <td>Total Interest</td>

                <td align={'right'}>₱{totalInterest.toFixed(2)}</td>
            </tr>
        </table>
    )
}

export default LoanResults
