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
var admin = require("firebase-admin");
var auth_1 = require("firebase-admin/auth");
var firestore_1 = require("firebase-admin/firestore");
// Initialize Admin SDK
// Note: This requires GOOGLE_APPLICATION_CREDENTIALS to be set or running in an environment with default credentials
if (!admin.apps.length) {
    admin.initializeApp();
}
var auth = (0, auth_1.getAuth)();
var db = (0, firestore_1.getFirestore)();
function seed() {
    return __awaiter(this, void 0, void 0, function () {
        var adminEmail, adminPassword, adminUid, userRecord, error_1, userRecord, formId, responsesRef, i;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('Seeding data...');
                    adminEmail = 'admin@acm.numl';
                    adminPassword = 'password123';
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 5]);
                    return [4 /*yield*/, auth.getUserByEmail(adminEmail)];
                case 2:
                    userRecord = _a.sent();
                    adminUid = userRecord.uid;
                    console.log('Admin user exists:', adminUid);
                    return [3 /*break*/, 5];
                case 3:
                    error_1 = _a.sent();
                    return [4 /*yield*/, auth.createUser({
                            email: adminEmail,
                            password: adminPassword,
                            displayName: 'Admin User'
                        })];
                case 4:
                    userRecord = _a.sent();
                    adminUid = userRecord.uid;
                    console.log('Created admin user:', adminUid);
                    return [3 /*break*/, 5];
                case 5: 
                // 2. Set Admin Role in Firestore
                return [4 /*yield*/, db.collection('users').doc(adminUid).set({
                        uid: adminUid,
                        email: adminEmail,
                        displayName: 'Admin User',
                        role: 'admin',
                        orgId: 'ACM_NUML_Lahore',
                        createdAt: admin.firestore.FieldValue.serverTimestamp()
                    })];
                case 6:
                    // 2. Set Admin Role in Firestore
                    _a.sent();
                    formId = 'demo-form-1';
                    return [4 /*yield*/, db.collection('forms').doc(formId).set({
                            title: 'ACM Member Survey',
                            description: 'Please fill out this survey to help us improve our events.',
                            orgId: 'ACM_NUML_Lahore',
                            createdBy: adminUid,
                            createdAt: admin.firestore.FieldValue.serverTimestamp(),
                            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                            settings: {
                                isPublic: true,
                                requireSignIn: false
                            },
                            questions: [
                                {
                                    id: 'q1',
                                    type: 'short_text',
                                    label: 'What is your name?',
                                    required: true
                                },
                                {
                                    id: 'q2',
                                    type: 'single_choice',
                                    label: 'Which year are you in?',
                                    required: true,
                                    options: ['1st Year', '2nd Year', '3rd Year', '4th Year']
                                },
                                {
                                    id: 'q3',
                                    type: 'linear_scale',
                                    label: 'How likely are you to recommend ACM events?',
                                    required: true
                                },
                            ]
                        })];
                case 7:
                    _a.sent();
                    console.log('Created sample form:', formId);
                    responsesRef = db.collection('forms').doc(formId).collection('responses');
                    i = 0;
                    _a.label = 8;
                case 8:
                    if (!(i < 10)) return [3 /*break*/, 11];
                    return [4 /*yield*/, responsesRef.add({
                            submittedAt: admin.firestore.Timestamp.fromMillis(Date.now() - Math.random() * 1000000000),
                            answers: {
                                q1: "Student ".concat(i + 1),
                                q2: ['1st Year', '2nd Year', '3rd Year', '4th Year'][Math.floor(Math.random() * 4)],
                                q3: Math.floor(Math.random() * 5) + 1
                            }
                        })];
                case 9:
                    _a.sent();
                    _a.label = 10;
                case 10:
                    i++;
                    return [3 /*break*/, 8];
                case 11:
                    console.log('Created 10 sample responses');
                    console.log('Seeding complete!');
                    console.log("Login with: ".concat(adminEmail, " / ").concat(adminPassword));
                    return [2 /*return*/];
            }
        });
    });
}
seed()["catch"](console.error);
