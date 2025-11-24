"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Papa = require("papaparse");
describe('Export Logic', () => {
    test('should correctly format CSV data', () => {
        const responses = [
            { id: '1', submittedAt: '2023-01-01', q1: 'Answer 1', q2: 'Option A' },
            { id: '2', submittedAt: '2023-01-02', q1: 'Answer 2', q2: 'Option B' },
        ];
        const csv = Papa.unparse(responses);
        const expectedLines = [
            'id,submittedAt,q1,q2',
            '1,2023-01-01,Answer 1,Option A',
            '2,2023-01-02,Answer 2,Option B'
        ];
        const lines = csv.split('\r\n'); // PapaParse uses \r\n by default
        expect(lines.length).toBe(3);
        expect(lines[0]).toBe(expectedLines[0]);
    });
});
//# sourceMappingURL=export.test.js.map