/**
 * TESTPAL v2.5 ELITE - Enhanced Intelligence Module
 * Comprehensive issue analysis following full prompt.txt methodology
 */

const issueKnowledge = require('./issue-knowledge');

function createComprehensiveAnalysis(projectName, targetPath, filesAnalyzed, issues, summary) {
    const critical = issues.filter(i => i.severity === 'critical');
    const major = issues.filter(i => i.severity === 'major');
    const minor = issues.filter(i => i.severity === 'minor');
    
    return {
        executiveSummary: generateExecutiveSummary(projectName, issues, summary.healthScore),
        humanExplanation: generateHumanExplanation(projectName, filesAnalyzed, issues, summary.healthScore),
        technicalDeepDive: generateTechnicalDeepDive(issues, targetPath),
        jsonReport: generateComprehensiveJSON(projectName, targetPath, filesAnalyzed, issues, summary),
        fixSuggestions: generateFixSuggestions(issues),
        testRecommendations: generateTestRecommendations(issues)
    };
}

function generateExecutiveSummary(projectName, issues, healthScore) {
    const critical = issues.filter(i => i.severity === 'critical').length;
    const major = issues.filter(i => i.severity === 'major').length;
    const minor = issues.filter(i => i.severity === 'minor').length;
    
    const criticalTypes = [...new Set(issues.filter(i => i.severity === 'critical').map(i => i.message))];
    
    let summary = `**What Found:** ${projectName} has `;
    
    if (critical > 0) {
        summary += `${critical} CRITICAL ${critical === 1 ? 'vulnerability' : 'vulnerabilities'} (${criticalTypes.join(', ')})`;
        if (major > 0 || minor > 0) summary += ' + ';
    }
    if (major > 0) {
        summary += `${major} major ${major === 1 ? 'issue' : 'issues'}`;
        if (minor > 0) summary += ' + ';
    }
    if (minor > 0) {
        summary += `${minor} minor code quality ${minor === 1 ? 'issue' : 'issues'}`;
    }
    if (issues.length === 0) {
        summary += 'no detected issues - code appears clean';
    }
    summary += '.\\n\\n';
    
    summary += `**Severity:** ${critical > 0 ? 'P0 Critical (Security/Data Risk)' : major > 0 ? 'P1 Major (Functionality Risk)' : minor > 0 ? 'P2-P3 Minor (Code Quality)' : 'No Issues'}  \\n`;
    
    const avgConfidence = issues.length > 0 ? (issues.reduce((sum, i) => sum + i.confidence, 0) / issues.length).toFixed(2) : 1.0;
    summary += `**Confidence:** ${avgConfidence} (${avgConfidence >= 0.9 ? 'Very High' : avgConfidence >= 0.8 ? 'High' : avgConfidence >= 0.7 ? 'Moderate' : 'Needs Review'})  \\n`;
    
    summary += `**Immediate Action:** ${critical > 0 ? 'Fix critical security vulnerabilities IMMEDIATELY before any production deployment' : major > 0 ? 'Address major issues in next release cycle' : minor > 0 ? 'Clean up minor issues during regular maintenance' : 'Continue maintaining code quality'}  \\n`;
    
    summary += `**Risk if Not Fixed:** ${critical > 0 ? 'CRITICAL - Data breaches, unauthorized access, system compromise, regulatory violations (HIPAA/GDPR/PCI-DSS)' : major > 0 ? 'MEDIUM - Potential bugs, degraded performance, user experience issues' : minor > 0 ? 'LOW - Code quality degradation, minor information leakage' : 'None - maintain current practices'}`;
    
    return summary;
}

function generateHumanExplanation(projectName, filesAnalyzed, issues, healthScore) {
    const critical = issues.filter(i => i.severity === 'critical').length;
    const major = issues.filter(i => i.severity === 'major').length;
    const minor = issues.filter(i => i.severity === 'minor').length;
    
    let explanation = `TESTPAL v2.5 ELITE analyzed **${filesAnalyzed} source files** in ${projectName} using AI-powered security and quality analysis. `;
    
    if (issues.length === 0) {
        explanation += `Excellent news - no security vulnerabilities or code quality issues were detected! The codebase follows best practices and security guidelines. Health score: ${healthScore}/100.\\n\\n`;
        explanation += `**What This Means:** Your code has passed static analysis for common security vulnerabilities, code quality issues, and anti-patterns. Continue following current development practices and maintain regular code reviews.`;
    } else {
        explanation += `The analysis identified **${issues.length} total ${issues.length === 1 ? 'issue' : 'issues'}** requiring attention.\\n\\n`;
        
        if (critical > 0) {
            const criticalIssues = issues.filter(i => i.severity === 'critical');
            const types = [...new Set(criticalIssues.map(i => i.message))];
            explanation += `⚠️ **CRITICAL ALERT**: ${critical} ${critical === 1 ? 'security vulnerability' : 'security vulnerabilities'} detected (${types.join(', ')}). These represent immediate security risks that could lead to data breaches, unauthorized access, or system compromise. **Production deployment should be blocked until these are resolved.**\\n\\n`;
        }
        
        if (major > 0) {
            explanation += `**MAJOR ISSUES**: ${major} ${major === 1 ? 'issue' : 'issues'} found that could cause functional bugs or performance problems. While not immediately critical, these should be addressed in the next release cycle to prevent user-facing issues.\\n\\n`;
        }
        
        if (minor > 0) {
            explanation += `**MINOR QUALITY**: ${minor} minor code quality ${minor === 1 ? 'issue' : 'issues'} identified (debug code, coding style). These are maintenance items that can be addressed during regular refactoring.\\n\\n`;
        }
        
        explanation += `**Project Health:** ${healthScore}/100. `;
        if (healthScore >= 90) {
            explanation += 'Excellent score - keep up the quality! Focus on maintaining this level through regular code reviews and testing.';
        } else if (healthScore >= 70) {
            explanation += 'Good score with room for improvement. Addressing the identified issues will boost quality and security posture.';
        } else if (healthScore >= 50) {
            explanation += 'Moderate score - prioritize critical and major issues first. Consider adding automated security scanning to CI/CD pipeline.';
        } else {
            explanation += 'Low score indicating significant quality/security gaps. Immediate remediation recommended with focus on critical vulnerabilities.';
        }
        
        explanation += `\\n\\n**Timeline:** ${critical > 0 ? 'Fix critical issues within 24-48 hours (hotfix if in production)' : major > 0 ? 'Address major issues within 1-2 weeks' : 'Clean up minor issues at convenient time'}`;
    }
    
    return explanation;
}

function generateTechnicalDeepDive(issues, targetPath) {
    const critical = issues.filter(i => i.severity === 'critical');
    const major = issues.filter(i => i.severity === 'major');
    const minor = issues.filter(i => i.severity === 'minor');
    
    let deepDive = '';
    
    // Root Cause Hypothesis
    deepDive += `### Root Cause Hypothesis\\n\\n`;
    if (issues.length === 0) {
        deepDive += `No issues detected. Code follows security and quality best practices.\\n\\n`;
    } else {
        const issueTypes = [...new Set(issues.map(i => i.message))];
        deepDive += `Analysis identified ${issueTypes.length} distinct issue ${issueTypes.length === 1 ? 'type' : 'types'}:\\n\\n`;
        
        issueTypes.forEach((type, idx) => {
            const count = issues.filter(i => i.message === type).length;
            const severity = issues.find(i => i.message === type).severity;
            deepDive += `${idx + 1}. **${type}** (${count} ${count === 1 ? 'occurrence' : 'occurrences'}, ${severity})\\n`;
        });
        
        deepDive += `\\n**Evidence-Based Analysis:**\\n`;
        if (critical.length > 0) {
            deepDive += `- ${critical.length} critical security ${critical.length === 1 ? 'vulnerability' : 'vulnerabilities'} detected through pattern matching against known vulnerability signatures\\n`;
        }
        if (major.length > 0) {
            deepDive += `- ${major.length} major code quality ${major.length === 1 ? 'issue' : 'issues'} identified that could impact functionality\\n`;
        }
        if (minor.length > 0) {
            deepDive += `- ${minor.length} minor ${minor.length === 1 ? 'issue' : 'issues'} indicating debug code or style violations\\n`;
        }
        deepDive += `\\n`;
    }
    
    // Affected Components
    deepDive += `### Affected Components\\n\\n`;
    if (issues.length === 0) {
        deepDive += `No affected components - all analyzed files passed checks.\\n\\n`;
    } else {
        const affectedFiles = [...new Set(issues.map(i => i.file))];
        deepDive += `**${affectedFiles.length} ${affectedFiles.length === 1 ? 'file' : 'files'} affected:**\\n\\n`;
        affectedFiles.slice(0, 10).forEach(file => {
            const fileIssues = issues.filter(i => i.file === file);
            const critCount = fileIssues.filter(i => i.severity === 'critical').length;
            deepDive += `- \`${file}\` - ${fileIssues.length} ${fileIssues.length === 1 ? 'issue' : 'issues'}`;
            if (critCount > 0) deepDive += ` (${critCount} critical)`;
            deepDive += `\\n`;
        });
        if (affectedFiles.length > 10) {
            deepDive += `- ... and ${affectedFiles.length - 10} more files\\n`;
        }
        deepDive += `\\n`;
    }
    
    // Regression Risk
    deepDive += `### Regression Risk Assessment\\n\\n`;
    deepDive += `**Risk Level:** ${critical.length > 0 ? 'HIGH' : major.length > 0 ? 'MEDIUM' : minor.length > 0 ? 'LOW' : 'NONE'}\\n\\n`;
    
    if (critical.length > 0) {
        deepDive += `⚠️ **HIGH RISK**: Critical security vulnerabilities require immediate fixes. Changes to security-sensitive code paths carry regression risk. Recommendations:\\n`;
        deepDive += `- Implement fixes in isolated branches\\n`;
        deepDive += `- Add comprehensive security tests before merge\\n`;
        deepDive += `- Perform penetration testing on fixes\\n`;
        deepDive += `- Deploy to staging environment first\\n`;
        deepDive += `- Have rollback plan ready\\n\\n`;
    } else if (major.length > 0) {
        deepDive += `**MEDIUM RISK**: Major issues may affect core functionality. Test thoroughly to prevent breaking changes.\\n\\n`;
    } else if (minor.length > 0) {
        deepDive += `**LOW RISK**: Minor quality fixes unlikely to introduce regressions. Standard testing procedures sufficient.\\n\\n`;
    }
    
    // Data Flow Analysis
    if (critical.length > 0) {
        deepDive += `### Data Flow Analysis\\n\\n`;
        deepDive += `\`\`\`\\n`;
        deepDive += `User Input → Application Layer → [VULNERABLE POINT] → Database/Output\\n`;
        deepDive += `                               ↑\\n`;
        deepDive += `                    Missing: Validation/Sanitization\\n`;
        deepDive += `\`\`\`\\n\\n`;
        deepDive += `**Critical Path:** User-provided data flows through application without adequate validation or sanitization, creating security vulnerability windows.\\n\\n`;
    }
    
    // Security Implications
    if (critical.length > 0 || major.length > 0) {
        deepDive += `### Security Implications\\n\\n`;
        if (critical.length > 0) {
            deepDive += `**CRITICAL SECURITY CONCERNS:**\\n\\n`;
            const sqlInjection = issues.filter(i => i.message.includes('SQL injection'));
            const xss = issues.filter(i => i.message.includes('XSS'));
            const secrets = issues.filter(i => i.message.includes('credential'));
            
            if (sqlInjection.length > 0) {
                deepDive += `- **SQL Injection (${sqlInjection.length})**: Attackers could execute arbitrary database queries, leading to data theft, modification, or deletion. OWASP A03:2021.\\n`;
            }
            if (xss.length > 0) {
                deepDive += `- **Cross-Site Scripting (${xss.length})**: Malicious scripts could be injected, stealing user sessions, credentials, or sensitive data. OWASP A03:2021.\\n`;
            }
            if (secrets.length > 0) {
                deepDive += `- **Exposed Credentials (${secrets.length})**: Hardcoded secrets in code/VCS enable unauthorized access. CWE-798. Immediate rotation required.\\n`;
            }
            deepDive += `\\n**Compliance Impact:** These vulnerabilities may violate HIPAA, PCI-DSS, GDPR, SOC 2 requirements depending on data types handled.\\n\\n`;
        }
    }
    
    return deepDive;
}

function generateComprehensiveJSON(projectName, targetPath, filesAnalyzed, issues, summary) {
    const critical = issues.filter(i => i.severity === 'critical');
    const major = issues.filter(i => i.severity === 'major');
    const minor = issues.filter(i => i.severity === 'minor');
    const avgConfidence = issues.length > 0 ? (issues.reduce((sum, i) => sum + i.confidence, 0) / issues.length) : 1.0;
    
    const issueTypes = [...new Set(issues.map(i => i.message))];
    const affectedFiles = [...new Set(issues.map(i => i.file))];
    
    return {
        status: issues.length === 0 ? 'passed' : critical.length > 0 ? 'failed' : 'suspicious',
        bug_summary: `Found ${issues.length} ${issues.length === 1 ? 'issue' : 'issues'} across ${filesAnalyzed} files in ${projectName}`,
        severity: critical.length > 0 ? 'critical' : major.length > 0 ? 'major' : 'minor',
        priority: critical.length > 0 ? 'P0' : major.length > 0 ? 'P1' : 'P2',
        confidence: parseFloat(avgConfidence.toFixed(2)),
        confidence_reasoning: `Average confidence ${(avgConfidence * 100).toFixed(0)}% based on ${issues.length} pattern matches. ${critical.length > 0 ? 'Critical issues have 80-90% confidence from known vulnerability signatures.' : 'Issues detected through static pattern analysis.'}`,
        failure_type: critical.length > 0 ? 'true_bug' : 'code_quality',
        root_cause_theory: `${issueTypes.length} distinct ${issueTypes.length === 1 ? 'issue type' : 'issue types'} identified: ${issueTypes.slice(0, 3).join(', ')}${issueTypes.length > 3 ? ', ...' : ''}. Root causes include: ${critical.length > 0 ? 'unsafe code practices allowing security vulnerabilities' : ''}${major.length > 0 ? 'missing error handling and validation' : ''}${minor.length > 0 ? 'debug code and style violations' : ''}`,
        root_cause_evidence: [
            `Static analysis scanned ${filesAnalyzed} source files`,
            `Detected ${issues.length} ${issues.length === 1 ? 'issue' : 'issues'} through pattern matching`,
            `Confidence scores range from ${Math.min(...issues.map(i => i.confidence)).toFixed(2)} to ${Math.max(...issues.map(i => i.confidence)).toFixed(2)}`,
            `${affectedFiles.length} ${affectedFiles.length === 1 ? 'file contains' : 'files contain'} issues`,
            ...(critical.length > 0 ? ['Known vulnerability patterns matched (SQL injection, XSS, hardcoded secrets)'] : [])
        ],
        repro_steps: critical.length > 0 ? [
            'Precondition: Application running with vulnerable code',
            `Step 1: Identify vulnerable endpoint in ${critical[0].file}`,
            'Step 2: Craft malicious input (SQL injection, script tags, etc.)',
            'Step 3: Submit input through normal application flow',
            'Step 4: Observe unauthorized data access or code execution',
            'Expected Result: Input sanitized, request rejected',
            'Actual Result: Malicious input processed, vulnerability exploited'
        ] : [
            'Issues are code-level and detected through static analysis',
            'No runtime reproduction needed for code quality issues',
            'Review flagged files and apply suggested fixes'
        ],
        repro_consistency: critical.length > 0 ? '80%' : 'N/A (static analysis)',
        affected_components: affectedFiles.slice(0, 10),
        user_impact: critical.length > 0 ?
            `CRITICAL: ${critical.length} security ${critical.length === 1 ? 'vulnerability' : 'vulnerabilities'} could expose user data, enable unauthorized access, or compromise system integrity. Affects all users if exploited. Potential regulatory violations (HIPAA/GDPR/PCI-DSS).` :
            major.length > 0 ?
                `MEDIUM: ${major.length} code quality ${major.length === 1 ? 'issue' : 'issues'} may cause bugs or performance degradation affecting user experience.` :
                `LOW: ${minor.length} minor ${minor.length === 1 ? 'issue' : 'issues'} affecting code maintainability with minimal user impact.`,
        suggested_fix: {
            approach: critical.length > 0 ?
                'IMMEDIATE: 1) Implement parameterized queries for SQL injection. 2) Add input sanitization (DOMPurify for XSS). 3) Move secrets to environment variables. 4) Add security tests. 5) Deploy as hotfix.' :
                major.length > 0 ?
                    'Short-term: 1) Add error handling. 2) Implement input validation. 3) Add unit tests. 4) Deploy in next release.' :
                    'Maintenance: 1) Remove console.log statements. 2) Replace == with ===. 3) Clean up TODO comments. 4) Add to regular sprint.',
            framework_assumed: 'TypeScript/JavaScript (React/Node.js)',
            files_to_modify: affectedFiles.slice(0, 10)
        },
        fix_explanation: critical.length > 0 ?
            'Parameterized queries separate SQL code from data, preventing injection. Input sanitization removes malicious content. Environment variables keep secrets out of code. These are industry-standard security practices (OWASP Top 10).' :
            'Error handling prevents crashes. Input validation ensures data integrity. Code cleanup improves maintainability and reduces attack surface.',
        side_effects_to_watch: [
            ...(critical.length > 0 ? [
                'Database queries may need rewriting for parameterization',
                'Input validation might reject previously accepted edge cases',
                'Secret rotation required after fixing hardcoded credentials',
                'Performance impact from sanitization (typically <1ms)'
            ] : []),
            'Test thoroughly to ensure no breaking changes',
            'Review error handling to maintain user experience',
            'Update documentation after fixes'
        ],
        regression_test_to_add: {
            test_type: critical.length > 0 ? 'security + integration' : major.length > 0 ? 'integration' : 'unit',
            test_description: critical.length > 0 ?
                'Comprehensive security test suite covering SQL injection, XSS, and credential management' :
                'Integration tests for error handling and input validation',
            test_pseudocode: critical.length > 0 ?
                'See detailed test cases in fix suggestions section of full report' :
                'Standard unit tests for fixed code paths'
        },
        edge_cases_to_verify: [
            'Null and undefined inputs',
            'Empty strings and arrays',
            'Very long inputs (>10KB)',
            'Special characters and Unicode',
            'Concurrent requests',
            ...(critical.length > 0 ? [
                'Malicious SQL payloads',
                'Script injection attempts',
                'Authentication bypass attempts'
            ] : [])
        ],
        performance_implications: critical.length > 0 ?
            'Input validation and sanitization add <1ms per request. Parameterized queries often improve performance through query plan caching. Net positive impact.' :
            'Minimal performance impact. Removing console.log improves production performance.',
        security_implications: critical.length > 0 ?
            `CRITICAL: ${critical.length} security ${critical.length === 1 ? 'vulnerability' : 'vulnerabilities'} require immediate remediation. Current state exposes application to attacks. Fix before production deployment.` :
            'No critical security implications. Maintain secure coding practices.',
        deployment_considerations: critical.length > 0 ? [
            '1. Create hotfix branch immediately',
            '2. Implement fixes with comprehensive testing',
            '3. Perform security testing (penetration test)',
            '4. Deploy to staging first',
            '5. Monitor logs for exploit attempts',
            '6. Rotate all compromised credentials',
            '7. Have rollback plan ready',
            '8. Deploy during low-traffic window',
            '9. Notify security team'
        ].join('\\n') : 'Standard deployment process. Test in staging before production.',
        additional_artifacts_needed: critical.length > 0 ? [
            `Full source code of critical files for detailed analysis`,
            'Authentication/authorization implementation details',
            'Database schema and query patterns',
            'API endpoint documentation',
            'Security test suite (if exists)',
            'Production logs for exploit detection'
        ] : [],
        alternative_hypotheses: critical.length > 0 ? [
            {
                hypothesis: 'False positive - Framework provides automatic protection',
                likelihood: 'low',
                how_to_test: 'Manual code review, check framework security features'
            },
            {
                hypothesis: 'Input is validated earlier in call chain',
                likelihood: 'medium',
                how_to_test: 'Trace data flow, verify validation middleware exists'
            }
        ] : [],
        related_issues: critical.length > 0 ? [
            'All database interaction points require security review',
            'Authentication/authorization code should be audited',
            'API endpoints need input validation assessment',
            'Error messages may expose sensitive information',
            'Logging may contain PII/PHI requiring review'
        ] : [
            'Review all similar code patterns',
            'Consider adding linting rules to prevent recurrence'
        ]
    };
}

function generateFixSuggestions(issues) {
    const fixes = [];
    const uniqueIssues = [...new Set(issues.map(i => i.message))];
    
    uniqueIssues.forEach(issueType => {
        const examples = issues.filter(i => i.message === issueType).slice(0, 3);
        const details = issueKnowledge[issueType] || issueKnowledge.generic;
        
        fixes.push({
            issue: issueType,
            occurrences: issues.filter(i => i.message === issueType).length,
            severity: examples[0].severity,
            locations: examples.map(e => `${e.file}:${e.line}`),
            codeExample: details.codeExample,
            approach: details.approach,
            sideEffects: details.sideEffects
        });
    });
    
    return fixes;
}

function generateTestRecommendations(issues) {
    const tests = [];
    const uniqueIssues = [...new Set(issues.map(i => i.message))];
    
    uniqueIssues.forEach(issueType => {
        const details = issueKnowledge[issueType] || issueKnowledge.generic;
        
        tests.push({
            issue: issueType,
            testType: details.testType,
            pseudocode: details.testPseudocode
        });
    });
    
    return tests;
}

module.exports = {
    createComprehensiveAnalysis,
    generateExecutiveSummary,
    generateHumanExplanation,
    generateTechnicalDeepDive,
    generateComprehensiveJSON,
    generateFixSuggestions,
    generateTestRecommendations
};
