
const FieldValue = require('firebase-admin').firestore.FieldValue;
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const moment = require("moment");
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
    const monthOfExpense = moment.unix(data.creation).format('MMMM')
    const yearOfExpense = moment.unix(data.creation).format('YYYY')
    const expense = data.amount
    return getFirestore()
        .collection("team").doc(data.partnerCode)
        .update({
            [`expense.${yearOfExpense}.Annual`]: FieldValue.increment(expense),
            [`expense.${yearOfExpense}.${monthOfExpense}`]:
                FieldValue.increment(expense),
            totalExpense: FieldValue.increment(expense),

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
