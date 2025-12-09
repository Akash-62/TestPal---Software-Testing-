/**
 * TESTPAL v7.0 - False Positive Learning System
 * 
 * Allows users to mark false positives for continuous improvement.
 * Stores feedback locally and adjusts future analysis.
 * 
 * Created by Akash S (AI Engineer)
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

class FalsePositiveLearning {
    constructor() {
        // Store false positive data in user's home directory
        this.dataDir = path.join(os.homedir(), '.testpal');
        this.dataFile = path.join(this.dataDir, 'false-positives.json');
        this.suppressionsFile = path.join(this.dataDir, 'suppressions.json');
        this.ensureDataDir();
    }

    ensureDataDir() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    /**
     * Load false positive history
     */
    loadFalsePositives() {
        try {
            if (fs.existsSync(this.dataFile)) {
                return JSON.parse(fs.readFileSync(this.dataFile, 'utf-8'));
            }
        } catch (error) {
            // Silent fail
        }
        return {
            reports: [],
            ruleStats: {},
            patternStats: {}
        };
    }

    /**
     * Save false positive data
     */
    saveFalsePositives(data) {
        try {
            fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('Failed to save false positive data:', error.message);
        }
    }

    /**
     * Load suppression rules
     */
    loadSuppressions() {
        try {
            if (fs.existsSync(this.suppressionsFile)) {
                return JSON.parse(fs.readFileSync(this.suppressionsFile, 'utf-8'));
            }
        } catch (error) {
            // Silent fail
        }
        return {
            rules: {},      // ruleId -> suppress globally
            patterns: [],   // Code patterns to always ignore
            files: []       // Files to always skip
        };
    }

    /**
     * Save suppression rules
     */
    saveSuppressions(suppressions) {
        try {
            fs.writeFileSync(this.suppressionsFile, JSON.stringify(suppressions, null, 2));
        } catch (error) {
            console.error('Failed to save suppressions:', error.message);
        }
    }

    /**
     * Report a false positive
     * @param {Object} issue - The issue that was a false positive
     * @param {string} reason - Why it's a false positive
     * @param {string} projectType - Type of project (e.g., 'frontend-only')
     */
    reportFalsePositive(issue, reason, projectType) {
        const data = this.loadFalsePositives();
        
        const report = {
            timestamp: new Date().toISOString(),
            ruleId: issue.ruleId,
            message: issue.message,
            originalCode: issue.originalCode,
            reason: reason,
            projectType: projectType,
            confidence: issue.confidence,
            file: issue.file
        };

        data.reports.push(report);

        // Update rule statistics
        if (!data.ruleStats[issue.ruleId]) {
            data.ruleStats[issue.ruleId] = {
                totalReported: 0,
                falsePositives: 0,
                contexts: {}
            };
        }
        data.ruleStats[issue.ruleId].falsePositives++;
        
        // Track by project type
        if (!data.ruleStats[issue.ruleId].contexts[projectType]) {
            data.ruleStats[issue.ruleId].contexts[projectType] = 0;
        }
        data.ruleStats[issue.ruleId].contexts[projectType]++;

        this.saveFalsePositives(data);

        return {
            success: true,
            message: `False positive reported for ${issue.ruleId}. Thank you for helping improve TestPal!`,
            suggestion: this.getSuggestion(issue.ruleId, projectType)
        };
    }

    /**
     * Suppress a rule globally or for specific patterns
     */
    suppressRule(ruleId, scope = 'global', pattern = null) {
        const suppressions = this.loadSuppressions();

        if (scope === 'global') {
            suppressions.rules[ruleId] = {
                suppressed: true,
                reason: 'User suppressed',
                timestamp: new Date().toISOString()
            };
        } else if (scope === 'pattern' && pattern) {
            suppressions.patterns.push({
                ruleId,
                pattern,
                timestamp: new Date().toISOString()
            });
        }

        this.saveSuppressions(suppressions);
        return { success: true, message: `Rule ${ruleId} suppressed (${scope})` };
    }

    /**
     * Check if an issue should be suppressed
     */
    shouldSuppress(issue) {
        const suppressions = this.loadSuppressions();

        // Check global suppression
        if (suppressions.rules[issue.ruleId]?.suppressed) {
            return true;
        }

        // Check pattern suppressions
        for (const patternRule of suppressions.patterns) {
            if (patternRule.ruleId === issue.ruleId) {
                if (issue.originalCode?.includes(patternRule.pattern)) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Get false positive rate for a rule
     */
    getFalsePositiveRate(ruleId) {
        const data = this.loadFalsePositives();
        const stats = data.ruleStats[ruleId];
        
        if (!stats || stats.totalReported === 0) {
            return 0;
        }
        
        return stats.falsePositives / stats.totalReported;
    }

    /**
     * Get confidence adjustment based on historical false positives
     */
    getConfidenceAdjustment(ruleId, projectType) {
        const data = this.loadFalsePositives();
        const stats = data.ruleStats[ruleId];

        if (!stats) return 1.0; // No adjustment

        // If high false positive rate in this project type, reduce confidence
        const contextFP = stats.contexts[projectType] || 0;
        if (contextFP >= 3) {
            return 0.5; // 50% confidence reduction
        } else if (contextFP >= 1) {
            return 0.75; // 25% reduction
        }

        return 1.0;
    }

    /**
     * Get suggestion for user based on false positive type
     */
    getSuggestion(ruleId, projectType) {
        const suggestions = {
            'SEC-003': projectType === 'frontend-only' 
                ? 'Consider adding "// testpal-ignore: SEC-003" comment to suppress SQL injection checks in frontend code.'
                : 'If using an ORM, SQL injection is likely handled. Consider suppressing this rule.',
            'SEC-007': projectType === 'frontend-only'
                ? 'For frontend apps, user interaction naturally limits API calls. Consider using debounce instead.'
                : 'Implement rate limiting using express-rate-limit or similar.',
            'QUAL-002': 'Consider using a logging library like winston or pino instead of console.log.'
        };

        return suggestions[ruleId] || 'Consider adding a suppression comment if this pattern is intentional.';
    }

    /**
     * Generate false positive statistics report
     */
    generateReport() {
        const data = this.loadFalsePositives();
        
        let report = '# TestPal False Positive Report\n\n';
        report += `Total reports: ${data.reports.length}\n\n`;
        
        report += '## Rules with False Positives\n\n';
        Object.entries(data.ruleStats).forEach(([ruleId, stats]) => {
            report += `### ${ruleId}\n`;
            report += `- False positives: ${stats.falsePositives}\n`;
            report += `- By project type:\n`;
            Object.entries(stats.contexts).forEach(([type, count]) => {
                report += `  - ${type}: ${count}\n`;
            });
            report += '\n';
        });

        return report;
    }

    /**
     * Parse inline suppression comments
     * Supports: // testpal-ignore: SEC-003
     *           // testpal-ignore-next-line: SEC-003
     */
    parseInlineSuppressions(content) {
        const suppressions = [];
        const lines = content.split('\n');

        lines.forEach((line, idx) => {
            // Check for ignore comments
            const ignoreMatch = line.match(/\/\/\s*testpal-ignore:\s*(\S+)/i);
            if (ignoreMatch) {
                suppressions.push({
                    ruleId: ignoreMatch[1],
                    line: idx + 1,
                    scope: 'line'
                });
            }

            // Check for ignore-next-line
            const ignoreNextMatch = line.match(/\/\/\s*testpal-ignore-next-line:\s*(\S+)/i);
            if (ignoreNextMatch) {
                suppressions.push({
                    ruleId: ignoreNextMatch[1],
                    line: idx + 2, // Next line
                    scope: 'next-line'
                });
            }
        });

        return suppressions;
    }
}

module.exports = FalsePositiveLearning;
