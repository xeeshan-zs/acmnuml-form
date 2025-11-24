"use strict";
exports.__esModule = true;
exports.helloWorld = exports.exportResponses = exports.signUpWithInvite = exports.verifyInvite = exports.generateInvite = void 0;
var functions = require("firebase-functions");
var admin = require("firebase-admin");
var invites_1 = require("./invites");
exports.generateInvite = invites_1.generateInvite;
exports.verifyInvite = invites_1.verifyInvite;
exports.signUpWithInvite = invites_1.signUpWithInvite;
var export_1 = require("./export");
exports.exportResponses = export_1.exportResponses;
// Initialize admin if not already done (though invites.ts imports admin.ts which does it)
if (!admin.apps.length) {
    admin.initializeApp();
}
exports.helloWorld = functions.https.onRequest(function (request, response) {
    functions.logger.info("Hello logs!", { structuredData: true });
    response.send("Hello from Firebase!");
});
