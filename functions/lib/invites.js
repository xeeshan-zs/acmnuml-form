"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signUpWithInvite = exports.verifyInvite = exports.generateInvite = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const admin_1 = require("./admin");
const crypto = __importStar(require("crypto"));
// Generate an invite link (Admin only)
exports.generateInvite = functions.https.onCall(async (data, context) => {
    var _a;
    console.log("generateInvite called", { data, uid: (_a = context.auth) === null || _a === void 0 ? void 0 : _a.uid });
    // Check if user is admin
    if (!context.auth) {
        console.error("User not authenticated");
        throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
    }
    const callerUid = context.auth.uid;
    console.log("Fetching caller doc for uid:", callerUid);
    const callerDoc = await admin_1.db.collection("users").doc(callerUid).get();
    const callerData = callerDoc.data();
    console.log("Caller data:", callerData);
    if (!callerData || callerData.role !== "admin") {
        console.error("User is not admin", { role: callerData === null || callerData === void 0 ? void 0 : callerData.role });
        throw new functions.https.HttpsError("permission-denied", "Only admins can generate invites.");
    }
    const { email, role, orgId } = data;
    if (!email || !role || !orgId) {
        console.error("Missing arguments", { email, role, orgId });
        throw new functions.https.HttpsError("invalid-argument", "Missing email, role, or orgId.");
    }
    // Create invite token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = admin.firestore.Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    console.log("Creating invite doc for:", email);
    await admin_1.db.collection("invites").doc(email).set({
        email,
        role,
        orgId,
        token,
        expiresAt,
        createdBy: callerUid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        used: false,
    });
    console.log("Invite created successfully");
    return { token };
});
// Verify invite token (Public)
exports.verifyInvite = functions.https.onCall(async (data, context) => {
    const { token } = data;
    if (!token) {
        throw new functions.https.HttpsError("invalid-argument", "Missing token.");
    }
    const invitesSnapshot = await admin_1.db.collection("invites").where("token", "==", token).limit(1).get();
    if (invitesSnapshot.empty) {
        throw new functions.https.HttpsError("not-found", "Invalid invite token.");
    }
    const inviteDoc = invitesSnapshot.docs[0];
    const inviteData = inviteDoc.data();
    if (inviteData.used) {
        throw new functions.https.HttpsError("failed-precondition", "Invite already used.");
    }
    if (inviteData.expiresAt.toMillis() < Date.now()) {
        throw new functions.https.HttpsError("failed-precondition", "Invite expired.");
    }
    return {
        email: inviteData.email,
        role: inviteData.role,
        orgId: inviteData.orgId,
        valid: true,
    };
});
// Sign up with invite (Public)
exports.signUpWithInvite = functions.https.onCall(async (data, context) => {
    const { token, password, displayName } = data;
    if (!token || !password || !displayName) {
        throw new functions.https.HttpsError("invalid-argument", "Missing required fields.");
    }
    // Verify token again
    const invitesSnapshot = await admin_1.db.collection("invites").where("token", "==", token).limit(1).get();
    if (invitesSnapshot.empty) {
        throw new functions.https.HttpsError("not-found", "Invalid invite token.");
    }
    const inviteDoc = invitesSnapshot.docs[0];
    const inviteData = inviteDoc.data();
    if (inviteData.used) {
        throw new functions.https.HttpsError("failed-precondition", "Invite already used.");
    }
    if (inviteData.expiresAt.toMillis() < Date.now()) {
        throw new functions.https.HttpsError("failed-precondition", "Invite expired.");
    }
    try {
        // Create Auth User
        const userRecord = await admin_1.auth.createUser({
            email: inviteData.email,
            password,
            displayName,
        });
        // Create Firestore User Doc
        await admin_1.db.collection("users").doc(userRecord.uid).set({
            uid: userRecord.uid,
            email: inviteData.email,
            displayName,
            role: inviteData.role,
            orgId: inviteData.orgId,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // Mark invite as used
        await inviteDoc.ref.update({
            used: true,
            usedBy: userRecord.uid,
            usedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return { success: true, uid: userRecord.uid };
    }
    catch (error) {
        console.error("Error creating user:", error);
        throw new functions.https.HttpsError("internal", error.message || "Failed to create user.");
    }
});
//# sourceMappingURL=invites.js.map