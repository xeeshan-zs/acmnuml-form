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
const admin = __importStar(require("firebase-admin"));
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
// Initialize Admin SDK
// Note: This requires GOOGLE_APPLICATION_CREDENTIALS to be set or running in an environment with default credentials
if (!admin.apps.length) {
    admin.initializeApp();
}
const auth = (0, auth_1.getAuth)();
const db = (0, firestore_1.getFirestore)();
async function seed() {
    console.log('Seeding data...');
    // 1. Create Admin User
    const adminEmail = 'admin@acm.numl';
    const adminPassword = 'password123';
    let adminUid;
    try {
        const userRecord = await auth.getUserByEmail(adminEmail);
        adminUid = userRecord.uid;
        console.log('Admin user exists:', adminUid);
    }
    catch (error) {
        const userRecord = await auth.createUser({
            email: adminEmail,
            password: adminPassword,
            displayName: 'Admin User',
        });
        adminUid = userRecord.uid;
        console.log('Created admin user:', adminUid);
    }
    // 2. Set Admin Role in Firestore
    await db.collection('users').doc(adminUid).set({
        uid: adminUid,
        email: adminEmail,
        displayName: 'Admin User',
        role: 'admin',
        orgId: 'ACM_NUML_Lahore',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // 3. Create Sample Form
    const formId = 'demo-form-1';
    await db.collection('forms').doc(formId).set({
        title: 'ACM Member Survey',
        description: 'Please fill out this survey to help us improve our events.',
        orgId: 'ACM_NUML_Lahore',
        createdBy: adminUid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        settings: {
            isPublic: true,
            requireSignIn: false,
        },
        questions: [
            {
                id: 'q1',
                type: 'short_text',
                label: 'What is your name?',
                required: true,
            },
            {
                id: 'q2',
                type: 'single_choice',
                label: 'Which year are you in?',
                required: true,
                options: ['1st Year', '2nd Year', '3rd Year', '4th Year'],
            },
            {
                id: 'q3',
                type: 'linear_scale',
                label: 'How likely are you to recommend ACM events?',
                required: true,
            },
        ],
    });
    console.log('Created sample form:', formId);
    // 4. Create Sample Responses
    const responsesRef = db.collection('forms').doc(formId).collection('responses');
    for (let i = 0; i < 10; i++) {
        await responsesRef.add({
            submittedAt: admin.firestore.Timestamp.fromMillis(Date.now() - Math.random() * 1000000000),
            answers: {
                q1: `Student ${i + 1}`,
                q2: ['1st Year', '2nd Year', '3rd Year', '4th Year'][Math.floor(Math.random() * 4)],
                q3: Math.floor(Math.random() * 5) + 1,
            },
        });
    }
    console.log('Created 10 sample responses');
    console.log('Seeding complete!');
    console.log(`Login with: ${adminEmail} / ${adminPassword}`);
}
seed().catch(console.error);
//# sourceMappingURL=seed.js.map