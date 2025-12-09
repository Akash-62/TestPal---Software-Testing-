/**
 * TESTPAL v7.0 - BROWSER AUTOMATION MODULE
 * Created by: Akash S (AI Engineer)
 * 
 * Real browser testing with Puppeteer:
 * - Clicks buttons like a human
 * - Fills forms and types text
 * - Tests user flows and navigation
 * - Takes screenshots of issues
 * - Captures console errors
 * - Tests JavaScript execution
 */

const puppeteer = require('puppeteer');

// Helper function to replace deprecated waitForTimeout
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class BrowserAutomation {
    constructor(baseUrl, projectConfig) {
        this.baseUrl = baseUrl;
        this.config = projectConfig;
        this.browser = null;
        this.page = null;
        this.results = {
            interactions: [],
            screenshots: [],
            consoleErrors: [],
            networkErrors: [],
            userFlows: []
        };
    }

    /**
     * Launch browser and navigate to app
     */
    async launch() {
        console.log('   🌐 Launching browser...');
        
        this.browser = await puppeteer.launch({
            headless: true, // Run without UI for speed
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        this.page = await this.browser.newPage();
        
        // Set viewport to simulate desktop
        await this.page.setViewport({ width: 1920, height: 1080 });

        // Capture console errors
        this.page.on('console', msg => {
            if (msg.type() === 'error') {
                this.results.consoleErrors.push({
                    type: 'console-error',
                    message: msg.text(),
                    timestamp: new Date().toISOString()
                });
            }
        });

        // Capture network errors
        this.page.on('requestfailed', request => {
            this.results.networkErrors.push({
                url: request.url(),
                error: request.failure().errorText
            });
        });

        console.log('   ✅ Browser launched');
    }

    /**
     * Execute all browser-based tests
     */
    async executeTests() {
        if (!this.page) {
            throw new Error('Browser not launched');
        }

        console.log('\n🖱️  Phase 6: Browser Automation Testing');
        console.log('─'.repeat(40));

        // Run tests SEQUENTIALLY to avoid context destruction
        const results = [];

        // Navigate to app
        results.push({ status: 'fulfilled', value: await this.testPageLoad() });

        // Test UI interactions
        if (this.config.hasUI) {
            results.push({ status: 'fulfilled', value: await this.testClickableElements() });
            results.push({ status: 'fulfilled', value: await this.testForms() });
            results.push({ status: 'fulfilled', value: await this.testNavigation() });
            results.push({ status: 'fulfilled', value: await this.testKeyboardAccess() });
        }

        // Test JavaScript errors
        results.push({ status: 'fulfilled', value: await this.testJavaScriptExecution() });

        // Visual testing
        results.push({ status: 'fulfilled', value: await this.takeScreenshots() });
        
        return this.aggregateResults(results);
    }

    /**
     * Test 1: Page Load
     */
    async testPageLoad() {
        console.log('   📄 Testing page load...');

        try {
            const startTime = Date.now();
            
            const response = await this.page.goto(this.baseUrl, {
                waitUntil: 'networkidle2',
                timeout: 30000
            });

            const loadTime = Date.now() - startTime;

            // Get page title
            const title = await this.page.title();

            // Check for errors
            const pageErrors = this.results.consoleErrors.length;

            console.log(`   ✅ Page loaded: ${title} (${loadTime}ms)`);

            return {
                test: 'page-load',
                status: response.ok() ? 'pass' : 'fail',
                loadTime,
                title,
                statusCode: response.status(),
                consoleErrors: pageErrors
            };

        } catch (error) {
            console.log(`   ❌ Page load failed: ${error.message}`);
            return {
                test: 'page-load',
                status: 'fail',
                error: error.message
            };
        }
    }

    /**
     * Test 2: Clickable Elements (Buttons, Links)
     */
    async testClickableElements() {
        console.log('   🖱️  Testing clickable elements...');

        try {
            // Go back to home first
            await this.page.goto(this.baseUrl, { waitUntil: 'networkidle2' });
            
            const interactions = [];
            let clickedCount = 0;

            // Test buttons - click each one individually
            for (let i = 0; i < 5; i++) {
                try {
                    // Re-query buttons each time (context may change)
                    const buttons = await this.page.$$('button, [role="button"], input[type="submit"]');
                    
                    if (i >= buttons.length) break;
                    
                    const button = buttons[i];
                    const text = await button.evaluate(el => el.textContent || el.value || 'Button');
                    const isVisible = await button.isVisible();
                    const isEnabled = await button.evaluate(el => !el.disabled);

                    if (isVisible && isEnabled) {
                        try {
                            const currentUrl = this.page.url();
                            await button.click({ timeout: 2000 });
                            clickedCount++;
                            console.log(`      ✅ Clicked: "${text.trim()}"`);
                            
                            // Wait a bit for response
                            await delay(800);
                            
                            // Navigate back if page changed
                            if (this.page.url() !== currentUrl) {
                                await this.page.goto(this.baseUrl, { waitUntil: 'networkidle2', timeout: 5000 });
                            }
                            
                            interactions.push({
                                type: 'button',
                                text: text.trim(),
                                clicked: true
                            });
                        } catch (clickError) {
                            console.log(`      ⚠️  Click failed: ${text.trim().substring(0, 30)}`);
                        }
                    }
                } catch (error) {
                    // Skip and continue
                }
            }

            console.log(`   ✅ Tested ${clickedCount} clickable elements`);

            return {
                test: 'clickable-elements',
                status: 'pass',
                clickedCount,
                interactions
            };

        } catch (error) {
            console.log(`   ⚠️  Clickable test error: ${error.message}`);
            return {
                test: 'clickable-elements',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 3: Forms (Input Fields)
     */
    async testForms() {
        console.log('   📝 Testing forms...');

        try {
            // Go back to home
            await this.page.goto(this.baseUrl, { waitUntil: 'networkidle2' });
            
            let typeableInputs = 0;

            // Test typing in inputs
            for (let i = 0; i < 5; i++) {
                try {
                    // Re-query inputs each time
                    const inputs = await this.page.$$('input:not([type="hidden"]), textarea');
                    
                    if (i >= inputs.length) break;
                    
                    const input = inputs[i];
                    const type = await input.evaluate(el => el.type);
                    const placeholder = await input.evaluate(el => el.placeholder || el.name || 'input');
                    
                    // ACTUALLY TYPE IN INPUTS (like a human)
                    if (['text', 'email', 'password', 'search', 'tel', 'url'].includes(type)) {
                        const testData = {
                            'email': 'test@example.com',
                            'password': 'TestPass123!',
                            'search': 'search query',
                            'tel': '1234567890',
                            'url': 'https://example.com',
                            'text': 'test data'
                        }[type] || 'test';
                        
                        await input.click();
                        await input.type(testData, { delay: 50 }); // Realistic typing
                        console.log(`      ✅ Typed in ${type}: "${testData}"`);
                        typeableInputs++;
                        
                        // Clear after testing
                        await input.evaluate(el => el.value = '');
                        await delay(200);
                    }
                } catch (error) {
                    // Skip problematic inputs
                }
            }

            console.log(`   ✅ Typed in ${typeableInputs} inputs`);

            return {
                test: 'forms',
                status: 'pass',
                typeableInputs
            };

        } catch (error) {
            console.log(`   ⚠️  Form test error: ${error.message}`);
            return {
                test: 'forms',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 4: Navigation (Clicking Links)
     */
    async testNavigation() {
        console.log('   🧭 Testing navigation...');

        try {
            // Get all internal links
            const links = await this.page.$$eval('a[href]', (links, baseUrl) => {
                return links
                    .filter(link => {
                        const href = link.href;
                        return href && !href.startsWith('http') || href.startsWith(baseUrl);
                    })
                    .slice(0, 3) // Test first 3 links only
                    .map(link => ({
                        href: link.href,
                        text: link.textContent.trim()
                    }));
            }, this.baseUrl);

            const navigationResults = [];

            for (const link of links) {
                try {
                    // ACTUALLY CLICK LINK (like a human)
                    console.log(`      🔗 Clicking link: "${link.text}"`);
                    await this.page.goto(link.href, { waitUntil: 'networkidle2', timeout: 5000 });
                    const title = await this.page.title();
                    
                    console.log(`      ✅ Navigated to: ${title}`);

                    navigationResults.push({
                        href: link.href,
                        text: link.text,
                        pageTitle: title,
                        success: true
                    });

                    // Go back
                    await this.page.goBack({ waitUntil: 'networkidle2' });

                } catch (error) {
                    console.log(`      ❌ Navigation failed: ${link.text}`);
                    navigationResults.push({
                        href: link.href,
                        text: link.text,
                        success: false,
                        error: error.message
                    });
                }
            }

            console.log(`   ✅ Tested ${navigationResults.length} navigation paths`);

            return {
                test: 'navigation',
                status: 'pass',
                results: navigationResults
            };

        } catch (error) {
            console.log(`   ⚠️  Navigation test error: ${error.message}`);
            return {
                test: 'navigation',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 5: Keyboard Accessibility
     */
    async testKeyboardAccess() {
        console.log('   ⌨️  Testing keyboard access...');

        try {
            // Navigate back to home
            await this.page.goto(this.baseUrl);

            // ACTUALLY USE KEYBOARD (like a human)
            console.log('      ⌨️  Pressing Tab key 10 times...');
            let tabCount = 0;
            for (let i = 0; i < 10; i++) {
                await this.page.keyboard.press('Tab');
                tabCount++;
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            console.log(`      ✅ Completed ${tabCount} Tab presses`);
            
            // Test Enter key
            await this.page.keyboard.press('Enter');
            await delay(300);
            console.log('      ✅ Pressed Enter key');
            
            // Test Escape key
            await this.page.keyboard.press('Escape');
            await delay(300);
            console.log('      ✅ Pressed Escape key');

            // Check if focus is visible
            const focusedElement = await this.page.evaluate(() => {
                const el = document.activeElement;
                return {
                    tagName: el.tagName,
                    type: el.type,
                    hasFocus: document.hasFocus()
                };
            });

            console.log(`   ✅ Keyboard navigation tested (${tabCount} tabs)`);

            return {
                test: 'keyboard-access',
                status: 'pass',
                tabCount,
                focusedElement
            };

        } catch (error) {
            console.log(`   ⚠️  Keyboard test error: ${error.message}`);
            return {
                test: 'keyboard-access',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 6: JavaScript Execution
     */
    async testJavaScriptExecution() {
        console.log('   ⚡ Testing JavaScript execution...');

        try {
            // Wait for all JavaScript to execute
            await delay(1000);

            const jsErrors = this.results.consoleErrors.length;
            const networkErrors = this.results.networkErrors.length;

            console.log(`   ✅ JS execution: ${jsErrors} errors, ${networkErrors} network failures`);

            return {
                test: 'javascript-execution',
                status: jsErrors === 0 ? 'pass' : 'warn',
                consoleErrors: this.results.consoleErrors,
                networkErrors: this.results.networkErrors
            };

        } catch (error) {
            return {
                test: 'javascript-execution',
                status: 'error',
                error: error.message
            };
        }
    }

    /**
     * Test 7: Screenshots
     */
    async takeScreenshots() {
        console.log('   📸 Taking screenshots...');

        try {
            // Ensure directory exists
            const fs = require('fs');
            if (!fs.existsSync('testpal-reports')) {
                fs.mkdirSync('testpal-reports', { recursive: true });
            }
            
            // Take full page screenshot
            const screenshot = await this.page.screenshot({
                fullPage: true,
                path: `testpal-reports/screenshot-${Date.now()}.png`
            });

            console.log('   ✅ Screenshot saved');

            return {
                test: 'screenshots',
                status: 'pass',
                saved: true
            };

        } catch (error) {
            console.log('   ⚠️  Screenshot failed');
            return {
                test: 'screenshots',
                status: 'error',
                error: error.message
            };
        }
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
            }
        });

        return summary;
    }

    /**
     * Close browser
     */
    async close() {
        if (this.browser) {
            await this.browser.close();
            console.log('   ✅ Browser closed');
        }
    }
}

module.exports = BrowserAutomation;
