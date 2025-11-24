"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
exports.signUpWithInvite = exports.verifyInvite = exports.generateInvite = void 0;
var functions = require("firebase-functions");
var admin = require("firebase-admin");
var admin_1 = require("./admin");
var crypto = require("crypto");
// Generate an invite link (Admin only)
exports.generateInvite = functions.https.onCall(function (data, context) { return __awaiter(void 0, void 0, void 0, function () {
    var callerUid, callerDoc, callerData, email, role, orgId, token, expiresAt;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                console.log("generateInvite called", { data: data, uid: (_a = context.auth) === null || _a === void 0 ? void 0 : _a.uid });
                // Check if user is admin
                if (!context.auth) {
                    console.error("User not authenticated");
                    throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
                }
                callerUid = context.auth.uid;
                console.log("Fetching caller doc for uid:", callerUid);
                return [4 /*yield*/, admin_1.db.collection("users").doc(callerUid).get()];
            case 1:
                callerDoc = _b.sent();
                callerData = callerDoc.data();
                console.log("Caller data:", callerData);
                if (!callerData || callerData.role !== "admin") {
                    console.error("User is not admin", { role: callerData === null || callerData === void 0 ? void 0 : callerData.role });
                    throw new functions.https.HttpsError("permission-denied", "Only admins can generate invites.");
                }
                email = data.email, role = data.role, orgId = data.orgId;
                if (!email || !role || !orgId) {
                    console.error("Missing arguments", { email: email, role: role, orgId: orgId });
                    throw new functions.https.HttpsError("invalid-argument", "Missing email, role, or orgId.");
                }
                token = crypto.randomBytes(32).toString("hex");
                expiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000);
                console.log("Creating invite doc for:", email);
                return [4 /*yield*/, admin_1.db.collection("invites").doc(email).set({
                        email: email,
                        role: role,
                        orgId: orgId,
                        token: token,
                        expiresAt: expiresAt,
                        createdBy: callerUid,
                        createdAt: admin.firestore.FieldValue.serverTimestamp(),
                        used: false
                    })];
            case 2:
                _b.sent();
                console.log("Invite created successfully");
                return [2 /*return*/, { token: token }];
        }
    });
}); });
// Verify invite token (Public)
exports.verifyInvite = functions.https.onCall(function (data, context) { return __awaiter(void 0, void 0, void 0, function () {
    var token, invitesSnapshot, inviteDoc, inviteData;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                token = data.token;
                if (!token) {
                    throw new functions.https.HttpsError("invalid-argument", "Missing token.");
                }
                return [4 /*yield*/, admin_1.db.collection("invites").where("token", "==", token).limit(1).get()];
            case 1:
                invitesSnapshot = _a.sent();
                if (invitesSnapshot.empty) {
                    throw new functions.https.HttpsError("not-found", "Invalid invite token.");
                }
                inviteDoc = invitesSnapshot.docs[0];
                inviteData = inviteDoc.data();
                if (inviteData.used) {
                    throw new functions.https.HttpsError("failed-precondition", "Invite already used.");
                }
                if (inviteData.expiresAt.toMillis() < Date.now()) {
                    throw new functions.https.HttpsError("failed-precondition", "Invite expired.");
                }
                return [2 /*return*/, {
                        email: inviteData.email,
                        role: inviteData.role,
                        orgId: inviteData.orgId,
                        valid: true
                    }];
        }
    });
}); });
// Sign up with invite (Public)
exports.signUpWithInvite = functions.https.onCall(function (data, context) { return __awaiter(void 0, void 0, void 0, function () {
    var token, password, displayName, invitesSnapshot, inviteDoc, inviteData, userRecord, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                token = data.token, password = data.password, displayName = data.displayName;
                if (!token || !password || !displayName) {
                    throw new functions.https.HttpsError("invalid-argument", "Missing required fields.");
                }
                return [4 /*yield*/, admin_1.db.collection("invites").where("token", "==", token).limit(1).get()];
            case 1:
                invitesSnapshot = _a.sent();
                if (invitesSnapshot.empty) {
                    throw new functions.https.HttpsError("not-found", "Invalid invite token.");
                }
                inviteDoc = invitesSnapshot.docs[0];
                inviteData = inviteDoc.data();
                if (inviteData.used) {
                    throw new functions.https.HttpsError("failed-precondition", "Invite already used.");
                }
                if (inviteData.expiresAt.toMillis() < Date.now()) {
                    throw new functions.https.HttpsError("failed-precondition", "Invite expired.");
                }
                _a.label = 2;
            case 2:
                _a.trys.push([2, 6, , 7]);
                return [4 /*yield*/, admin_1.auth.createUser({
                        email: inviteData.email,
                        password: password,
                        displayName: displayName
                    })];
            case 3:
                userRecord = _a.sent();
                // Create Firestore User Doc
                return [4 /*yield*/, admin_1.db.collection("users").doc(userRecord.uid).set({
                        uid: userRecord.uid,
                        email: inviteData.email,
                        displayName: displayName,
                        role: inviteData.role,
                        orgId: inviteData.orgId,
                        createdAt: admin.firestore.FieldValue.serverTimestamp()
                    })];
            case 4:
                // Create Firestore User Doc
                _a.sent();
                // Mark invite as used
                return [4 /*yield*/, inviteDoc.ref.update({
                        used: true,
                        usedBy: userRecord.uid,
                        usedAt: admin.firestore.FieldValue.serverTimestamp()
                    })];
            case 5:
                // Mark invite as used
                _a.sent();
                return [2 /*return*/, { success: true, uid: userRecord.uid }];
            case 6:
                error_1 = _a.sent();
                console.error("Error creating user:", error_1);
                throw new functions.https.HttpsError("internal", error_1.message || "Failed to create user.");
            case 7: return [2 /*return*/];
        }
    });
}); });
