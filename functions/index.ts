import admin from 'firebase-admin'

const app = admin.initializeApp({
    // credential: admin.credential.cert('./token.json'),
    credential: admin.credential.cert('./token.json'),
})

export const db = admin.firestore(app)
db.settings({ ignoreUndefinedProperties: true })

const main = async () => {
    const ref = db
        .collection('loans')
        .where('isRemoved', '==', false)
        .where('partnerCode', '==', 'paluwagan')
    const docSnaps = await ref.get()
    let total = 0
    docSnaps.docs.forEach((docSnap) => {
        const data = docSnap.data()
        console.log(data)
        total += data.amount
    })
    console.log(total)
}

main()
