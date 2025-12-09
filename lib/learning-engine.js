/**
 * TESTPAL LEARNING ENGINE v1.0
 * 
 * Self-improving AI that learns from:
 * - False positives (user marks as incorrect)
 * - False negatives (bugs missed, later discovered)
 * - Pattern refinements
 * - New vulnerability types
 * 
 * "I learn from every mistake. I never make the same error twice."
 */

const fs = require('fs');
const path = require('path');

class LearningEngine {
    constructor() {
        this.dataDir = path.join(__dirname, '..', 'testpal-data');
        this.learningsFile = path.join(this.dataDir, 'learnings.json');
        this.patternsFile = path.join(this.dataDir, 'learned-patterns.json');
        this.feedbackFile = path.join(this.dataDir, 'feedback-history.json');
        
        this.ensureDataDir();
        this.learnings = this.loadLearnings();
        this.patterns = this.loadPatterns();
        this.feedbackHistory = this.loadFeedback();
    }

    ensureDataDir() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    loadLearnings() {
        try {
            if (fs.existsSync(this.learningsFile)) {
                return JSON.parse(fs.readFileSync(this.learningsFile, 'utf8'));
            }
        } catch (e) {}
        return {
            falsePositives: [],      // Issues incorrectly flagged
            falseNegatives: [],      // Bugs that were missed
            refinedPatterns: [],     // Improved regex patterns
            excludePatterns: [],     // Patterns to always exclude
            projectSpecific: {},     // Per-project learnings
            totalAnalyses: 0,
            totalCorrections: 0,
            accuracy: 100,
            lastUpdated: new Date().toISOString()
        };
    }

    loadPatterns() {
        try {
            if (fs.existsSync(this.patternsFile)) {
                return JSON.parse(fs.readFileSync(this.patternsFile, 'utf8'));
            }
        } catch (e) {}
        return {
            // Known false positive patterns to skip
            skipPatterns: [],
            // Learned high-confidence patterns
            highConfidence: [],
            // Context-specific rules
            contextRules: []
        };
    }

    loadFeedback() {
        try {
            if (fs.existsSync(this.feedbackFile)) {
                return JSON.parse(fs.readFileSync(this.feedbackFile, 'utf8'));
            }
        } catch (e) {}
        return [];
    }

    /**
     * Record a false positive (incorrectly flagged issue)
     */
    recordFalsePositive(issue, projectName, reason = '') {
        const record = {
            timestamp: new Date().toISOString(),
            ruleId: issue.ruleId,
            message: issue.message,
            file: issue.file,
            line: issue.line,
            originalCode: issue.originalCode,
            projectName: projectName,
            reason: reason,
            patternUsed: issue.pattern || null
        };

        this.learnings.falsePositives.push(record);
        this.learnings.totalCorrections++;
        this.updateAccuracy();

        // Learn to skip this specific pattern in similar contexts
        if (issue.originalCode) {
            this.patterns.skipPatterns.push({
                code: issue.originalCode,
                ruleId: issue.ruleId,
                context: this.extractContext(issue),
                addedAt: new Date().toISOString()
            });
        }

        this.save();
        return { learned: true, message: `Learned to skip similar patterns for rule ${issue.ruleId}` };
    }

    /**
     * Record a false negative (missed bug)
     */
    recordFalseNegative(bugDescription, file, line, projectName, suggestedPattern = '') {
        const record = {
            timestamp: new Date().toISOString(),
            description: bugDescription,
            file: file,
            line: line,
            projectName: projectName,
            suggestedPattern: suggestedPattern,
            learned: false
        };

        this.learnings.falseNegatives.push(record);
        this.learnings.totalCorrections++;
        this.updateAccuracy();

        // If a pattern is suggested, add it to high confidence patterns
        if (suggestedPattern) {
            this.patterns.highConfidence.push({
                pattern: suggestedPattern,
                description: bugDescription,
                addedAt: new Date().toISOString(),
                source: 'user_feedback'
            });
            record.learned = true;
        }

        this.save();
        return { 
            learned: record.learned, 
            message: record.learned 
                ? `Learned new pattern for: ${bugDescription}` 
                : `Recorded missed bug. Provide a regex pattern to auto-detect similar issues.`
        };
    }

    /**
     * Check if an issue should be skipped based on learnings
     */
    shouldSkip(issue, content, context) {
        // Check against learned skip patterns
        for (const skip of this.patterns.skipPatterns) {
            if (skip.ruleId === issue.ruleId) {
                // Fuzzy match on code
                if (issue.originalCode && this.similarCode(skip.code, issue.originalCode)) {
                    return { skip: true, reason: 'Learned false positive pattern' };
                }
            }
        }

        // Check exclude patterns from learnings
        for (const exclude of this.learnings.excludePatterns) {
            if (new RegExp(exclude.pattern, 'i').test(content)) {
                return { skip: true, reason: exclude.reason };
            }
        }

        return { skip: false };
    }

    /**
     * Get additional patterns to check based on learnings
     */
    getLearnedPatterns() {
        return this.patterns.highConfidence.map(p => ({
            pattern: new RegExp(p.pattern, 'gi'),
            message: p.description,
            severity: 'major',
            confidence: 0.85,
            source: 'learned'
        }));
    }

    /**
     * Check code similarity (fuzzy match)
     */
    similarCode(code1, code2) {
        const normalize = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
        const n1 = normalize(code1);
        const n2 = normalize(code2);
        
        // Exact match
        if (n1 === n2) return true;
        
        // Contains match (one is substring of other)
        if (n1.includes(n2) || n2.includes(n1)) return true;
        
        // Levenshtein-like similarity (simplified)
        const similarity = this.calculateSimilarity(n1, n2);
        return similarity > 0.8;
    }

    calculateSimilarity(s1, s2) {
        const longer = s1.length > s2.length ? s1 : s2;
        const shorter = s1.length > s2.length ? s2 : s1;
        
        if (longer.length === 0) return 1.0;
        
        let matches = 0;
        for (let i = 0; i < shorter.length; i++) {
            if (longer.includes(shorter[i])) matches++;
        }
        
        return matches / longer.length;
    }

    extractContext(issue) {
        return {
            fileType: path.extname(issue.file || ''),
            hasTests: issue.file?.includes('test') || issue.file?.includes('spec'),
            isConfig: issue.file?.includes('config') || issue.file?.includes('.json')
        };
    }

    updateAccuracy() {
        const total = this.learnings.totalAnalyses;
        const corrections = this.learnings.totalCorrections;
        if (total > 0) {
            this.learnings.accuracy = Math.max(0, 100 - (corrections / total * 100)).toFixed(1);
        }
    }

    /**
     * Record successful analysis (no false positives reported)
     */
    recordAnalysis(projectName, issuesFound) {
        this.learnings.totalAnalyses++;
        this.learnings.lastUpdated = new Date().toISOString();
        
        // Project-specific tracking
        if (!this.learnings.projectSpecific[projectName]) {
            this.learnings.projectSpecific[projectName] = {
                analyses: 0,
                issuesFound: 0,
                corrections: 0
            };
        }
        this.learnings.projectSpecific[projectName].analyses++;
        this.learnings.projectSpecific[projectName].issuesFound += issuesFound;
        
        this.save();
    }

    /**
     * Get learning statistics
     */
    getStats() {
        return {
            totalAnalyses: this.learnings.totalAnalyses,
            totalCorrections: this.learnings.totalCorrections,
            accuracy: this.learnings.accuracy,
            falsePositivesLearned: this.learnings.falsePositives.length,
            falseNegativesLearned: this.learnings.falseNegatives.length,
            customPatternsLearned: this.patterns.highConfidence.length,
            skipPatternsLearned: this.patterns.skipPatterns.length,
            lastUpdated: this.learnings.lastUpdated
        };
    }

    /**
     * Export learnings for backup/sharing
     */
    exportLearnings() {
        return {
            learnings: this.learnings,
            patterns: this.patterns,
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };
    }

    /**
     * Import learnings from another instance
     */
    importLearnings(data) {
        if (data.learnings) {
            // Merge, don't replace
            this.learnings.falsePositives.push(...(data.learnings.falsePositives || []));
            this.learnings.falseNegatives.push(...(data.learnings.falseNegatives || []));
            this.learnings.excludePatterns.push(...(data.learnings.excludePatterns || []));
        }
        if (data.patterns) {
            this.patterns.skipPatterns.push(...(data.patterns.skipPatterns || []));
            this.patterns.highConfidence.push(...(data.patterns.highConfidence || []));
        }
        this.save();
        return { imported: true, message: 'Learnings merged successfully' };
    }

    save() {
        try {
            fs.writeFileSync(this.learningsFile, JSON.stringify(this.learnings, null, 2));
            fs.writeFileSync(this.patternsFile, JSON.stringify(this.patterns, null, 2));
            fs.writeFileSync(this.feedbackFile, JSON.stringify(this.feedbackHistory, null, 2));
        } catch (e) {
            console.error('Failed to save learnings:', e.message);
        }
    }

    /**
     * Interactive feedback command
     */
    async processFeedback(feedback) {
        const { type, issueId, projectName, details } = feedback;
        
        switch (type) {
            case 'false_positive':
                return this.recordFalsePositive(details.issue, projectName, details.reason);
            
            case 'false_negative':
                return this.recordFalseNegative(
                    details.description,
                    details.file,
                    details.line,
                    projectName,
                    details.pattern
                );
            
            case 'correct':
                // Positive reinforcement - this detection was correct
                this.learnings.totalAnalyses++;
                this.save();
                return { message: 'Thanks! This helps improve accuracy.' };
            
            default:
                return { error: 'Unknown feedback type' };
        }
    }
}

module.exports = LearningEngine;
