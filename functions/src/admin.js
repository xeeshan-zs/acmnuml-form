"use strict";
exports.__esModule = true;
exports.auth = exports.db = void 0;
var admin = require("firebase-admin");
if (!admin.apps.length) {
    admin.initializeApp();
}
exports.db = admin.firestore();
exports.auth = admin.auth();
