
const FieldValue = require('firebase-admin').firestore.FieldValue;
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
// const moment = require("moment");
// import * as logger from "firebase-functions/logger";

initializeApp();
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
    return getFirestore()
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.totalExpense`]: FieldValue.increment(expense),
        });
    // const original = event.data.data().original;

    // // Access the parameter `{documentId}` with `event.params`
    // logger.log("Uppercasing", event.params.documentId, original);

    // const uppercase = original.toUpperCase();

    // You must return a Promise when performing
    // asynchronous tasks inside a function
    // such as writing to Firestore.
    // Setting an 'uppercase' field in Firestore document returns a Promise.
    // return event.data.ref.set({uppercase}, {merge: true});
});

exports.calculateLoanMetric = onDocumentCreated("/loans/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const amount = data.amount
    const amortizationData = data.amortization || {}


    return getFirestore()
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.remainingBalance`]: FieldValue.increment(data.remainingBalance),
            [`financialPerformance.overallLoan`]: FieldValue.increment(amount),
            [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(amortizationData.totalInterest),
        });
});

exports.calculateShareMetric = onDocumentCreated("/shares/{documentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfLoan = moment.unix(data.creation).format('MMMM')
    // const yearOfLoan = moment.unix(data.creation).format('YYYY')
    const amount = data.amount


    return getFirestore()
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.memberShares`]: FieldValue.increment(amount),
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
exports.calculateLoanPayment = onDocumentCreated("/loans/{documentId}/payments/{paymentId}", async (event: any) => {
    // Grab the current value of what was written to Firestore.
    const data = event.data.data()
    // const monthOfPayment = moment.unix(data.creation).format('MMMM')
    // const yearOfPayment = moment.unix(data.creation).format('YYYY')
    const amount = data.amountPaid
    // totalPaymentsReceived 
    await getFirestore()
        .collection("team").doc(data.partnerCode)
        .update({
            [`financialPerformance.totalPaymentsReceived`]: FieldValue.increment(amount),
            [`financialPerformance.overallIncome`]: FieldValue.increment(data.interest),
            [`financialPerformance.overallPrincipal`]: FieldValue.increment(data.principal),
            [`financialPerformance.remainingBalance`]: FieldValue.increment(-data.principal),
            [`financialPerformance.overallUnpaidInterest`]: FieldValue.increment(-data.interest),
        })
    return getFirestore()
        .collection("loans").doc(data.loanId)
        .update({
            numberOfPaymentsMade: FieldValue.increment(1),
            remainingBalance: FieldValue.increment(-data.principal),
            totalInterestPaid: FieldValue.increment(data.interest),
            totalPrincipalPaid: FieldValue.increment(data.principal),
        });
    // const original = event.data.data().original;

    // // Access the parameter `{documentId}` with `event.params`
    // logger.log("Uppercasing", event.params.documentId, original);

    // const uppercase = original.toUpperCase();

    // You must return a Promise when performing
    // asynchronous tasks inside a function
    // such as writing to Firestore.
    // Setting an 'uppercase' field in Firestore document returns a Promise.
    // return event.data.ref.set({uppercase}, {merge: true});
});
