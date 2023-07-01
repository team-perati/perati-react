
const FieldValue = require('firebase-admin').firestore.FieldValue;
const { onDocumentCreated, onDocumentUpdated, onDocumentDeleted } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
// import * as logger from "firebase-functions/logger";

initializeApp();
const db = getFirestore()
// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });
exports.calculateExpense = onDocumentCreated("/expense/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfExpense = moment.unix(data.creation).format('MMMM')
    // const yearOfExpense = moment.unix(data.creation).format('YYYY')
    const expense = data.amount
    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.totalExpense`]: FieldValue.increment(expense),
        });
});

exports.calculateExpenseMetricOnUpdate = onDocumentUpdated("/expense/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const newAmount = event.data.after.data().amount
    const prevAmount = event.data.before.data().amount

    if (newAmount !== prevAmount) {
        return db
            .collection("team").doc(event.data.after.data().partnerCode)
            .update({
                [`financialPerformance.totalExpense`]: FieldValue.increment(newAmount - prevAmount),
            });
    }
});


exports.calculateExpenseMetricOnDelete = onDocumentDeleted("/expense/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const data = event.data.data()

    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.totalExpense`]: FieldValue.increment(-data.amount),
        });
});


exports.calculateLoanMetric = onDocumentCreated("/loans/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const amount = data.amount
    const amortizationData = data.amortization || {}

    await db
        .collection("team").doc(data.partnerCode).collection("members").doc(data.memberId).update({
            totalRemainingBalance: FieldValue.increment(data.remainingBalance),
            overallLoan: FieldValue.increment(amount),
            overallUnpaidInterest: FieldValue.increment(amortizationData.totalInterest),
        })

    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.remainingBalance`]: FieldValue.increment(data.remainingBalance),
            [`financialPerformance.overallLoan`]: FieldValue.increment(amount),
            [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(amortizationData.totalInterest),
        });
});

exports.calculateLoanMetricOnUpdate = onDocumentUpdated("/loans/{documentId}", async (event: any) => {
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
            totalInterest: 0
        }
        const remainingInterest = amortizationData.totalInterest - afterData.totalInterestPaid
        const totalPaymentsMade = afterData.totalInterestPaid + afterData.totalPrincipalPaid
        // update member metrics
        await db
            .collection("team").doc(afterData.partnerCode).collection("members").doc(afterData.memberId).update({
                totalRemainingBalance: FieldValue.increment(-afterData.remainingBalance),
                totalIncomeContribution: FieldValue.increment(-afterData.totalInterestPaid),
                overallUnpaidInterest: FieldValue.increment(-remainingInterest),
                overallLoan: FieldValue.increment(-afterData.amount),
            })
        return db
            .collection("team").doc(afterData.partnerCode)
            .update({
                [`financialPerformance.remainingBalance`]: FieldValue.increment(-afterData.remainingBalance),
                [`financialPerformance.overallLoan`]: FieldValue.increment(-afterData.amount),
                [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(-remainingInterest),
                [`financialPerformance.overallIncome`]: FieldValue.increment(-afterData.totalInterestPaid),
                [`financialPerformance.totalPaymentsReceived`]: FieldValue.increment(-totalPaymentsMade),
                [`financialPerformance.overallPrincipal`]: FieldValue.increment(-afterData.totalPrincipalPaid),
            });
    }
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const amount = afterData.amount - beforeData.amount
    const remainingBalance = afterData.remainingBalance - beforeData.remainingBalance
    const totalInterest = afterData.amortization.totalInterest - beforeData.amortization.totalInterest


    if (afterData.amount !== beforeData.amount) {

        // await db
        //     .collection("team").doc(beforeData.partnerCode).collection("members").doc(beforeData.memberId).update({
        //         remainingBalance: FieldValue.increment(remainingBalance),
        //         overallLoan: FieldValue.increment(amount),
        //         overallUnpaidInterest: FieldValue.increment(totalInterest),
        //     })
        return db
            .collection("team").doc(afterData.partnerCode)
            .update({
                [`financialPerformance.remainingBalance`]: FieldValue.increment(remainingBalance),
                [`financialPerformance.overallLoan`]: FieldValue.increment(amount),
                [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(totalInterest),
            });
    }
});

exports.calculateLoanMetricOnDelete = onDocumentDeleted("/loans/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const amount = data.amount
    const amortizationData = data.amortization || {}
    const remainingInterest = amortizationData.totalInterest - data.totalInterestPaid

    await db
        .collection("team").doc(data.partnerCode).collection("members").doc(data.memberId).update({
            totalRemainingBalance: FieldValue.increment(-data.remainingBalance),
            totalIncomeContribution: FieldValue.increment(-data.totalInterestPaid),
            overallUnpaidInterest: FieldValue.increment(-remainingInterest),
            overallLoan: FieldValue.increment(-amount),
        })

    const totalPaymentsMade = data.totalInterestPaid + data.totalPrincipalPaid

    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.remainingBalance`]: FieldValue.increment(-data.remainingBalance),
            [`financialPerformance.overallLoan`]: FieldValue.increment(-amount),
            [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(-remainingInterest),
            [`financialPerformance.overallIncome`]: FieldValue.increment(-data.totalInterestPaid),
            [`financialPerformance.totalPaymentsReceived`]: FieldValue.increment(-totalPaymentsMade),
            [`financialPerformance.overallPrincipal`]: FieldValue.increment(-data.totalPrincipalPaid),
        });
});


exports.calculateLoanPayment = onDocumentCreated("/loans/{documentId}/payments/{paymentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfPayment = moment.unix(data.creation).format('MMMM')
    const amount = data.amountPaid
    // totalPaymentsReceived 
    await db
        .collection("team").doc(data.partnerCode).collection("members").doc(data.memberId)
        .update({
            totalIncomeContribution: FieldValue.increment(data.interest),
            totalRemainingBalance: FieldValue.increment(-data.principal),
            overallUnpaidInterest: FieldValue.increment(-data.interest),
        })
    await db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.totalPaymentsReceived`]: FieldValue.increment(amount),
            [`financialPerformance.overallIncome`]: FieldValue.increment(data.interest),
            [`financialPerformance.overallPrincipal`]: FieldValue.increment(data.principal),
            [`financialPerformance.remainingBalance`]: FieldValue.increment(-data.principal),
            [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(-data.interest),
        })
    return db
        .collection("loans").doc(data.loanId)
        .update({
            numberOfPaymentsMade: FieldValue.increment(1),
            remainingBalance: FieldValue.increment(-data.principal),
            totalInterestPaid: FieldValue.increment(data.interest),
            totalPrincipalPaid: FieldValue.increment(data.principal),
            unpaidInterest: FieldValue.increment(-data.interest),
            lastPaymentDate: data.paymentDate
        });
});


exports.calculateLoanPaymentOnUpdate = onDocumentUpdated("/loans/{documentId}/payments/{paymentId}", async (event: any) => {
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
            .collection("team").doc(prevData.partnerCode).collection("members").doc(prevData.memberId)
            .update({
                totalIncomeContribution: FieldValue.increment(interest),
                totalRemainingBalance: FieldValue.increment(-principal),
                overallUnpaidInterest: FieldValue.increment(interest),
            })
        await db
            .collection("team").doc(prevData.partnerCode)
            .update({
                [`financialPerformance.totalPaymentsReceived`]: FieldValue.increment(amount),
                [`financialPerformance.overallIncome`]: FieldValue.increment(interest),
                [`financialPerformance.overallPrincipal`]: FieldValue.increment(principal),
                [`financialPerformance.remainingBalance`]: FieldValue.increment(-principal),
                [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(-interest),
            })
        return db
            .collection("loans").doc(prevData.loanId)
            .update({
                remainingBalance: FieldValue.increment(-principal),
                totalInterestPaid: FieldValue.increment(interest),
                totalPrincipalPaid: FieldValue.increment(principal),
            });
    }
});

exports.calculateLoanPaymentMetricOnDelete = onDocumentDeleted("/loans/{documentId}/payments/{paymentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const data = event.data.data()
    const amount = -data.amountPaid
    const principal = -data.principal
    const interest = -data.interest
    // const amount = newData.amount - prevData.amount

    await db
        .collection("team").doc(data.partnerCode).collection("members").doc(data.memberId)
        .update({
            [`totalIncomeContribution`]: FieldValue.increment(interest),
            [`totalRemainingBalance`]: FieldValue.increment(-principal),
            overallUnpaidInterest: FieldValue.increment(-interest),
        })

    await db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.totalPaymentsReceived`]: FieldValue.increment(amount),
            [`financialPerformance.overallIncome`]: FieldValue.increment(interest),
            [`financialPerformance.overallPrincipal`]: FieldValue.increment(principal),
            [`financialPerformance.remainingBalance`]: FieldValue.increment(-principal),
            [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(-interest),
        })
    return db
        .collection("loans").doc(data.loanId)
        .update({
            remainingBalance: FieldValue.increment(-principal),
            totalInterestPaid: FieldValue.increment(interest),
            totalPrincipalPaid: FieldValue.increment(principal),
            numberOfPaymentsMade: FieldValue.increment(-1),
            lastPaymentDate: data.previousPaymentDate,
            unpaidInterest: FieldValue.increment(-interest)
        });
});

exports.calculateShareMetric = onDocumentCreated("/shares/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const amount = data.amount
    const typeOfShare = data.type === 'common' ? 'memberShares' : 'memberPreferredShares'
    if (data.memberId) {
        await db.collection("team").doc(data.partnerCode).collection('members').doc(data.memberId).update({
            [typeOfShare]: FieldValue.increment(amount),
        })
    }
    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.${typeOfShare}`]: FieldValue.increment(amount),
        });
});

exports.calculateShareMetricOnUpdate = onDocumentUpdated("/shares/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const newAmount = event.data.after.data().amount
    const prevAmount = event.data.before.data().amount
    const beforeData = event.data.before.data()

    const beforeTypeOfShare = event.data.before.data().type === 'common' ? 'memberShares' : 'memberPreferredShares'
    if (beforeData.memberId) {
        await db.collection("team").doc(beforeData.partnerCode).collection('members').doc(beforeData.memberId).update({
            [beforeTypeOfShare]: FieldValue.increment(newAmount - prevAmount),
        })
    }
    if (newAmount !== prevAmount) {
        return db
            .collection("team").doc(event.data.after.data().partnerCode)
            .update({
                [`financialPerformance.${beforeTypeOfShare}`]: FieldValue.increment(newAmount - prevAmount),
            });
    }
});


exports.calculateShareMetricOnDelete = onDocumentDeleted("/shares/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const data = event.data.data()
    const typeOfShare = data.type === 'common' ? 'memberShares' : 'memberPreferredShares'

    if (data.memberId) {
        await db.collection("team").doc(data.partnerCode).collection('members').doc(data.memberId).update({
            [typeOfShare]: FieldValue.increment(-data.amount),
        })
    }
    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.${typeOfShare}`]: FieldValue.increment(-data.amount),
        });
});

exports.calculateSavingsMetrics = onDocumentCreated("/savings/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const data = event.data.data()

    await db.collection("team").doc(data.partnerCode).collection('members').doc(data.memberId).update({
        currentSavingsBalance: FieldValue.increment(data.openingBalance),
        // overallWithdrawals: FieldValue.increment(),
        // overallDeposits: FieldValue.increment(),
    })
    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`bankingPerformance.totalAccounts`]: FieldValue.increment(1),
            [`bankingPerformance.totalDeposits`]: FieldValue.increment(data.currentBalance),
        });
});



exports.calculateSavingsMetricsOnDelete = onDocumentDeleted("/savings/{savingsId}/deposits/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const data = event.data.data()

    let amount = 0
    const deposit = data.transactionType === "deposit" ? data.amount : 0
    const withdrawal = data.transactionType === "withdrawal" ? data.amount : 0
    if (data.transactionType === "withdrawal" || data.transactionType === "fee") {
        amount = -data.amount
    } else {
        amount = data.amount
    }


    const savingsRef = db.collection("savings").doc(event.params.savingsId)
    await savingsRef.update({
        totalDeposits: FieldValue.increment(-deposit),
        currentBalance: FieldValue.increment(-amount),
        totalWithdrawals: FieldValue.increment(-withdrawal),
    })


    await db.collection("team").doc(data.partnerCode).collection('members').doc(data.memberId).update({
        overallWithdrawals: FieldValue.increment(-withdrawal),
        currentSavingsBalance: FieldValue.increment(-amount),
        overallDeposits: FieldValue.increment(-deposit),
    })
    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`bankingPerformance.totalDeposits`]: FieldValue.increment(deposit),
            [`bankingPerformance.totalWithdrawals`]: FieldValue.increment(withdrawal),
        });
});
exports.calculateSavingsMetricsOnDepositCreated = onDocumentCreated("/savings/{savingsId}/deposits/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const data = event.data.data()

    let amount = 0
    const deposit = data.transactionType === "deposit" ? data.amount : 0
    const withdrawal = data.transactionType === "withdrawal" ? data.amount : 0
    if (data.transactionType === "withdrawal" || data.transactionType === "fee") {
        amount = -data.amount
    } else {
        amount = data.amount
    }
    const savingsRef = db.collection("savings").doc(event.params.savingsId)
    await savingsRef.update({
        totalDeposits: FieldValue.increment(deposit),
        currentBalance: FieldValue.increment(amount),
        totalWithdrawals: FieldValue.increment(withdrawal),
    })

    await db.collection("team").doc(data.partnerCode).collection('members').doc(data.memberId).update({
        overallWithdrawals: FieldValue.increment(withdrawal),
        currentSavingsBalance: FieldValue.increment(amount),
        overallDeposits: FieldValue.increment(deposit),
    })
    return db
        .collection("team").doc(data.partnerCode)
        .update({
            [`bankingPerformance.totalDeposits`]: FieldValue.increment(deposit),
            [`bankingPerformance.totalWithdrawals`]: FieldValue.increment(withdrawal),
        });
});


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