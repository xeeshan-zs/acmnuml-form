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
exports.exportResponses = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const admin_1 = require("./admin");
const Papa = __importStar(require("papaparse"));
const XLSX = __importStar(require("xlsx"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
exports.exportResponses = functions.https.onCall(async (data, context) => {
    var _a;
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
    }
    const { formId, format } = data;
    if (!formId || !["csv", "xlsx"].includes(format)) {
        throw new functions.https.HttpsError("invalid-argument", "Invalid formId or format.");
    }
    // Check permissions
    const formDoc = await admin_1.db.collection("forms").doc(formId).get();
    if (!formDoc.exists) {
        throw new functions.https.HttpsError("not-found", "Form not found.");
    }
    const formData = formDoc.data();
    // Allow if creator or admin (simplified check)
    if ((formData === null || formData === void 0 ? void 0 : formData.createdBy) !== context.auth.uid) {
        // Check if user is admin
        const userDoc = await admin_1.db.collection("users").doc(context.auth.uid).get();
        if (((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.role) !== "admin") {
            throw new functions.https.HttpsError("permission-denied", "Not authorized to export this form.");
        }
    }
    // Fetch responses
    const responsesSnap = await admin_1.db.collection("forms").doc(formId).collection("responses").get();
    const responses = responsesSnap.docs.map(doc => {
        var _a;
        const data = doc.data();
        return Object.assign({ id: doc.id, submittedAt: (_a = data.submittedAt) === null || _a === void 0 ? void 0 : _a.toDate().toISOString() }, data.answers);
    });
    // Generate file
    const fileName = `export-${formId}-${Date.now()}.${format}`;
    const tempFilePath = path.join(os.tmpdir(), fileName);
    if (format === "csv") {
        const csv = Papa.unparse(responses);
        fs.writeFileSync(tempFilePath, csv);
    }
    else {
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
//# sourceMappingURL=export.js.map