import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { generateInvite, verifyInvite, signUpWithInvite } from "./invites";
import { exportResponses } from "./export";

// Initialize admin if not already done (though invites.ts imports admin.ts which does it)
if (!admin.apps.length) {
    admin.initializeApp();
}

export { generateInvite, verifyInvite, signUpWithInvite, exportResponses };

export const helloWorld = functions.https.onRequest((request, response) => {
    functions.logger.info("Hello logs!", { structuredData: true });
    response.send("Hello from Firebase!");
});
