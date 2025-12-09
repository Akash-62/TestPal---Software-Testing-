/**
 * TESTPAL Test Suite
 * Tests for git-security-checker.js
 */

const GitSecurityChecker = require('../lib/git-security-checker');
const fs = require('fs');
const path = require('path');

describe('GitSecurityChecker', () => {
    let checker;

    beforeEach(() => {
        checker = new GitSecurityChecker(process.cwd());
    });

    describe('Path Sanitization', () => {
        test('should sanitize valid paths', () => {
            const result = checker.sanitizePath('./test');
            expect(result).toBeTruthy();
            expect(path.isAbsolute(result)).toBe(true);
        });

        test('should reject paths with shell characters', () => {
            expect(() => {
                checker.sanitizePath('test;rm -rf /');
            }).toThrow('Invalid characters in path');
        });

        test('should reject paths with command injection attempts', () => {
            expect(() => {
                checker.sanitizePath('test`whoami`');
            }).toThrow('Invalid characters in path');
        });

        test('should handle null/undefined paths', () => {
            expect(() => checker.sanitizePath(null)).toThrow('Invalid project path');
            expect(() => checker.sanitizePath(undefined)).toThrow('Invalid project path');
        });
    });

    describe('Filename Sanitization', () => {
        test('should sanitize valid filenames', () => {
            const result = checker.sanitizeFileName('.env');
            expect(result).toBe('.env');
        });

        test('should reject parent directory traversal', () => {
            expect(() => {
                checker.sanitizeFileName('../../../etc/passwd');
            }).toThrow('Invalid filename pattern');
        });

        test('should remove shell special characters', () => {
            const result = checker.sanitizeFileName('test;file.js');
            expect(result).toBe('testfile.js');
        });

        test('should reject absolute paths', () => {
            expect(() => {
                checker.sanitizeFileName('/etc/passwd');
            }).toThrow('Invalid filename pattern');
        });
    });

    describe('Git Repository Detection', () => {
        test('should detect if directory is a git repo', () => {
            // Current TESTPAL directory should be a git repo
            expect(checker.isGitRepo).toBeDefined();
            expect(typeof checker.isGitRepo).toBe('boolean');
        });
    });

    describe('File Tracking', () => {
        test('should check if file is tracked', () => {
            const result = checker.isFileTracked('package.json');
            expect(result).toHaveProperty('tracked');
            expect(result).toHaveProperty('reason');
        });

        test('should handle non-existent files', () => {
            const result = checker.isFileTracked('nonexistent-file-xyz.txt');
            expect(result.tracked).toBe(false);
        });
    });

    describe('Git Security Audit', () => {
        test('should perform security audit', async () => {
            const result = await checker.runSecurityCheck();
            expect(result).toHaveProperty('issues');
            expect(result).toHaveProperty('recommendations');
            expect(Array.isArray(result.issues)).toBe(true);
        });
    });
});
