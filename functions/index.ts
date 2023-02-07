import admin from 'firebase-admin'
import { paluwaganLoanData } from './constants'
import { calculateDaysElapsed } from './helper'
const app = admin.initializeApp({
    // credential: admin.credential.cert('./token.json'),
    credential: admin.credential.cert('./token.json'),
})

export const db = admin.firestore(app)
db.settings({ ignoreUndefinedProperties: true })

const main = async () => {
    const loanArray = [...paluwaganLoanData].sort((a, b) => b.due - a.due)
    loanArray.forEach((loan) => {
        // const resp = calculateLoanPenalty(loan)
        const days = calculateDaysElapsed(loan.due)
        if (days > 0) {
            // console.log(newPay)
        }
    })
}

main()
