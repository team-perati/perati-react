import admin from 'firebase-admin'

const app = admin.initializeApp({
    // credential: admin.credential.cert('./token.json'),
    credential: admin.credential.cert('./token.json'),
})

export const db = admin.firestore(app)
db.settings({ ignoreUndefinedProperties: true })

const main = async () => {
    // const ref = db
    //     .collection('loans')
    //     .where('title', '==', 'Steven Ebarle')
    //     .where('loanPenalty', '==', true)
    //     .where('isRemoved', '==', false)
    //     .where('partnerCode', '==', 'paluwagan')
    // const docSnaps = await ref.get()
    // let total = 0
    // docSnaps.docs.forEach(async (docSnap) => {
    // const data = docSnap.data()
    // total += data.totalInterestPaid
    // console.log(docSnap.id)
    // })
    // console.log(total)
}

main()
