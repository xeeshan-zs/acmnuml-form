import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { db } from "./admin";
import * as Papa from "papaparse";
import * as XLSX from "xlsx";
import * as os from "os";
import * as path from "path";
import * as fs from "fs";

export const exportResponses = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
    }

    const { formId, format } = data;
    if (!formId || !["csv", "xlsx"].includes(format)) {
        throw new functions.https.HttpsError("invalid-argument", "Invalid formId or format.");
    }

    // Check permissions
    const formDoc = await db.collection("forms").doc(formId).get();
    if (!formDoc.exists) {
        throw new functions.https.HttpsError("not-found", "Form not found.");
    }

    const formData = formDoc.data();
    // Allow if creator or admin (simplified check)
    if (formData?.createdBy !== context.auth.uid) {
        // Check if user is admin
        const userDoc = await db.collection("users").doc(context.auth.uid).get();
        if (userDoc.data()?.role !== "admin") {
            throw new functions.https.HttpsError("permission-denied", "Not authorized to export this form.");
        }
    }

    // Fetch responses
    const responsesSnap = await db.collection("forms").doc(formId).collection("responses").get();
    const responses = responsesSnap.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            submittedAt: data.submittedAt?.toDate().toISOString(),
            ...data.answers,
        };
    });

    // Generate file
    const fileName = `export-${formId}-${Date.now()}.${format}`;
    const tempFilePath = path.join(os.tmpdir(), fileName);

    if (format === "csv") {
        const csv = Papa.unparse(responses);
        fs.writeFileSync(tempFilePath, csv);
    } else {
        const worksheet = XLSX.utils.json_to_sheet(responses);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");
        XLSX.writeFile(workbook, tempFilePath);
    }

    // Upload to Storage
    const bucket = admin.storage().bucket();
    const destination = `exports/${fileName}`;

    await bucket.upload(tempFilePath, {
        destination,
        metadata: {
            contentType: format === "csv" ? "text/csv" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
    });

    // Get signed URL
    const [url] = await bucket.file(destination).getSignedUrl({
        action: "read",
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
    });

    // Cleanup temp file
    fs.unlinkSync(tempFilePath);

    return { url };
});
