import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { db, auth } from "./admin";
import * as crypto from "crypto";

// Generate an invite link (Admin only)
export const generateInvite = functions.https.onCall(async (data, context) => {
    console.log("generateInvite called", { data, uid: context.auth?.uid });

    // Check if user is admin
    if (!context.auth) {
        console.error("User not authenticated");
        throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
    }

    const callerUid = context.auth.uid;
    console.log("Fetching caller doc for uid:", callerUid);
    const callerDoc = await db.collection("users").doc(callerUid).get();
    const callerData = callerDoc.data();
    console.log("Caller data:", callerData);

    if (!callerData || callerData.role !== "admin") {
        console.error("User is not admin", { role: callerData?.role });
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
    await db.collection("invites").doc(email).set({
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
export const verifyInvite = functions.https.onCall(async (data, context) => {
    const { token } = data;

    if (!token) {
        throw new functions.https.HttpsError("invalid-argument", "Missing token.");
    }

    const invitesSnapshot = await db.collection("invites").where("token", "==", token).limit(1).get();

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
export const signUpWithInvite = functions.https.onCall(async (data, context) => {
    const { token, password, displayName } = data;

    if (!token || !password || !displayName) {
        throw new functions.https.HttpsError("invalid-argument", "Missing required fields.");
    }

    // Verify token again
    const invitesSnapshot = await db.collection("invites").where("token", "==", token).limit(1).get();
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
        const userRecord = await auth.createUser({
            email: inviteData.email,
            password,
            displayName,
        });

        // Create Firestore User Doc
        await db.collection("users").doc(userRecord.uid).set({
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
    } catch (error: any) {
        console.error("Error creating user:", error);
        throw new functions.https.HttpsError("internal", error.message || "Failed to create user.");
    }
});
