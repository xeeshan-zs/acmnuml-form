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
exports.helloWorld = exports.exportResponses = exports.signUpWithInvite = exports.verifyInvite = exports.generateInvite = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const invites_1 = require("./invites");
Object.defineProperty(exports, "generateInvite", { enumerable: true, get: function () { return invites_1.generateInvite; } });
Object.defineProperty(exports, "verifyInvite", { enumerable: true, get: function () { return invites_1.verifyInvite; } });
Object.defineProperty(exports, "signUpWithInvite", { enumerable: true, get: function () { return invites_1.signUpWithInvite; } });
const export_1 = require("./export");
Object.defineProperty(exports, "exportResponses", { enumerable: true, get: function () { return export_1.exportResponses; } });
// Initialize admin if not already done (though invites.ts imports admin.ts which does it)
if (!admin.apps.length) {
    admin.initializeApp();
}
exports.helloWorld = functions.https.onRequest((request, response) => {
    functions.logger.info("Hello logs!", { structuredData: true });
    response.send("Hello from Firebase!");
});
//# sourceMappingURL=index.js.map