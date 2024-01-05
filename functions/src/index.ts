import {
    onDocumentCreated,
    onDocumentUpdated,
    onDocumentDeleted,
} from 'firebase-functions/v2/firestore'
// const { onSchedule } = require('firebase-functions/v2/scheduler')
import { initializeApp } from 'firebase-admin/app'
// const admin = require('firebase-admin')
import admin from 'firebase-admin'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
// import functions from 'firebase-functions'
import moment from 'moment'
import { onRequest } from 'firebase-functions/v2/https'
import axios, { AxiosRequestConfig } from 'axios'
import * as logger from 'firebase-functions/logger'
initializeApp()
const auth = admin.auth()
const db = getFirestore()
db.settings({
    ignoreUndefinedProperties: true,
})
// const { logger } = functions
// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });
export const unionbankredirect2 = onRequest((req: any, res: any) => {
    logger.info(req.body, { structuredData: true })
    res.send('Hello from Firebase!')
})
function compareObjects(
    beforeObject: any,
    afterObject: any,
    title: string,
    referenceId: string
) {
    const changedObject: any = {}

    for (const key in afterObject) {
        if (
            !Object.hasOwnProperty.call(beforeObject, key) ||
            beforeObject[key] !== afterObject[key]
        ) {
            changedObject[key] = afterObject[key]
        }
    }

    return {
        modifications: changedObject,
        partnerCode: beforeObject?.partnerCode || '',
        modifiedBy: afterObject?.modifiedBy || '',
        title,
        referenceId,
    }
}
export const unionbankredirect = onRequest((req: any, res: any) => {
    logger.info(req.body, { structuredData: true })
    //   res.send("Hello from Firebase!");
    const config = {
        method: 'post',
        url: 'https://api-uat.unionbankph.com/partners/sb/partners/v1/oauth2/token?grant_type=password&client_id=01a9dae7-7dc0-46dc-ba58-8df86850ccec&username=jdelacruzsb&password=password&scope=account_info',
        headers: {
            Accept: 'text/html',
            'Content-Type': 'application/x-www-form-urlencoded',
        },
    }

    axios(config)
        .then(function (response: any) {
            res.send(JSON.stringify(response.data))
        })
        .catch(function (error: any) {
            res.send(error)
        })
})

export const getproductinformation = onRequest(async (req, res) => {
    // Check for POST request
    if (req.method !== 'POST') {
        res.status(500).send('Please send a POST request')
        return
    }
    logger.info(req.body)
    const { productId } = req.body
    try {
        // if (!productId) return
        res.set('Access-Control-Allow-Origin', '*')
        const querySnap = await db
            .collection('storeProducts')
            .doc(productId)
            .get()

        if (!querySnap.exists) {
            res.status(404).json({
                status: 'fail',
                message: 'Product not found.',
            })
            return
        }
        // Check if the employee is found

        const queryData = querySnap.data()
        logger.info(queryData)

        // if (!queryData) {
        //     return
        // }

        const teamSnap = await db
            .collection('team')
            .doc(queryData?.partnerCode)
            .get()
        const teamData = teamSnap.data()

        const payload = {
            ...queryData,
            vendorData: teamData || undefined,
        }
        logger.info(payload)
        res.status(200).send(JSON.stringify(payload))
    } catch (err) {
        logger.info(err)

        res.status(500).json({
            status: 'fail',
            message: 'Error occurred during registration.',
            data: err,
        })
    }
    // const config = {
    //     method: 'post',
    //     url: 'https://api-uat.unionbankph.com/partners/sb/partners/v1/oauth2/token?grant_type=password&client_id=01a9dae7-7dc0-46dc-ba58-8df86850ccec&username=jdelacruzsb&password=password&scope=account_info',
    //     headers: {
    //         Accept: 'text/html',
    //         'Content-Type': 'application/x-www-form-urlencoded',
    //     },
    // }

    // axios(config)
    //     .then(function (response: any) {
    //         res.send(JSON.stringify(response.data))
    //     })
    //     .catch(function (error: any) {
    //         res.send(error)
    //     })
})

export const storeorderinformation = onRequest(async (req, res) => {
    // Check for POST request
    if (req.method !== 'POST') {
        res.status(500).send('Please send a POST request')
        return
    }
    logger.info(req.body)
    try {
        // if (!productId) return
        res.set('Access-Control-Allow-Origin', '*')
        const querySnap = await db.collection('storeOrders').add({
            ...req.body,
            formData: JSON.parse(req.body.formData),
            orderData: JSON.parse(req.body.orderData),
            creation: moment().unix(),
            modified: moment().unix(),
            isRemoved: false,
        })

        // if (!queryData) {
        //     return
        // }

        res.status(200).send(
            JSON.stringify({
                orderId: querySnap.id,
            })
        )
    } catch (err) {
        logger.info(err)

        res.status(500).json({
            status: 'fail',
            message: 'Error occurred while storing order.',
            data: err,
        })
    }
})

const registeremployeerfid = onRequest(async (req: any, res: any) => {
    // Check for POST request
    if (req.method !== 'POST') {
        res.status(400).send('Please send a POST request')
        return
    }

    const { id, email, deviceId, date } = req.body
    logger.log(req.body)
    try {
        // Query the personnel collection to find the employee
        const employeeQuerySnapshot = await db
            .collection('personnel')
            .where('email', '==', email)
            .get()

        // Check if the employee is found
        if (employeeQuerySnapshot.empty) {
            res.status(404).json({
                status: 'fail',
                message:
                    'Employee with the provided accountNumber and partnerCode not found.',
            })
            return
        }

        const employee = employeeQuerySnapshot.docs[0].data()
        const timestamp = moment(date, 'MMMM DD, YYYY HH:MM').unix()
        // Here, you can update the RFID registration details for the employee
        // For this example, I'm assuming there's an RFID collection to store these details
        await db.collection('RFIDRegistrations').doc(id).set({
            employeeId: employeeQuerySnapshot.docs[0].id,
            partnerCode: employee.partnerCode,
            // accountNumber,
            deviceId,
            timestamp,
        })
        await employeeQuerySnapshot.docs[0].ref.update({
            rfid_id: id,
        })

        res.status(200).json({
            status: 'success',
            message: 'RFID registration successful.',
        })
    } catch (error) {
        console.error('Error registering RFID:', error)
        res.status(500).json({
            status: 'fail',
            message: 'Error occurred during registration.',
        })
    }
})

export { registeremployeerfid }

const taprfid = onRequest(async (req, res) => {
    // Check for POST request
    if (req.method !== 'POST') {
        res.status(500).send('Please send a POST request')
        return
    }

    const { cardId, partnerCode, deviceId } = req.body
    logger.log(req.body)
    try {
        const date = moment()

        const employeeQuerySnapshot = await db
            .collection('personnel')
            .where('rfid_id', '==', cardId)
            .where('partnerCode', '==', partnerCode)
            .get()

        if (employeeQuerySnapshot.empty) {
            res.status(404).json({
                status: 'fail',
                message:
                    'Employee with the provided cardId and partnerCode not found.',
            })
            return
        }

        // Query the personnel collection to find the employee
        const attendanceSnapshot = await db
            .collection('attendance')
            .where('rfid', '==', cardId)
            .where('partnerCode', '==', partnerCode)
            .where('date', '==', date.format('MMM DD, YYYY'))
            .get()

        const employeeId = employeeQuerySnapshot.docs[0].id
        const employee = employeeQuerySnapshot.docs[0].data()
        // Check if the employee is found
        const scsMsg = `Successfully recorded attendance for Employee: ${employee.displayName}-${employeeId}`
        if (attendanceSnapshot.empty) {
            // first tap of the day
            const attendancePayload = {
                status: 'done',
                creation: date.unix(),
                modified: date.unix(),
                timeIn: date.unix(),
                partnerCode: partnerCode,
                employeeId: employeeId,
                timeOut: 0,
                timeLogs: [date.unix()],
                date: date.format('MMM DD, YYYY'),
                employeeRole: employee.role,
                salary: employee.salary,
                incentives: 0,
                paymentStatus: 'pending',
                modifiedBy: deviceId,
                isRemoved: false,
                overtimePay: 0,
                overtimeHours: 0,
                driverStatus: 'pending',
                assistantStatus: 'pending',
                employeeStatus: 'pending',
                rfid: cardId,
            }
            await db.collection('attendance').add(attendancePayload)
            logger.log(scsMsg)
            res.status(200).json({
                status: 'success',
                message: scsMsg,
            })
            return
        }

        // attendance object already exists
        const attendance = attendanceSnapshot.docs[0]
        await attendance.ref.update({
            timeLogs: FieldValue.arrayUnion(date.unix()),
            timeOut: date.unix(),
        })
        logger.log('Attendance already exists')
        logger.log(scsMsg)
        res.status(200).json({
            status: 'success',
            message: scsMsg,
        })
    } catch (error) {
        console.error('Error registering RFID:', error)
        res.send(false)
    }
})

export { taprfid }
const calculateExpense = onDocumentCreated(
    '/expense/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const data = event.data.data()
        // const monthly = moment.unix(data.requestDate).format('MMM-YYYY')
        // const yearOfExpense = moment.unix(data.creation).format('YYYY')
        // const amount = data.amount
        // const name =
        //     data.type === 'payable' ? 'totalExpense' : 'totalCollection'
        if (data.isCapEx) {
            return db
                .collection('team')
                .doc(data.partnerCode)
                .update({
                    [`product.${data.category}`]: FieldValue.arrayUnion({
                        date: data.requestDate,
                        total: data.quantity,
                    }),
                })
        }
        // return db
        //     .collection('team')
        //     .doc(data.partnerCode)
        //     .update({
        //         [`financialPerformance.${name}`]: FieldValue.increment(amount),
        //         [`summary.${monthly}.${data.category}`]: FieldValue.increment(amount),
        //         [`summary.${monthly}.${name}`]: FieldValue.increment(amount),
        //     })
        return null
    }
)
export { calculateExpense as calculateexpense }

export const sendordertextnotification = onDocumentCreated(
    '/storeOrders/{storeOrderId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const data = event.data.data()
        if (data.partnerCode) {
            const ref = db.collection('team').doc(data.partnerCode)
            const snap = await ref.get()
            const teamData = snap.data()
            if (teamData && teamData.assignedStoreOrderNotificationNumber) {
                const number = teamData.assignedStoreOrderNotificationNumber
                const msg = `Product Order #: ${
                    event.params.storeOrderId
                }, Total: ${data.productPrice * data.productQuantity}, From:  ${
                    data.formData.firstName
                } ${data.formData.lastName} ${data.formData.phone}`

                const config: AxiosRequestConfig<any> = {
                    method: 'post',
                    url: `https://api.semaphore.co/api/v4/messages`,
                    headers: {
                        Accept: 'text/html',
                        'Content-Type': 'application/json',
                    },
                    data: {
                        apikey: '2f24511665232d41a7e9f183bc466f15',
                        number,
                        message: msg,
                    },
                }

                return axios(config)
                    .then(async function (response) {
                        logger.log('Success')
                        logger.log(response.data)
                        await db.collection('textMessages').add({
                            ...response.data,
                            partnerCode: data.partnerCode,
                            creation: moment().unix(),
                            modified: moment().unix(),
                            orderId: event.params.storeOrderId,
                        })
                    })
                    .catch(function (error: any) {
                        logger.log('Error sending text')
                        logger.log(error)
                    })
            }
        }
        return null
    }
)

const calculateExpenseMetricOnUpdate = onDocumentUpdated(
    '/expense/{documentId}',
    async (event: any) => {
        const beforeData = event.data.before.data()
        const afterData = event.data.after.data()
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const previousMonth = moment
            .unix(beforeData.requestDate)
            .format('MMM-YYYY')
        const previousAmount = beforeData.amount
        const previousCategory = beforeData.category
        const previousName =
            beforeData.type === 'payable' ? 'totalExpense' : 'totalCollection'

        const afterMonth = moment
            .unix(beforeData.requestDate)
            .format('MMM-YYYY')
        const afterAmount = afterData.amount
        const afterCategory = afterData.category
        const afterName =
            afterData.type === 'payable' ? 'totalExpense' : 'totalCollection'

        const newAmount = event.data.after.data().amount
        const prevAmount = beforeData.amount
        const name =
            beforeData.type === 'payable' ? 'totalExpense' : 'totalCollection'
        const changes = compareObjects(
            beforeData,
            afterData,
            'Finance',
            event.params.documentId
        )
        await db.collection('notifications').add(changes)
        return db
            .collection('team')
            .doc(event.data.after.data().partnerCode)
            .update({
                [`financialPerformance.${name}`]: FieldValue.increment(
                    newAmount - prevAmount
                ),
                [`summary.${previousMonth}.${previousCategory}`]:
                    FieldValue.increment(-previousAmount),
                [`summary.${previousMonth}.${previousName}`]:
                    FieldValue.increment(-previousAmount),

                [`summary.${afterMonth}.${afterCategory}`]:
                    FieldValue.increment(afterAmount),
                [`summary.${afterMonth}.${afterName}`]:
                    FieldValue.increment(afterAmount),
            })
    }
)
export { calculateExpenseMetricOnUpdate as calculateexpensemetriconupdate }

const calculateExpenseMetricOnDelete = onDocumentDeleted(
    '/expense/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const data = event.data.data()
        const amount = data.amount
        const monthly = moment.unix(data.requestDate).format('MMM-YYYY')
        const name =
            data.type === 'payable' ? 'totalExpense' : 'totalCollection'
        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.${name}`]: FieldValue.increment(
                    -data.amount
                ),
                [`summary.${monthly}.${data.category}`]: FieldValue.increment(
                    -amount
                ),
                [`summary.${monthly}.${name}`]: FieldValue.increment(-amount),
            })
    }
)
export { calculateExpenseMetricOnDelete as calculateexpensemetricondelete }

// exports.calculatetripmetrics = onDocumentCreated(
//     '/trips/{documentId}',
//     async (event: any) => {
//         // Grab the current value of what was written to Firestore.
//         // const monthOfLoan = moment.unix(data.creation).format('MMMM')
//         // const yearOfLoan = moment.unix(data.creation).format('YYYY')
//         const afterTripData = event.data.data()
//         const prevVehicleId = afterTripData.vehicleId
//         const tripId = event.params.documentId
//         if (afterTripData.status === 'done' && !afterTripData.tallied) {
//             const driverId = afterTripData.driverId
//             if (driverId) {
//                 // const driverSnap = await db.collection('personnel').doc(driverId).get()
//                 const driverData = afterTripData.driver
//                 if (driverData) {
//                     const driverTimeLog = {
//                         timeIn: afterTripData.shiftStartTime,
//                         timeOut: afterTripData.shiftEndTime,
//                         date: '',
//                         rfid: driverData.rfid || '',
//                         employeeId: driverData.id,
//                         vehicleId: prevVehicleId,
//                         tripId,
//                         status: 'pending',
//                         creation: moment().unix(),
//                         modified: moment().unix(),
//                         partnerCode: afterTripData.partnerCode,
//                         incentives: afterTripData.dailyQuotaIncentives / 2,
//                         salary: afterTripData.driverSalary,
//                         trip: afterTripData,
//                         employeeRole: 'driver',
//                         dispatchingCost: afterTripData.dispatchingCost,
//                         allowance: afterTripData.driverAllowance,
//                     }
//                     await db.collection('attendance').add(driverTimeLog)
//                     await db
//                         .collection('personnel')
//                         .doc(driverId)
//                         .update({
//                             timeInOfTheDay: 0,
//                             timeOutOfTheDay: 0,
//                             currentAttendanceId: '',
//                             salaryBalance: FieldValue.increment(
//                                 driverTimeLog.salary + driverTimeLog.incentives
//                             ),
//                             totalDispatchingCost: FieldValue.increment(
//                                 afterTripData.dispatchingCost
//                             ),
//                         })
//                 }
//             }
//             const assistantId = afterTripData.assistantId
//             if (assistantId) {
//                 const assistantData = afterTripData.assistant
//                 if (assistantData) {
//                     const assistantTimeLog = {
//                         timeIn: assistantData.timeInOfTheDay,
//                         timeOut: assistantData.timeOutOfTheDay,
//                         rfid: assistantData.rfid || '',
//                         date: assistantData.currentAttendanceId,
//                         employeeId: assistantData.id,
//                         vehicleId: prevVehicleId,
//                         tripId,
//                         status: 'pending',
//                         creation: moment().unix(),
//                         modified: moment().unix(),
//                         partnerCode: afterTripData.partnerCode,
//                         incentives: afterTripData.dailyQuotaIncentives / 2,
//                         salary: afterTripData.assistantSalary || 0,
//                         employeeRole: 'assistant',
//                         trip: afterTripData,
//                         dispatchingCost: afterTripData.dispatchingCost,
//                         allowance: afterTripData.assistantAllowance,
//                     }

//                     await db.collection('attendance').add(assistantTimeLog)
//                     await db
//                         .collection('personnel')
//                         .doc(assistantId)
//                         .update({
//                             timeInOfTheDay: 0,
//                             timeOutOfTheDay: 0,
//                             currentAttendanceId: '',
//                             salaryBalance: FieldValue.increment(
//                                 assistantTimeLog.salary +
//                                     assistantTimeLog.incentives
//                             ),
//                             totalDispatchingCost: FieldValue.increment(
//                                 afterTripData.dispatchingCost
//                             ),
//                         })
//                 }
//             }
//             try {
//                 await db
//                     .collection('team')
//                     .doc(afterTripData.partnerCode)
//                     .update({
//                         [`transportPerformance.totalRevenue`]:
//                             FieldValue.increment(afterTripData.totalRevenue),
//                         [`transportPerformance.totalCashCollected`]:
//                             FieldValue.increment(afterTripData.cashCollected),
//                         [`transportPerformance.totalCardRevenue`]:
//                             FieldValue.increment(
//                                 afterTripData.totalRevenue -
//                                     afterTripData.cashCollected
//                             ),
//                         [`transportPerformance.totalQuotaIncentives`]:
//                             FieldValue.increment(
//                                 afterTripData.dailyQuotaIncentives
//                             ),

//                         [`transportPerformance.totalDriverSalary`]:
//                             FieldValue.increment(
//                                 afterTripData.driverSalary || 0
//                             ),

//                         [`transportPerformance.totalAssistantSalary`]:
//                             FieldValue.increment(
//                                 afterTripData.assistantSalary || 0
//                             ),
//                         [`transportPerformance.totalGasConsumed`]:
//                             FieldValue.increment(
//                                 afterTripData.totalGasConsumed || 0
//                             ),
//                         [`transportPerformance.totalExpense`]:
//                             FieldValue.increment(afterTripData.totalExpenses),
//                         [`transportPerformance.totalShiftSchedule`]:

//                             FieldValue.increment(1),
//                         [`transportPerformance.totalDispatchingCost`]:
//                             FieldValue.increment(afterTripData.dispatchingCost),
//                         [`transportPerformance.totalDriverAssistantAllowance`]:
//                             FieldValue.increment(afterTripData.driverAllowance + afterTripData.assistantAllowance),
//                     })
//                 await db
//                     .collection('vehicles')
//                     .doc(prevVehicleId)
//                     .update({
//                         totalRevenue: FieldValue.increment(
//                             afterTripData.totalRevenue
//                         ),
//                         totalCashCollected: FieldValue.increment(
//                             afterTripData.cashCollected
//                         ),
//                         totalCardRevenue: FieldValue.increment(
//                             afterTripData.totalRevenue -
//                                 afterTripData.cashCollected
//                         ),
//                         totalQuotaIncentives: FieldValue.increment(
//                             afterTripData.dailyQuotaIncentives
//                         ),

//                         totalDriverSalary: FieldValue.increment(
//                             afterTripData.driverSalary || 0
//                         ),

//                         totalAssistantSalary: FieldValue.increment(
//                             afterTripData.assistantSalary || 0
//                         ),
//                         totalGasConsumed: FieldValue.increment(
//                             afterTripData.totalGasConsumed || 0
//                         ),
//                         totalExpenses: FieldValue.increment(
//                             afterTripData.totalExpenses
//                         ),
//                         totalDispatchingCost: FieldValue.increment(
//                             afterTripData.dispatchingCost || 0
//                         ),
//                         totalShift: FieldValue.increment(1),
//                         totalDriverAssistantAllowance: FieldValue.increment(afterTripData.driverAllowance + afterTripData.assistantAllowance),

//                     })
//             } catch (err) {
//                 logger.log(err)
//             }
//             return event.data.ref.update({
//                 tallied: true,
//             })
//         }
//     }
// )

const calculateLoanMetric = onDocumentCreated(
    '/loans/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const data = event.data.data()
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const amount = data.amount
        const amortizationData = data.amortization || {}

        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                totalRemainingBalance: FieldValue.increment(
                    data.remainingBalance
                ),
                overallLoan: FieldValue.increment(amount),
                overallUnpaidInterest: FieldValue.increment(
                    amortizationData.totalInterest
                ),
            })

        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.remainingBalance`]: FieldValue.increment(
                    data.remainingBalance
                ),
                [`financialPerformance.overallLoan`]:
                    FieldValue.increment(amount),
                [`financialPerformance.overallUnpaidInterest`]:
                    FieldValue.increment(amortizationData.totalInterest),
            })
    }
)
export { calculateLoanMetric as calculateloanmetric }

const calculateLoanMetricOnUpdate = onDocumentUpdated(
    '/loans/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const afterData = event.data.after.data()
        const beforeData = event.data.before.data()

        if (afterData.isRemoved) {
            // const paymentIds = afterData.payments
            // const promises = paymentIds.map(async (id: string) => {
            //     if (typeof id === 'string') {
            //         const paymentRef = db.collection("loans").doc(event.data.after.id).collection('payments').doc(id)
            //         await paymentRef.delete()
            //     }
            // })
            // await Promise.all(promises)

            const amortizationData = afterData.amortization || {
                totalInterest: 0,
            }
            const remainingInterest =
                amortizationData.totalInterest - afterData.totalInterestPaid
            const totalPaymentsMade =
                afterData.totalInterestPaid + afterData.totalPrincipalPaid
            // update member metrics
            await db
                .collection('team')
                .doc(afterData.partnerCode)
                .collection('members')
                .doc(afterData.memberId)
                .update({
                    totalRemainingBalance: FieldValue.increment(
                        -afterData.remainingBalance
                    ),
                    totalIncomeContribution: FieldValue.increment(
                        -afterData.totalInterestPaid
                    ),
                    overallUnpaidInterest: FieldValue.increment(
                        -remainingInterest
                    ),
                    overallLoan: FieldValue.increment(-afterData.amount),
                })
            return db
                .collection('team')
                .doc(afterData.partnerCode)
                .update({
                    [`financialPerformance.remainingBalance`]:
                        FieldValue.increment(-afterData.remainingBalance),
                    [`financialPerformance.overallLoan`]: FieldValue.increment(
                        -afterData.amount
                    ),
                    [`financialPerformance.overallUnpaidInterest`]:
                        FieldValue.increment(-remainingInterest),
                    [`financialPerformance.overallIncome`]:
                        FieldValue.increment(-afterData.totalInterestPaid),
                    [`financialPerformance.totalPaymentsReceived`]:
                        FieldValue.increment(-totalPaymentsMade),
                    [`financialPerformance.overallPrincipal`]:
                        FieldValue.increment(-afterData.totalPrincipalPaid),
                })
        }
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const amount = afterData.amount - beforeData.amount
        const remainingBalance =
            afterData.remainingBalance - beforeData.remainingBalance
        const totalInterest =
            afterData.amortization.totalInterest -
            beforeData.amortization.totalInterest

        if (afterData.amount !== beforeData.amount) {
            // await db
            //     .collection("team").doc(beforeData.partnerCode).collection("members").doc(beforeData.memberId).update({
            //         remainingBalance: FieldValue.increment(remainingBalance),
            //         overallLoan: FieldValue.increment(amount),
            //         overallUnpaidInterest: FieldValue.increment(totalInterest),
            //     })
            return db
                .collection('team')
                .doc(afterData.partnerCode)
                .update({
                    [`financialPerformance.remainingBalance`]:
                        FieldValue.increment(remainingBalance),
                    [`financialPerformance.overallLoan`]:
                        FieldValue.increment(amount),
                    [`financialPerformance.overallUnpaidInterest`]:
                        FieldValue.increment(totalInterest),
                })
        }
        return null
    }
)
export { calculateLoanMetricOnUpdate as calculateloanmetriconupdate }

const calculateLoanMetricOnDelete = onDocumentDeleted(
    '/loans/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const data = event.data.data()
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const amount = data.amount
        const amortizationData = data.amortization || {}
        const remainingInterest =
            amortizationData.totalInterest - data.totalInterestPaid

        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                totalRemainingBalance: FieldValue.increment(
                    -data.remainingBalance
                ),
                totalIncomeContribution: FieldValue.increment(
                    -data.totalInterestPaid
                ),
                overallUnpaidInterest: FieldValue.increment(-remainingInterest),
                overallLoan: FieldValue.increment(-amount),
            })

        const totalPaymentsMade =
            data.totalInterestPaid + data.totalPrincipalPaid

        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.remainingBalance`]: FieldValue.increment(
                    -data.remainingBalance
                ),
                [`financialPerformance.overallLoan`]: FieldValue.increment(
                    -amount
                ),
                [`financialPerformance.overallUnpaidInterest`]:
                    FieldValue.increment(-remainingInterest),
                [`financialPerformance.overallIncome`]: FieldValue.increment(
                    -data.totalInterestPaid
                ),
                [`financialPerformance.totalPaymentsReceived`]:
                    FieldValue.increment(-totalPaymentsMade),
                [`financialPerformance.overallPrincipal`]: FieldValue.increment(
                    -data.totalPrincipalPaid
                ),
            })
    }
)
export { calculateLoanMetricOnDelete as calculateloanmetricondelete }

const calculateLoanPayment = onDocumentCreated(
    '/loans/{documentId}/payments/{paymentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const data = event.data.data()
        // const monthOfPayment = moment.unix(data.creation).format('MMMM')
        const amount = data.amountPaid
        // totalPaymentsReceived
        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                totalIncomeContribution: FieldValue.increment(data.interest),
                totalRemainingBalance: FieldValue.increment(-data.principal),
                overallUnpaidInterest: FieldValue.increment(-data.interest),
            })
        await db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.totalPaymentsReceived`]:
                    FieldValue.increment(amount),
                [`financialPerformance.overallIncome`]: FieldValue.increment(
                    data.interest
                ),
                [`financialPerformance.overallPrincipal`]: FieldValue.increment(
                    data.principal
                ),
                [`financialPerformance.remainingBalance`]: FieldValue.increment(
                    -data.principal
                ),
                [`financialPerformance.overallUnpaidInterest`]:
                    FieldValue.increment(-data.interest),
            })
        return db
            .collection('loans')
            .doc(data.loanId)
            .update({
                numberOfPaymentsMade: FieldValue.increment(1),
                remainingBalance: FieldValue.increment(-data.principal),
                totalInterestPaid: FieldValue.increment(data.interest),
                totalPrincipalPaid: FieldValue.increment(data.principal),
                unpaidInterest: FieldValue.increment(-data.interest),
                lastPaymentDate: data.paymentDate,
            })
    }
)
export { calculateLoanPayment as calculateloanpayment }

const calculateLoanPaymentOnUpdate = onDocumentUpdated(
    '/loans/{documentId}/payments/{paymentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const prevData = event.data.before.data()
        const newData = event.data.after.data()
        const amount = newData.amountPaid - prevData.amountPaid
        const principal = newData.principal - prevData.principal
        const interest = newData.interest - prevData.interest
        if (newData.amountPaid !== prevData.amountPaid) {
            await db
                .collection('team')
                .doc(prevData.partnerCode)
                .collection('members')
                .doc(prevData.memberId)
                .update({
                    totalIncomeContribution: FieldValue.increment(interest),
                    totalRemainingBalance: FieldValue.increment(-principal),
                    overallUnpaidInterest: FieldValue.increment(interest),
                })
            await db
                .collection('team')
                .doc(prevData.partnerCode)
                .update({
                    [`financialPerformance.totalPaymentsReceived`]:
                        FieldValue.increment(amount),
                    [`financialPerformance.overallIncome`]:
                        FieldValue.increment(interest),
                    [`financialPerformance.overallPrincipal`]:
                        FieldValue.increment(principal),
                    [`financialPerformance.remainingBalance`]:
                        FieldValue.increment(-principal),
                    [`financialPerformance.overallUnpaidInterest`]:
                        FieldValue.increment(-interest),
                })
            return db
                .collection('loans')
                .doc(prevData.loanId)
                .update({
                    remainingBalance: FieldValue.increment(-principal),
                    totalInterestPaid: FieldValue.increment(interest),
                    totalPrincipalPaid: FieldValue.increment(principal),
                })
        }

        return null
    }
)
export { calculateLoanPaymentOnUpdate as calculateloanpaymentonupdate }

const calculateLoanPaymentMetricOnDelete = onDocumentDeleted(
    '/loans/{documentId}/payments/{paymentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const data = event.data.data()
        const amount = -data.amountPaid
        const principal = -data.principal
        const interest = -data.interest
        // const amount = newData.amount - prevData.amount

        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                [`totalIncomeContribution`]: FieldValue.increment(interest),
                [`totalRemainingBalance`]: FieldValue.increment(-principal),
                overallUnpaidInterest: FieldValue.increment(-interest),
            })

        await db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.totalPaymentsReceived`]:
                    FieldValue.increment(amount),
                [`financialPerformance.overallIncome`]:
                    FieldValue.increment(interest),
                [`financialPerformance.overallPrincipal`]:
                    FieldValue.increment(principal),
                [`financialPerformance.remainingBalance`]: FieldValue.increment(
                    -principal
                ),
                [`financialPerformance.overallUnpaidInterest`]:
                    FieldValue.increment(-interest),
            })
        return db
            .collection('loans')
            .doc(data.loanId)
            .update({
                remainingBalance: FieldValue.increment(-principal),
                totalInterestPaid: FieldValue.increment(interest),
                totalPrincipalPaid: FieldValue.increment(principal),
                numberOfPaymentsMade: FieldValue.increment(-1),
                lastPaymentDate: data.previousPaymentDate,
                unpaidInterest: FieldValue.increment(-interest),
            })
    }
)
export { calculateLoanPaymentMetricOnDelete as calculateloanpaymentmetricondelete }

const calculateShareMetric = onDocumentCreated(
    '/shares/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        const data = event.data.data()
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        logger.info('Adding share', data)
        const amount = data.amount
        const typeOfShare =
            data.type === 'common' ? 'memberShares' : 'memberPreferredShares'
        if (data.memberId) {
            await db
                .collection('team')
                .doc(data.partnerCode)
                .collection('members')
                .doc(data.memberId)
                .update({
                    [typeOfShare]: FieldValue.increment(amount),
                })
        }
        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.${typeOfShare}`]:
                    FieldValue.increment(amount),
            })
    }
)
export { calculateShareMetric as calculatesharemetric }

const calculateShareMetricOnUpdate = onDocumentUpdated(
    '/shares/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const newAmount = event.data.after.data().amount
        const prevAmount = event.data.before.data().amount
        const afterData = event.data.after.data()
        const beforeData = event.data.before.data()

        const changes = compareObjects(
            beforeData,
            afterData,
            'Shares Account',
            event.params.documentId
        )
        await db.collection('notifications').add(changes)

        const beforeTypeOfShare =
            event.data.before.data().type === 'common'
                ? 'memberShares'
                : 'memberPreferredShares'
        if (beforeData.memberId) {
            await db
                .collection('team')
                .doc(beforeData.partnerCode)
                .collection('members')
                .doc(beforeData.memberId)
                .update({
                    [beforeTypeOfShare]: FieldValue.increment(
                        newAmount - prevAmount
                    ),
                })
        }
        if (newAmount !== prevAmount) {
            return db
                .collection('team')
                .doc(event.data.after.data().partnerCode)
                .update({
                    [`financialPerformance.${beforeTypeOfShare}`]:
                        FieldValue.increment(newAmount - prevAmount),
                })
        }
        return null
    }
)
export { calculateShareMetricOnUpdate as calculatesharemetriconupdate }

const calculateShareMetricOnDelete = onDocumentDeleted(
    '/shares/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const data = event.data.data()
        const typeOfShare =
            data.type === 'common' ? 'memberShares' : 'memberPreferredShares'

        if (data.memberId) {
            await db
                .collection('team')
                .doc(data.partnerCode)
                .collection('members')
                .doc(data.memberId)
                .update({
                    [typeOfShare]: FieldValue.increment(-data.amount),
                })
        }
        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`financialPerformance.${typeOfShare}`]: FieldValue.increment(
                    -data.amount
                ),
            })
    }
)
export { calculateShareMetricOnDelete as calculatesharemetricondelete }

exports.countnumberofpersonnel = onDocumentCreated(
    '/personnel/{documentId}',
    async (event: any) => {
        const personnelData = event.data.data()
        const id = event.params.documentId
        logger.info('Employee creation', personnelData)
        const { displayName, email, partnerCode } = personnelData
        const password = partnerCode.toUpperCase() + moment().format('YYYY')
        logger.info('Employee creation', personnelData, `${password}`)
        try {
            await auth.createUser({
                uid: id,
                email,
                password: `${password}`,
                displayName,
                emailVerified: true,
            })
            const userData = {
                ...personnelData,
                status: 'accepted',
                dateAccepted: moment().unix(),
                isRemoved: false,
                name: personnelData.displayName,
            }
            await db.collection('users').doc(id).set(userData, {
                merge: true,
            })
        } catch (err) {
            logger.info('Error creating user on personnel creation', err)
        }
        return db
            .collection('team')
            .doc(personnelData.partnerCode)
            .update({
                totalPersonnel: FieldValue.increment(1),
            })
    }
)

exports.countnumberofpersonnelondelete = onDocumentDeleted(
    '/personnel/{documentId}',
    async (event: any) => {
        return db
            .collection('team')
            .doc(event.data.data().partnerCode)
            .update({
                totalPersonnel: FieldValue.increment(-1),
            })
    }
)

exports.onpersonnelupdate = onDocumentUpdated(
    '/personnel/{documentId}',
    async (event: any) => {
        const afterData = event.data.after.data()
        const beforeData = event.data.before.data()

        if (afterData.isRemoved) {
            return db
                .collection('team')
                .doc(event.data.data().partnerCode)
                .update({
                    totalPersonnel: FieldValue.increment(-1),
                })
        }

        const changes = compareObjects(
            beforeData,
            afterData,
            'Employee',
            event.params.documentId
        )
        return db.collection('notifications').add(changes)
    }
)

exports.oncreatemember = onDocumentCreated(
    '/members/{documentId}',
    async (event: any) => {
        const memberData = event.data.data()
        const id = event.params.documentId
        logger.info('Member creation', memberData)
        const { displayName, email, partnerCode } = memberData
        const password = partnerCode.toUpperCase() + moment().format('YYYY')
        logger.info('Member creation', memberData, `${password}`)
        try {
            await auth.createUser({
                uid: id,
                email,
                password: `${password}`,
                displayName,
                emailVerified: true,
            })
            await db.collection('users').doc(id).set(memberData, {
                merge: true,
            })
        } catch (err) {
            logger.info('Error creating user on personnel creation', err)
        }
        return db
            .collection('team')
            .doc(memberData.partnerCode)
            .update({
                totalMembers: FieldValue.increment(1),
            })
    }
)

exports.onupdatemembers = onDocumentUpdated(
    '/members/{documentId}',
    async (event: any) => {
        const afterData = event.data.after.data()
        const beforeData = event.data.before.data()

        if (afterData.isRemoved) {
            await db
                .collection('team')
                .doc(event.data.data().partnerCode)
                .update({
                    totalMembers: FieldValue.increment(-1),
                })
        }

        const changes = compareObjects(
            beforeData,
            afterData,
            'Employee',
            event.params.documentId
        )
        return db.collection('notifications').add(changes)
    }
)

const calculateSavingsMetrics = onDocumentCreated(
    '/savings/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const data = event.data.data()

        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                currentSavingsBalance: FieldValue.increment(
                    data.openingBalance
                ),
                // overallWithdrawals: FieldValue.increment(),
                // overallDeposits: FieldValue.increment(),
            })
        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`bankingPerformance.totalAccounts`]: FieldValue.increment(1),
                [`bankingPerformance.totalDeposits`]: FieldValue.increment(
                    data.currentBalance
                ),
            })
    }
)
export { calculateSavingsMetrics as calculatesavingsmetrics }

const calculateSavingsMetricsOnDelete = onDocumentDeleted(
    '/savings/{savingsId}/deposits/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const data = event.data.data()

        let amount = 0
        const deposit = data.transactionType === 'deposit' ? data.amount : 0
        const withdrawal =
            data.transactionType === 'withdrawal' ? data.amount : 0
        if (
            data.transactionType === 'withdrawal' ||
            data.transactionType === 'fee'
        ) {
            amount = -data.amount
        } else {
            amount = data.amount
        }

        const savingsRef = db.collection('savings').doc(event.params.savingsId)
        await savingsRef.update({
            totalDeposits: FieldValue.increment(-deposit),
            currentBalance: FieldValue.increment(-amount),
            totalWithdrawals: FieldValue.increment(-withdrawal),
        })

        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                overallWithdrawals: FieldValue.increment(-withdrawal),
                currentSavingsBalance: FieldValue.increment(-amount),
                overallDeposits: FieldValue.increment(-deposit),
            })
        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`bankingPerformance.totalDeposits`]:
                    FieldValue.increment(deposit),
                [`bankingPerformance.totalWithdrawals`]:
                    FieldValue.increment(withdrawal),
            })
    }
)
export { calculateSavingsMetricsOnDelete as calculatesavingsmetricsondelete }
const calculateSavingsMetricsOnDepositCreated = onDocumentCreated(
    '/savings/{savingsId}/deposits/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const data = event.data.data()

        let amount = 0
        const deposit = data.transactionType === 'deposit' ? data.amount : 0
        const withdrawal =
            data.transactionType === 'withdrawal' ? data.amount : 0
        if (
            data.transactionType === 'withdrawal' ||
            data.transactionType === 'fee'
        ) {
            amount = -data.amount
        } else {
            amount = data.amount
        }
        const savingsRef = db.collection('savings').doc(event.params.savingsId)
        await savingsRef.update({
            totalDeposits: FieldValue.increment(deposit),
            currentBalance: FieldValue.increment(amount),
            totalWithdrawals: FieldValue.increment(withdrawal),
        })

        await db
            .collection('team')
            .doc(data.partnerCode)
            .collection('members')
            .doc(data.memberId)
            .update({
                overallWithdrawals: FieldValue.increment(withdrawal),
                currentSavingsBalance: FieldValue.increment(amount),
                overallDeposits: FieldValue.increment(deposit),
            })
        return db
            .collection('team')
            .doc(data.partnerCode)
            .update({
                [`bankingPerformance.totalDeposits`]:
                    FieldValue.increment(deposit),
                [`bankingPerformance.totalWithdrawals`]:
                    FieldValue.increment(withdrawal),
            })
    }
)
export { calculateSavingsMetricsOnDepositCreated as calculatesavingsmetricsondepositcreated }
// function getPayrollStartDate(date: any) {
//     const payrollStartDay = 10; // Payroll starts on the 10th day of the month
//     return moment(date).startOf("month").add(payrollStartDay - 1, "days");
//   }

//   // Helper function to calculate the payroll end date for a given payroll start date
//   function getPayrollEndDate(payrollStartDate: any) {
//     return moment(payrollStartDate).add(1, "month").subtract(1, "days");
// }
// function getSalaryReleaseDate(month: number, day: number) {
//     const releaseDate = moment().month(month).date(day)

//     // If the release date falls on a weekend (Saturday or Sunday), move it to the nearest Friday
//     if (releaseDate.isoWeekday() === 6) {
//         return releaseDate.subtract(1, 'days')
//     } else if (releaseDate.isoWeekday() === 7) {
//         return releaseDate.subtract(2, 'days')
//     }

//     return releaseDate
// }

// function calculateTotalPayrollAmount(
//     total: number,
//     hourlyRate: number
// ): number {
//     return total * hourlyRate
// }
// Helper function to calculate the total working hours for a trip
// function calculateTotalWorkingHours(trip: any) {
//     const timeIn = moment(trip.timeIn, 'h:mm A')
//     const timeOut = moment(trip.timeOut, 'h:mm A')
//     const startOvertime = moment(trip.startOvertime, 'h:mm A')
//     const endOvertime = moment(trip.endOvertime, 'h:mm A')

//     // Calculate regular working hours
//     const regularWorkingHours = timeOut.diff(timeIn, 'hours', true)

//     // Calculate overtime hours if applicable
//     let overtimeHours = 0
//     if (endOvertime.isAfter(startOvertime)) {
//         overtimeHours = endOvertime.diff(startOvertime, 'hours', true)
//     }

//     // Total working hours will be the sum of regular working hours and overtime hours
//     const totalWorkingHours = regularWorkingHours + overtimeHours

//     return totalWorkingHours
// }

// function calculateDeductions(monthlyIncome: number) {
//     const deductions: any = {}

//     // PhilHealth
//     const philHealthEmployee = monthlyIncome * 0.045
//     const philHealthEmployer = monthlyIncome * 0.045
//     deductions.philHealth = {
//         employee: philHealthEmployee,
//         employer: philHealthEmployer,
//     }

//     // SSS
//     let sssEmployee = 0
//     let sssEmployer = 0

//     if (monthlyIncome < 20000) {
//         sssEmployee = monthlyIncome * 0.045
//         sssEmployer = monthlyIncome * 0.095
//     } else {
//         sssEmployer = 1900
//         sssEmployee = 900
//     }
//     deductions.sss = {
//         employee: sssEmployee,
//         employer: sssEmployer,
//     }

//     // Pag Ibig
//     const pagIbigEmployee = 100
//     const pagIbigEmployer = 100
//     deductions.pagIbig = {
//         employee: pagIbigEmployee,
//         employer: pagIbigEmployer,
//     }

//     return deductions
// }
// Cloud Function to generate payroll list for each payroll period
// const generatePayrollList = onSchedule('0 18 10,25 * *', async () => {
//     const releaseDate = moment().hours(0).minutes(0).seconds(0).milliseconds(0)
//     const is15th = releaseDate.get('date') === 15
//     const cutOffDate = releaseDate.clone().subtract(5, 'days')

//     let startCutOffDate: any = undefined
//     if (is15th) {
//         startCutOffDate = releaseDate.clone().subtract(1, 'month').set('D', 26)
//     } else {
//         startCutOffDate = releaseDate.clone().set('D', 11)
//     }
//     // Query the shifts collection for relevant shift data
//     const personnelQ = db
//         .collection('personnel')
//         .where('status', '==', 'active')

//     const personnelQSnapshot = await personnelQ.get()

//     const personnelPayslipObj: any = {}
//     const totalPayrollAmountObj: any = {}
//     const pq = personnelQSnapshot.docs.map(async (personnelSnap: any) => {
//         try {
//             const employee = personnelSnap.data()
//             if (!personnelPayslipObj[employee.partnerCode]) {
//                 personnelPayslipObj[employee.partnerCode] = []
//             }

//             if (!totalPayrollAmountObj[employee.partnerCode]) {
//                 totalPayrollAmountObj[employee.partnerCode] = 0
//             }
//             const employeeAttendanceQ = db
//                 .collection('attendance')
//                 .where('employeeId', '==', personnelSnap.id)
//                 .where('timeIn', '>=', startCutOffDate.unix())
//                 .where('timeIn', '<=', cutOffDate.unix())

//             const personnelQSnapshot = await employeeAttendanceQ.get()

//             const attendanceLogs: any[] = []
//             let totalEmployeeHours = 0
//             // const payrollObj: any = {}
//             const dates: string[] = []

//             personnelQSnapshot.forEach((snap: any) => {
//                 const attendanceData = snap.data()
//                 const date = moment
//                     .unix(attendanceData.timeIn)
//                     .format('MM-DD-YYYY')
//                 if (!dates.includes(date)) {
//                     dates.push(date)
//                 }
//                 // const results = calculateNetPay(attendanceData.timeIn, attendanceData.timeOut, employee.hourlyRate, 8)
//                 const attendanceEntry = {
//                     attendanceId: snap.id,
//                     date,
//                     hours: calculateTotalWorkingHours(attendanceData),
//                 }
//                 totalEmployeeHours += attendanceEntry.hours
//                 attendanceLogs.push(attendanceEntry)
//             })
//             // const numberOfDays = dates.length
//             // const result = calculateNetPay(numberOfDays, employee.hourlyRate, is15th)
//             const totalEmployeePay = employee.monthlySalary / 2

//             const deductions = calculateDeductions(employee.monthlySalary)
//             const pagIbigDeductions = is15th
//                 ? deductions.pagIbig.employee
//                 : deductions.pagIbig.employer
//             const philHealthDeductions = is15th
//                 ? deductions.philHealth.employee
//                 : deductions.philHealth.employer
//             const sssDeductions = is15th
//                 ? deductions.sss.employee
//                 : deductions.sss.employer
//             const totalDeductions =
//                 pagIbigDeductions + philHealthDeductions + sssDeductions

//             const payslipObject = {
//                 totalHoursRendered: totalEmployeeHours,
//                 salaryReleaseDate: releaseDate.format('MM-DD-YYYY'),
//                 startCutOffDate: startCutOffDate.format('MM-DD-YYYY'),
//                 cutOffDate: cutOffDate.format('MM-DD-YYYY'),
//                 totalPayrollAmount: is15th
//                     ? totalEmployeePay - totalDeductions
//                     : totalEmployeePay,
//                 attendanceLogs,
//                 hourlyRate: employee.hourlyRate,
//                 employeeId: personnelSnap.id,
//                 incentives: 0,
//                 otherDeductions: 0,
//                 lateDeductions: 0,
//                 absentDeductions: 0,
//                 netPay: 0,
//                 totalDeductions: is15th ? totalDeductions : 0,
//                 totalEmployerLiabilities: is15th ? 0 : totalDeductions,
//                 philHealthDeductions,
//                 sssDeductions,
//                 pagIbigDeductions,
//                 grossPay: 0,
//                 partnerCode: employee.partnerCode,
//             }
//             totalPayrollAmountObj[employee.partnerCode] +=
//                 payslipObject.totalPayrollAmount
//             personnelPayslipObj[employee.partnerCode].push(payslipObject)
//         } catch (err) {
//             console.log(err)
//         }
//     })
//     await Promise.all(pq)

//     const keys = Object.keys(personnelPayslipObj)
//     const promised = keys.map(async (key) => {
//         const payrolEntry = {
//             salaryReleaseDate: releaseDate.unix(),
//             startCutOffDate: startCutOffDate.unix(),
//             cutOffDate: cutOffDate.unix(),
//             totalPayrollAmount: totalPayrollAmountObj[key],
//             status: 'pending',
//             payrollData: personnelPayslipObj[key],
//             partnerCode: key,
//             is15th,
//         }

//         const id =
//             releaseDate.format('MM-DD-YYYY') + '-' + payrolEntry.partnerCode
//         await db
//             .collection('payrolls')
//             .doc(id)
//             .set(
//                 {
//                     ...payrolEntry,
//                 },
//                 {
//                     merge: true,
//                 }
//             )
//     })
//     await Promise.all(promised)
// })
// export { generatePayrollList as generatepayrolllist }
// function calculateLoanMetrics(loan, payment: LoanPayment) {
//     const { amount, termMonths } = loan;
//     const { principal, interest, paymentDate } = payment;
//     const interestRate = loan.interest / 100;
//     // Calculate the updated metrics
//     const outstandingBalance = loan.outstandingBalance - principal;
//     const totalPaymentsReceived = loan.totalPaymentsReceived + principal;
//     const principalPaid = loan.principalPaid + principal;
//     const interestPaid = loan.interestPaid + interest;
//     const latePayments = paymentDate > loan.dueDate ? loan.latePayments + 1 : loan.latePayments;
//     const missedPayments = principal === 0 ? loan.missedPayments + 1 : loan.missedPayments;
//     const averagePaymentAmount = totalPaymentsReceived / (loan.latePayments + loan.missedPayments + 1);
//     const paymentFrequencyCompliance = (loan.totalPaymentsReceived + 1) / termMonths;
//     const delinquencyRate = (latePayments + missedPayments) / (loan.latePayments + loan.missedPayments + 1);
//     const loanStatus = outstandingBalance === 0 ? 'Paid Off' : 'Active';

//     // Return the updated loan object with calculated metrics
//     return {
//       ...loan,
//       outstandingBalance,
//       totalPaymentsReceived,
//       principalPaid,
//       interestPaid,
//       latePayments,
//       missedPayments,
//       averagePaymentAmount,
//       paymentFrequencyCompliance,
//       delinquencyRate,
//       loanStatus,
//     };
//   }

const releasePayslip = onDocumentUpdated(
    '/payrolls/{documentId}',
    async (event: any) => {
        // Grab the current value of what was written to Firestore.
        // const monthOfLoan = moment.unix(data.creation).format('MMMM')
        // const yearOfLoan = moment.unix(data.creation).format('YYYY')
        const payrollId = event.params.documentId
        const afterData = event.data.after.data()
        if (afterData.status === 'done') {
            const payroll = afterData
            const payrollData = payroll.data
            payrollData.forEach(async (employeePayslip: any) => {
                const { id: employeeId, ...payslip } = employeePayslip
                const employeeRef = db.collection('personnel').doc(employeeId)
                const payslipRef = db.collection('payslips')
                const net = employeePayslip.netPay

                await employeeRef.update({
                    salaryBalance: FieldValue.increment(net),
                })
                await payslipRef.add({
                    ...payslip,
                    employeeId,
                    end: payroll.end,
                    start: payroll.start,
                    creation: moment().unix(),
                    payrollId,
                    status: 'pending',
                })

                const attendanceLogs = employeePayslip.data
                attendanceLogs.forEach(async (attendance: any) => {
                    const attendanceId = attendance.attendanceId
                    const attRef = db.collection('attendance').doc(attendanceId)
                    await attRef.update({
                        paymentStatus: 'done',
                    })
                })
                // atten
            })
        }
    }
)
export { releasePayslip as releasepayslip }
