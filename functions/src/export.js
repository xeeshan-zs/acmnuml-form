"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.exportResponses = void 0;
var functions = require("firebase-functions");
var admin = require("firebase-admin");
var admin_1 = require("./admin");
var Papa = require("papaparse");
var XLSX = require("xlsx");
var os = require("os");
var path = require("path");
var fs = require("fs");
exports.exportResponses = functions.https.onCall(function (data, context) { return __awaiter(void 0, void 0, void 0, function () {
    var formId, format, formDoc, formData, userDoc, responsesSnap, responses, fileName, tempFilePath, csv, worksheet, workbook, bucket, destination, url;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!context.auth) {
                    throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
                }
                formId = data.formId, format = data.format;
                if (!formId || !["csv", "xlsx"].includes(format)) {
                    throw new functions.https.HttpsError("invalid-argument", "Invalid formId or format.");
                }
                return [4 /*yield*/, admin_1.db.collection("forms").doc(formId).get()];
            case 1:
                formDoc = _b.sent();
                if (!formDoc.exists) {
                    throw new functions.https.HttpsError("not-found", "Form not found.");
                }
                formData = formDoc.data();
                if (!((formData === null || formData === void 0 ? void 0 : formData.createdBy) !== context.auth.uid)) return [3 /*break*/, 3];
                return [4 /*yield*/, admin_1.db.collection("users").doc(context.auth.uid).get()];
            case 2:
                userDoc = _b.sent();
                if (((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.role) !== "admin") {
                    throw new functions.https.HttpsError("permission-denied", "Not authorized to export this form.");
                }
                _b.label = 3;
            case 3: return [4 /*yield*/, admin_1.db.collection("forms").doc(formId).collection("responses").get()];
            case 4:
                responsesSnap = _b.sent();
                responses = responsesSnap.docs.map(function (doc) {
                    var _a;
                    var data = doc.data();
                    return __assign({ id: doc.id, submittedAt: (_a = data.submittedAt) === null || _a === void 0 ? void 0 : _a.toDate().toISOString() }, data.answers);
                });
                fileName = "export-".concat(formId, "-").concat(Date.now(), ".").concat(format);
                tempFilePath = path.join(os.tmpdir(), fileName);
                if (format === "csv") {
                    csv = Papa.unparse(responses);
                    fs.writeFileSync(tempFilePath, csv);
                }
                else {
                    worksheet = XLSX.utils.json_to_sheet(responses);
                    workbook = XLSX.utils.book_new();
                    XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");
                    XLSX.writeFile(workbook, tempFilePath);
                }
                bucket = admin.storage().bucket();
                destination = "exports/".concat(fileName);
                return [4 /*yield*/, bucket.upload(tempFilePath, {
                        destination: destination,
                        metadata: {
                            contentType: format === "csv" ? "text/csv" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        }
                    })];
            case 5:
                _b.sent();
                return [4 /*yield*/, bucket.file(destination).getSignedUrl({
                        action: "read",
                        expires: Date.now() + 15 * 60 * 1000
                    })];
            case 6:
                url = (_b.sent())[0];
                // Cleanup temp file
                fs.unlinkSync(tempFilePath);
                return [2 /*return*/, { url: url }];
        }
    });
}); });
