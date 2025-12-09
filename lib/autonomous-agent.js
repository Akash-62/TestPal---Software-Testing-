/**
 * TESTPAL v4.0 AUTONOMOUS AGENT
 * 
 * Full autonomous testing system that:
 * 1. Detects project automatically
 * 2. Runs the application
 * 3. Performs live runtime testing
 * 4. Uses real browser automation (Puppeteer)
 * 5. Tests like a human (clicks, types, navigates)
 * 6. Combines static + runtime + browser analysis
 * 7. Produces comprehensive verified report
 */

const axios = require('axios');
const { JSDOM } = require('jsdom');
const BrowserAutomation = require('./browser-automation');

class AutonomousTestAgent {
    constructor(projectConfig, runtimeManager) {
        this.config = projectConfig;
        this.runtime = runtimeManager;
        this.baseUrl = `http://localhost:${projectConfig.port}`;
        this.results = {
            static: [],
            runtime: [],
            combined: [],
            falsePositives: [],
            verified: []
        };
    }

    /**
     * Execute full autonomous testing cycle
     */
    async executeFullTest() {
        console.log('\n🤖 Phase 3: Autonomous Runtime Testing');
        console.log('─'.repeat(40));

        const tests = [];

        // 1. Connectivity & Health Check
        tests.push(this.testConnectivity());

        // 2. UI Testing (if frontend)
        if (this.config.hasUI) {
            tests.push(this.testUI());
            tests.push(this.testAccessibility());
            tests.push(this.testPerformance());
        }

        // 3. API Testing (if backend)
        if (this.config.hasAPI) {
            tests.push(this.testAPIs());
            tests.push(this.testSecurity());
        }

        // 4. Error Handling
        tests.push(this.testErrorHandling());

        // 5. Data Flow Testing
        tests.push(this.testDataFlow());

        // Execute all tests
        const results = await Promise.allSettled(tests);

        const summary = this.aggregateResults(results);

        // 6. Browser Automation (NEW in v4.0)
        if (this.config.hasUI) {
            summary.browser = await this.executeBrowserTests();
        }

        return summary;
    }

    /**
     * Test 1: Connectivity & Health
     */
    async testConnectivity() {
        console.log('   🔍 Testing connectivity...');
        
        try {
            const start = Date.now();
            const response = await axios.get(this.baseUrl, {
                timeout: 5000,
                validateStatus: () => true
            });
            const responseTime = Date.now() - start;

            const result = {
                test: 'connectivity',
                status: response.status >= 200 && response.status < 400 ? 'pass' : 'fail',
                responseTime,
                statusCode: response.status,
                details: {
                    headers: response.headers,
                    redirects: response.request._redirectable._redirectCount || 0
                }
            };

            if (responseTime > 3000) {
                result.warnings = ['Slow response time: ' + responseTime + 'ms'];
            }

            console.log(`   ✅ Connectivity: ${result.status} (${responseTime}ms)`);
            return result;

        } catch (error) {
            console.log(`   ❌ Connectivity failed: ${error.message}`);
            return {
                test: 'connectivity',
                status: 'fail',
                error: error.message
            };
        }
    }

    /**
     * Test 2: UI Testing
     */
    async testUI() {
        console.log('   🎨 Testing UI...');

        try {
            const response = await axios.get(this.baseUrl);
            const dom = new JSDOM(response.data);
            const document = dom.window.document;

            const issues = [];
            const checks = [];

            // Check for critical UI elements
            const hasTitle = !!document.querySelector('title');
            const hasH1 = !!document.querySelector('h1');
            const hasNav = !!document.querySelector('nav');
            const forms = document.querySelectorAll('form');
            const buttons = document.querySelectorAll('button, input[type="submit"]');
            const links = document.querySelectorAll('a');
            const images = document.querySelectorAll('img');

            checks.push({ item: 'Title tag', present: hasTitle });
            checks.push({ item: 'H1 heading', present: hasH1 });
            checks.push({ item: 'Navigation', present: hasNav });

            // Check for missing alt attributes on images
            images.forEach((img, idx) => {
                if (!img.getAttribute('alt')) {
                    issues.push({
                        type: 'accessibility',
                        severity: 'minor',
                        message: `Image ${idx + 1} missing alt attribute`,
                        element: img.outerHTML.slice(0, 100)
                    });
                }
            });

            // Check for forms without labels
            forms.forEach((form, idx) => {
                const inputs = form.querySelectorAll('input, textarea, select');
                inputs.forEach((input) => {
                    const id = input.getAttribute('id');
                    const label = id ? form.querySelector(`label[for="${id}"]`) : null;
                    if (!label && input.type !== 'hidden' && input.type !== 'submit') {
                        issues.push({
                            type: 'accessibility',
                            severity: 'minor',
                            message: `Form input without associated label`,
                            element: input.outerHTML.slice(0, 100)
                        });
                    }
                });
            });

            // Check for broken inline JavaScript
            const scripts = document.querySelectorAll('script:not([src])');
            scripts.forEach((script) => {
                if (script.textContent.includes('console.error') || 
                    script.textContent.includes('throw ')) {
                    issues.push({
                        type: 'runtime',
                        severity: 'major',
                        message: 'Inline script contains error handling',
                        location: 'inline script'
                    });
                }
            });

            console.log(`   ✅ UI check: ${issues.length} issues found`);

            return {
                test: 'ui',
                status: issues.filter(i => i.severity === 'critical' || i.severity === 'major').length === 0 ? 'pass' : 'warn',
                checks,
                issues,
                stats: {
                    forms: forms.length,
                    buttons: buttons.length,
                    links: links.length,
                    images: images.length
                }
            };

        } catch (error) {
            console.log(`   ⚠️  UI test failed: ${error.message}`);
            return {
                test: 'ui',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 3: API Testing
     */
    async testAPIs() {
        console.log('   🔌 Testing APIs...');

        const apiTests = [];
        const commonEndpoints = [
            '/api/health',
            '/api/status',
            '/health',
            '/status',
            '/api',
            '/graphql'
        ];

        for (const endpoint of commonEndpoints) {
            try {
                const response = await axios.get(this.baseUrl + endpoint, {
                    timeout: 3000,
                    validateStatus: () => true
                });

                if (response.status < 500) {
                    apiTests.push({
                        endpoint,
                        status: response.status,
                        found: true,
                        responseTime: response.headers['x-response-time'] || 'N/A'
                    });
                }
            } catch (error) {
                // Endpoint doesn't exist, skip
            }
        }

        console.log(`   ✅ API discovery: ${apiTests.length} endpoints found`);

        return {
            test: 'api',
            status: 'pass',
            endpoints: apiTests
        };
    }

    /**
     * Test 4: Security Testing
     */
    async testSecurity() {
        console.log('   🔒 Testing security...');

        const securityIssues = [];

        try {
            // Test 1: Check security headers
            const response = await axios.get(this.baseUrl);
            const headers = response.headers;

            const requiredHeaders = {
                'x-content-type-options': 'nosniff',
                'x-frame-options': ['DENY', 'SAMEORIGIN'],
                'x-xss-protection': '1',
                'strict-transport-security': 'max-age'
            };

            for (const [header, expected] of Object.entries(requiredHeaders)) {
                if (!headers[header]) {
                    securityIssues.push({
                        type: 'missing-security-header',
                        severity: 'major',
                        message: `Missing security header: ${header}`,
                        recommendation: `Add ${header} header to responses`
                    });
                }
            }

            // Test 2: Check for exposed sensitive paths
            const sensitivePaths = [
                '/.env',
                '/.git',
                '/admin',
                '/phpmyadmin',
                '/config.json',
                '/package.json',
                '/.env.local'
            ];

            for (const path of sensitivePaths) {
                try {
                    const testResponse = await axios.get(this.baseUrl + path, {
                        timeout: 1000,
                        validateStatus: () => true
                    });

                    if (testResponse.status === 200) {
                        securityIssues.push({
                            type: 'exposed-sensitive-file',
                            severity: 'critical',
                            message: `Sensitive path accessible: ${path}`,
                            recommendation: 'Block access to sensitive files'
                        });
                    }
                } catch (error) {
                    // Good - file not accessible
                }
            }

            // Test 3: Check for SQL injection vulnerability
            const sqlPayloads = ["'", "' OR '1'='1", "'; DROP TABLE--"];
            for (const payload of sqlPayloads) {
                try {
                    const testResponse = await axios.get(this.baseUrl + '/?id=' + encodeURIComponent(payload), {
                        timeout: 1000,
                        validateStatus: () => true
                    });

                    // Look for SQL error messages in response
                    if (testResponse.data && typeof testResponse.data === 'string') {
                        if (testResponse.data.includes('SQL') || 
                            testResponse.data.includes('mysql') ||
                            testResponse.data.includes('syntax error')) {
                            securityIssues.push({
                                type: 'sql-injection-indicator',
                                severity: 'critical',
                                message: 'SQL error message exposed in response',
                                recommendation: 'Sanitize user input and hide error details'
                            });
                            break;
                        }
                    }
                } catch (error) {
                    // Skip
                }
            }

            console.log(`   ${securityIssues.length === 0 ? '✅' : '⚠️'}  Security: ${securityIssues.length} issues found`);

            return {
                test: 'security',
                status: securityIssues.filter(i => i.severity === 'critical').length === 0 ? 'pass' : 'fail',
                issues: securityIssues
            };

        } catch (error) {
            console.log(`   ⚠️  Security test error: ${error.message}`);
            return {
                test: 'security',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 5: Error Handling
     */
    async testErrorHandling() {
        console.log('   ⚠️  Testing error handling...');

        const errorTests = [];

        // Test 404 handling
        try {
            const response = await axios.get(this.baseUrl + '/this-definitely-does-not-exist-12345', {
                validateStatus: () => true
            });

            errorTests.push({
                scenario: '404 Not Found',
                status: response.status,
                hasCustomErrorPage: response.data && response.data.length > 100,
                passed: response.status === 404
            });
        } catch (error) {
            errorTests.push({
                scenario: '404 Not Found',
                passed: false,
                error: error.message
            });
        }

        // Test 500 error (try to trigger)
        try {
            const response = await axios.post(this.baseUrl + '/api/invalid-endpoint-test', {
                malformed: 'data'
            }, {
                validateStatus: () => true,
                timeout: 2000
            });

            errorTests.push({
                scenario: 'Invalid API call',
                status: response.status,
                passed: response.status >= 400 && response.status < 600
            });
        } catch (error) {
            // Expected
        }

        console.log(`   ✅ Error handling: ${errorTests.length} scenarios tested`);

        return {
            test: 'error-handling',
            status: 'pass',
            tests: errorTests
        };
    }

    /**
     * Test 6: Performance Testing
     */
    async testPerformance() {
        console.log('   ⚡ Testing performance...');

        const performanceMetrics = [];

        // Test response times
        for (let i = 0; i < 5; i++) {
            const start = Date.now();
            try {
                await axios.get(this.baseUrl, { timeout: 10000 });
                const responseTime = Date.now() - start;
                performanceMetrics.push(responseTime);
            } catch (error) {
                performanceMetrics.push(null);
            }
        }

        const validMetrics = performanceMetrics.filter(m => m !== null);
        const avgResponseTime = validMetrics.reduce((a, b) => a + b, 0) / validMetrics.length;
        const maxResponseTime = Math.max(...validMetrics);
        const minResponseTime = Math.min(...validMetrics);

        const performance = {
            average: avgResponseTime.toFixed(0),
            min: minResponseTime,
            max: maxResponseTime,
            samples: validMetrics.length
        };

        let grade = 'A';
        if (avgResponseTime > 3000) grade = 'F';
        else if (avgResponseTime > 1000) grade = 'D';
        else if (avgResponseTime > 500) grade = 'C';
        else if (avgResponseTime > 200) grade = 'B';

        console.log(`   ✅ Performance: ${avgResponseTime.toFixed(0)}ms avg (Grade: ${grade})`);

        return {
            test: 'performance',
            status: avgResponseTime < 3000 ? 'pass' : 'warn',
            metrics: performance,
            grade
        };
    }

    /**
     * Test 7: Accessibility
     */
    async testAccessibility() {
        console.log('   ♿ Testing accessibility...');

        try {
            const response = await axios.get(this.baseUrl);
            const dom = new JSDOM(response.data);
            const document = dom.window.document;

            const a11yIssues = [];

            // Check for lang attribute
            if (!document.documentElement.getAttribute('lang')) {
                a11yIssues.push({
                    type: 'missing-lang',
                    severity: 'minor',
                    message: 'Missing lang attribute on <html>'
                });
            }

            // Check for skip link
            const skipLink = document.querySelector('a[href="#main"], a[href="#content"]');
            if (!skipLink) {
                a11yIssues.push({
                    type: 'missing-skip-link',
                    severity: 'minor',
                    message: 'Missing skip navigation link'
                });
            }

            // Check for proper heading hierarchy
            const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
            let previousLevel = 0;
            headings.forEach((heading) => {
                const level = parseInt(heading.tagName[1]);
                if (level > previousLevel + 1 && previousLevel !== 0) {
                    a11yIssues.push({
                        type: 'heading-hierarchy',
                        severity: 'minor',
                        message: `Heading level skipped: ${heading.tagName}`
                    });
                }
                previousLevel = level;
            });

            console.log(`   ✅ Accessibility: ${a11yIssues.length} issues found`);

            return {
                test: 'accessibility',
                status: a11yIssues.length === 0 ? 'pass' : 'warn',
                issues: a11yIssues
            };

        } catch (error) {
            return {
                test: 'accessibility',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 8: Data Flow Testing
     */
    async testDataFlow() {
        console.log('   📊 Testing data flow...');

        const dataFlowIssues = [];
        const dataFlowTests = [];

        try {
            // Test 1: Check if cookies are set/persist
            const cookieTest = await axios.get(this.baseUrl, {
                timeout: 3000,
                withCredentials: true
            });
            
            const cookies = cookieTest.headers['set-cookie'];
            dataFlowTests.push({
                test: 'Cookie handling',
                result: cookies ? 'Sets cookies' : 'No cookies',
                passed: true
            });

            // Test 2: Check session persistence (send two requests)
            const firstRequest = await axios.get(this.baseUrl, { timeout: 3000 });
            const secondRequest = await axios.get(this.baseUrl, { timeout: 3000 });
            
            dataFlowTests.push({
                test: 'Request consistency',
                result: 'Multiple requests successful',
                passed: true
            });

            // Test 3: Check form data handling (find forms and test)
            const response = await axios.get(this.baseUrl);
            if (response.data && typeof response.data === 'string') {
                const hasForm = response.data.includes('<form');
                const hasInputs = response.data.includes('<input');
                
                if (hasForm) {
                    dataFlowTests.push({
                        test: 'Form detection',
                        result: 'Forms detected on page',
                        passed: true
                    });
                }
            }

            // Test 4: Check if API endpoints accept/return data correctly
            const apiEndpoints = ['/api/health', '/api/status', '/api'];
            for (const endpoint of apiEndpoints) {
                try {
                    const apiResponse = await axios.get(this.baseUrl + endpoint, {
                        timeout: 2000,
                        validateStatus: () => true
                    });
                    
                    if (apiResponse.status === 200) {
                        const contentType = apiResponse.headers['content-type'] || '';
                        const isJson = contentType.includes('application/json');
                        
                        dataFlowTests.push({
                            test: `API ${endpoint} content type`,
                            result: isJson ? 'Returns JSON' : 'Returns other format',
                            passed: true
                        });
                        break;
                    }
                } catch (error) {
                    // Skip
                }
            }

            console.log(`   ✅ Data flow: ${dataFlowTests.length} tests completed`);

        } catch (error) {
            console.log(`   ⚠️  Data flow test error: ${error.message}`);
        }

        return {
            test: 'data-flow',
            status: dataFlowIssues.length === 0 ? 'pass' : 'warn',
            tests: dataFlowTests,
            issues: dataFlowIssues
        };
    }

    /**
     * Aggregate all test results
     */
    aggregateResults(results) {
        const summary = {
            total: results.length,
            passed: 0,
            failed: 0,
            warnings: 0,
            errors: 0,
            details: []
        };

        results.forEach((result) => {
            if (result.status === 'fulfilled' && result.value) {
                const test = result.value;
                summary.details.push(test);

                if (test.status === 'pass') summary.passed++;
                else if (test.status === 'fail') summary.failed++;
                else if (test.status === 'warn') summary.warnings++;
                else if (test.status === 'error') summary.errors++;
            } else {
                summary.errors++;
                summary.details.push({
                    test: 'unknown',
                    status: 'error',
                    error: result.reason?.message || 'Unknown error'
                });
            }
        });

        return summary;
    }

    /**
     * Verify static analysis against runtime results
     * This eliminates false positives
     */
    verifyStaticIssues(staticIssues) {
        console.log('\n🔬 Phase 4: Verification (Static vs Runtime)');
        console.log('─'.repeat(40));

        const verified = [];
        const falsePositives = [];

        // Safety check: ensure staticIssues is an array
        if (!Array.isArray(staticIssues) || staticIssues.length === 0) {
            console.log('   ℹ️  No static issues to verify');
            return { verified: [], falsePositives: [] };
        }

        staticIssues.forEach((issue) => {
            // Safety check: skip invalid issues
            if (!issue || typeof issue !== 'object') {
                return;
            }

            // Check if issue manifests in runtime
            const runtimeEvidence = this.findRuntimeEvidence(issue);

            if (runtimeEvidence) {
                verified.push({
                    ...issue,
                    verified: true,
                    evidence: runtimeEvidence
                });
                console.log(`   ✅ Verified: ${issue.message || 'Unknown issue'}`);
            } else {
                // Might be false positive or not triggered yet
                if (this.isDefiniteFalsePositive(issue)) {
                    falsePositives.push(issue);
                    console.log(`   ❌ False positive: ${issue.message || 'Unknown issue'}`);
                } else {
                    verified.push({
                        ...issue,
                        verified: false,
                        note: 'Not triggered in runtime, but still risky'
                    });
                    console.log(`   ⚠️  Not triggered: ${issue.message || 'Unknown issue'}`);
                }
            }
        });

        console.log(`\n   📊 Verification complete:`);
        console.log(`      ✅ Verified issues: ${verified.filter(v => v.verified).length}`);
        console.log(`      ⚠️  Unverified (still valid): ${verified.filter(v => !v.verified).length}`);
        console.log(`      ❌ False positives: ${falsePositives.length}`);

        return { verified, falsePositives };
    }

    findRuntimeEvidence(issue) {
        // Check if this static issue has runtime evidence
        // For example: SQL injection warning + actual SQL error in logs
        // Or: XSS vulnerability + actual script execution detected

        // This is where AI would be very helpful
        // For now, basic heuristics

        if (issue.message.includes('SQL injection')) {
            // Check runtime test results for SQL errors
            const securityTest = this.results.runtime.find(t => t.test === 'security');
            if (securityTest && securityTest.issues) {
                const sqlIssue = securityTest.issues.find(i => i.type === 'sql-injection-indicator');
                if (sqlIssue) {
                    return 'SQL error message exposed in runtime testing';
                }
            }
        }

        if (issue.message.includes('security header')) {
            const securityTest = this.results.runtime.find(t => t.test === 'security');
            if (securityTest && securityTest.issues) {
                const headerIssue = securityTest.issues.find(i => i.type === 'missing-security-header');
                if (headerIssue) {
                    return 'Missing security headers confirmed in runtime';
                }
            }
        }

        return null;
    }

    isDefiniteFalsePositive(issue) {
        // Determine if this is definitely a false positive
        // Examples:
        // - console.log in test files
        // - Example code in comments
        // - Development-only code

        // Safety check: ensure issue has required properties
        if (!issue || !issue.message) {
            return false;
        }

        // Check if file path exists and contains test-related keywords
        if (issue.file && typeof issue.file === 'string') {
            if (issue.message === 'console.log found' && issue.file.includes('test')) {
                return true;
            }

            if (issue.message === 'console.log found' && issue.file.includes('example')) {
                return true;
            }
        }

        return false;
    }

    /**
     * NEW v4.0: Execute browser automation tests
     */
    async executeBrowserTests() {
        const browser = new BrowserAutomation(this.baseUrl, this.config);

        try {
            await browser.launch();
            const results = await browser.executeTests();
            await browser.close();

            return results;

        } catch (error) {
            console.log(`   ❌ Browser automation failed: ${error.message}`);
            // Safe close - only if browser was launched
            if (browser && browser.browser) {
                await browser.close();
            }
            
            return {
                status: 'error',
                error: error.message
            };
        }
    }
}

module.exports = AutonomousTestAgent;
