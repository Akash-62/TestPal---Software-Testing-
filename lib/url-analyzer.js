/**
 * TESTPAL URL ANALYZER v2.0
 * Created by: Akash S (AI Engineer)
 * 
 * Analyzes live websites for:
 * - Security vulnerabilities
 * - Performance issues
 * - Accessibility problems
 * - SEO issues
 * - Browser console errors
 * - Network requests analysis
 * - Multi-page crawling
 * 
 * "Point me at any URL, I'll find the bugs."
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const AUTHOR = 'Akash S (AI Engineer)';

class URLAnalyzer {
    constructor() {
        this.browser = null;
        this.page = null;
        this.crawledPages = new Set();
        this.maxPages = 10; // Max pages to crawl
        this.results = {
            url: '',
            timestamp: new Date().toISOString(),
            author: AUTHOR,
            security: [],
            performance: {},
            accessibility: [],
            seo: [],
            console: [],
            network: [],
            screenshots: [],
            crawledPages: [],
            links: []
        };
    }

    async analyze(url, options = {}) {
        console.log(`\n🌐 Analyzing: ${url}\n`);
        this.results.url = url;
        
        // Enable crawling if full mode
        const enableCrawl = options.fullMode || options.crawl;

        try {
            // Launch browser
            console.log('   🚀 Launching browser...');
            this.browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            this.page = await this.browser.newPage();

            // Setup listeners
            await this.setupListeners();

            // Set viewport
            await this.page.setViewport({ width: 1920, height: 1080 });

            // Navigate to URL
            console.log('   📡 Loading page...');
            const response = await this.page.goto(url, {
                waitUntil: 'networkidle2',
                timeout: options.timeout || 30000
            });

            this.results.performance.statusCode = response.status();
            this.results.performance.statusText = response.statusText();

            // Run all checks
            console.log('   🔒 Security scan...');
            await this.checkSecurity();

            console.log('   ⚡ Performance analysis...');
            await this.checkPerformance();

            console.log('   ♿ Accessibility check...');
            await this.checkAccessibility();

            console.log('   🔍 SEO analysis...');
            await this.checkSEO();
            
            // Discover links
            console.log('   🔗 Discovering links...');
            await this.discoverLinks(url);

            console.log('   📸 Taking screenshot...');
            await this.takeScreenshot(options.screenshotDir);
            
            // Multi-page crawling
            if (enableCrawl && this.results.links.length > 0) {
                console.log(`   🕷️  Crawling up to ${this.maxPages} pages...`);
                await this.crawlPages(url);
            }

            // Interactive testing
            if (options.interactive) {
                console.log('   🖱️  Interactive testing...');
                await this.interactiveTest();
            }

            console.log('   ✅ Analysis complete!\n');

        } catch (error) {
            this.results.error = error.message;
            console.error(`   ❌ Error: ${error.message}`);
        } finally {
            if (this.browser) {
                await this.browser.close();
            }
        }

        return this.generateReport();
    }
    
    async discoverLinks(baseUrl) {
        try {
            const baseUrlObj = new URL(baseUrl);
            const baseDomain = baseUrlObj.hostname;
            
            const links = await this.page.evaluate((baseDomain) => {
                const anchors = Array.from(document.querySelectorAll('a[href]'));
                return anchors
                    .map(a => a.href)
                    .filter(href => {
                        try {
                            const url = new URL(href);
                            return url.hostname === baseDomain || url.hostname.endsWith('.' + baseDomain);
                        } catch {
                            return false;
                        }
                    });
            }, baseDomain);
            
            // Unique links only
            this.results.links = [...new Set(links)].slice(0, 50);
            console.log(`      Found ${this.results.links.length} internal links`);
        } catch (error) {
            // Ignore link discovery errors
        }
    }
    
    async crawlPages(baseUrl) {
        const baseUrlObj = new URL(baseUrl);
        this.crawledPages.add(baseUrl);
        this.results.crawledPages.push({
            url: baseUrl,
            status: 'analyzed',
            isMain: true
        });
        
        let crawled = 1;
        
        for (const link of this.results.links) {
            if (crawled >= this.maxPages) break;
            if (this.crawledPages.has(link)) continue;
            
            try {
                // Skip non-HTML resources
                if (/\.(pdf|jpg|jpeg|png|gif|svg|css|js|ico|woff|woff2|ttf|eot)$/i.test(link)) {
                    continue;
                }
                
                this.crawledPages.add(link);
                
                const response = await this.page.goto(link, {
                    waitUntil: 'domcontentloaded',
                    timeout: 10000
                });
                
                const status = response.status();
                this.results.crawledPages.push({
                    url: link,
                    status: status,
                    statusText: status >= 400 ? 'Error' : 'OK'
                });
                
                // Check for broken pages
                if (status >= 400) {
                    this.results.security.push({
                        severity: status >= 500 ? 'major' : 'minor',
                        issue: `Broken page: ${link} (${status})`,
                        fix: 'Fix or remove broken links'
                    });
                }
                
                crawled++;
                process.stdout.write(`\r      Crawled: ${crawled}/${this.maxPages} pages`);
                
            } catch (error) {
                this.results.crawledPages.push({
                    url: link,
                    status: 'error',
                    error: error.message
                });
            }
        }
        
        console.log(`\n      ✅ Crawled ${crawled} pages total`);
    }

    async setupListeners() {
        // Capture console messages
        this.page.on('console', msg => {
            const type = msg.type();
            if (['error', 'warning'].includes(type)) {
                this.results.console.push({
                    type: type,
                    text: msg.text(),
                    location: msg.location()
                });
            }
        });

        // Capture network requests
        this.page.on('requestfailed', request => {
            this.results.network.push({
                type: 'failed',
                url: request.url(),
                failure: request.failure()?.errorText
            });
        });

        // Capture response errors
        this.page.on('response', response => {
            const status = response.status();
            if (status >= 400) {
                this.results.network.push({
                    type: 'error',
                    url: response.url(),
                    status: status
                });
            }
        });
    }

    async checkSecurity() {
        const issues = [];

        // Check for HTTPS
        if (!this.results.url.startsWith('https://')) {
            issues.push({
                severity: 'critical',
                issue: 'Site not using HTTPS',
                description: 'Data transmitted without encryption',
                fix: 'Enable SSL/TLS certificate'
            });
        }

        // Check security headers
        const response = await this.page.goto(this.results.url, { waitUntil: 'domcontentloaded' });
        const headers = response.headers();

        const securityHeaders = {
            'strict-transport-security': 'Missing HSTS header - vulnerable to downgrade attacks',
            'x-content-type-options': 'Missing X-Content-Type-Options - vulnerable to MIME sniffing',
            'x-frame-options': 'Missing X-Frame-Options - vulnerable to clickjacking',
            'content-security-policy': 'Missing CSP header - vulnerable to XSS attacks',
            'x-xss-protection': 'Missing XSS Protection header'
        };

        for (const [header, message] of Object.entries(securityHeaders)) {
            if (!headers[header]) {
                issues.push({
                    severity: header === 'content-security-policy' ? 'major' : 'minor',
                    issue: message,
                    fix: `Add ${header} header to server response`
                });
            }
        }

        // Check for exposed sensitive info in page
        const pageContent = await this.page.content();
        
        // API keys in HTML
        const apiKeyPatterns = [
            { pattern: /sk-[a-zA-Z0-9]{20,}/, name: 'OpenAI API Key' },
            { pattern: /gsk_[a-zA-Z0-9]{20,}/, name: 'Groq API Key' },
            { pattern: /AIza[a-zA-Z0-9_-]{35}/, name: 'Google API Key' },
            { pattern: /AKIA[A-Z0-9]{16}/, name: 'AWS Access Key' },
            { pattern: /sk_live_[a-zA-Z0-9]{20,}/, name: 'Stripe Live Key' }
        ];

        for (const { pattern, name } of apiKeyPatterns) {
            if (pattern.test(pageContent)) {
                issues.push({
                    severity: 'critical',
                    issue: `${name} exposed in page source`,
                    description: 'API key visible in HTML - can be stolen',
                    fix: 'Move API calls to backend server'
                });
            }
        }

        // Check for inline scripts (XSS risk)
        const inlineScripts = await this.page.$$eval('script:not([src])', scripts => scripts.length);
        if (inlineScripts > 5) {
            issues.push({
                severity: 'minor',
                issue: `${inlineScripts} inline scripts detected`,
                description: 'Many inline scripts increase XSS attack surface',
                fix: 'Move scripts to external files and use CSP'
            });
        }

        // Check for password fields without autocomplete=off
        const unsafePasswordFields = await this.page.$$eval(
            'input[type="password"]:not([autocomplete="off"]):not([autocomplete="new-password"])',
            fields => fields.length
        );
        if (unsafePasswordFields > 0) {
            issues.push({
                severity: 'minor',
                issue: 'Password field may be cached by browser',
                fix: 'Add autocomplete="new-password" to password inputs'
            });
        }

        this.results.security = issues;
    }

    async checkPerformance() {
        // Get performance metrics
        const metrics = await this.page.metrics();
        const performanceTiming = await this.page.evaluate(() => {
            const timing = performance.timing;
            return {
                loadTime: timing.loadEventEnd - timing.navigationStart,
                domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
                firstPaint: performance.getEntriesByType('paint')[0]?.startTime || 0,
                resourceCount: performance.getEntriesByType('resource').length
            };
        });

        this.results.performance = {
            ...this.results.performance,
            loadTime: performanceTiming.loadTime,
            domContentLoaded: performanceTiming.domContentLoaded,
            firstPaint: Math.round(performanceTiming.firstPaint),
            resourceCount: performanceTiming.resourceCount,
            jsHeapSize: Math.round(metrics.JSHeapUsedSize / 1024 / 1024 * 100) / 100 + ' MB'
        };

        // Performance issues
        const perfIssues = [];

        if (performanceTiming.loadTime > 3000) {
            perfIssues.push({
                severity: 'major',
                issue: `Slow page load: ${performanceTiming.loadTime}ms`,
                fix: 'Optimize images, enable caching, minimize JS/CSS'
            });
        }

        if (performanceTiming.resourceCount > 100) {
            perfIssues.push({
                severity: 'minor',
                issue: `Too many resources: ${performanceTiming.resourceCount}`,
                fix: 'Bundle resources, use lazy loading'
            });
        }

        // Check for large images
        const largeImages = await this.page.evaluate(() => {
            return Array.from(document.images)
                .filter(img => img.naturalWidth > 2000 || img.naturalHeight > 2000)
                .map(img => ({ src: img.src, width: img.naturalWidth, height: img.naturalHeight }));
        });

        if (largeImages.length > 0) {
            perfIssues.push({
                severity: 'minor',
                issue: `${largeImages.length} oversized images detected`,
                fix: 'Compress and resize images for web'
            });
        }

        this.results.performance.issues = perfIssues;
    }

    async checkAccessibility() {
        const issues = [];

        // Check for missing alt text
        const imagesWithoutAlt = await this.page.$$eval('img:not([alt])', imgs => imgs.length);
        if (imagesWithoutAlt > 0) {
            issues.push({
                severity: 'major',
                issue: `${imagesWithoutAlt} images missing alt text`,
                fix: 'Add descriptive alt attributes to all images'
            });
        }

        // Check for missing form labels
        const inputsWithoutLabels = await this.page.evaluate(() => {
            const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])');
            let count = 0;
            inputs.forEach(input => {
                const id = input.id;
                if (!id || !document.querySelector(`label[for="${id}"]`)) {
                    if (!input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
                        count++;
                    }
                }
            });
            return count;
        });

        if (inputsWithoutLabels > 0) {
            issues.push({
                severity: 'major',
                issue: `${inputsWithoutLabels} form inputs missing labels`,
                fix: 'Add <label for="id"> or aria-label to form inputs'
            });
        }

        // Check for missing language attribute
        const hasLang = await this.page.$eval('html', html => html.hasAttribute('lang'));
        if (!hasLang) {
            issues.push({
                severity: 'minor',
                issue: 'Missing lang attribute on <html>',
                fix: 'Add lang="en" (or appropriate language) to <html>'
            });
        }

        // Check heading hierarchy
        const headingIssues = await this.page.evaluate(() => {
            const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
            let issues = [];
            let lastLevel = 0;
            
            headings.forEach(h => {
                const level = parseInt(h.tagName[1]);
                if (level > lastLevel + 1) {
                    issues.push(`Skipped heading level: h${lastLevel} to h${level}`);
                }
                lastLevel = level;
            });
            
            const h1Count = document.querySelectorAll('h1').length;
            if (h1Count === 0) issues.push('Missing h1 heading');
            if (h1Count > 1) issues.push(`Multiple h1 headings (${h1Count})`);
            
            return issues;
        });

        headingIssues.forEach(issue => {
            issues.push({
                severity: 'minor',
                issue: issue,
                fix: 'Fix heading hierarchy (h1 → h2 → h3, etc.)'
            });
        });

        // Check color contrast (simplified)
        const lowContrastElements = await this.page.evaluate(() => {
            // Simplified check - just count very light text
            const elements = document.querySelectorAll('*');
            let count = 0;
            elements.forEach(el => {
                const style = getComputedStyle(el);
                const color = style.color;
                // Check for very light gray text
                if (color.includes('rgb') && color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)) {
                    const [, r, g, b] = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
                    if (parseInt(r) > 200 && parseInt(g) > 200 && parseInt(b) > 200) {
                        count++;
                    }
                }
            });
            return count;
        });

        if (lowContrastElements > 10) {
            issues.push({
                severity: 'minor',
                issue: 'Potential low contrast text detected',
                fix: 'Ensure text meets WCAG 2.1 contrast requirements (4.5:1)'
            });
        }

        this.results.accessibility = issues;
    }

    async checkSEO() {
        const issues = [];

        // Check meta tags
        const meta = await this.page.evaluate(() => {
            return {
                title: document.title,
                description: document.querySelector('meta[name="description"]')?.content,
                viewport: document.querySelector('meta[name="viewport"]')?.content,
                canonical: document.querySelector('link[rel="canonical"]')?.href,
                ogTitle: document.querySelector('meta[property="og:title"]')?.content,
                ogDescription: document.querySelector('meta[property="og:description"]')?.content,
                ogImage: document.querySelector('meta[property="og:image"]')?.content
            };
        });

        if (!meta.title || meta.title.length < 10) {
            issues.push({
                severity: 'major',
                issue: 'Missing or too short page title',
                fix: 'Add descriptive <title> (50-60 characters)'
            });
        } else if (meta.title.length > 60) {
            issues.push({
                severity: 'minor',
                issue: `Title too long (${meta.title.length} chars)`,
                fix: 'Keep title under 60 characters'
            });
        }

        if (!meta.description) {
            issues.push({
                severity: 'major',
                issue: 'Missing meta description',
                fix: 'Add <meta name="description" content="...">'
            });
        } else if (meta.description.length > 160) {
            issues.push({
                severity: 'minor',
                issue: `Meta description too long (${meta.description.length} chars)`,
                fix: 'Keep description under 160 characters'
            });
        }

        if (!meta.viewport) {
            issues.push({
                severity: 'major',
                issue: 'Missing viewport meta tag',
                fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">'
            });
        }

        if (!meta.canonical) {
            issues.push({
                severity: 'minor',
                issue: 'Missing canonical URL',
                fix: 'Add <link rel="canonical" href="...">'
            });
        }

        // Check Open Graph
        if (!meta.ogTitle || !meta.ogDescription) {
            issues.push({
                severity: 'minor',
                issue: 'Missing Open Graph tags',
                fix: 'Add og:title, og:description, og:image for social sharing'
            });
        }

        // Check for robots.txt
        try {
            const robotsUrl = new URL('/robots.txt', this.results.url).href;
            const robotsResponse = await this.page.goto(robotsUrl);
            if (robotsResponse.status() !== 200) {
                issues.push({
                    severity: 'minor',
                    issue: 'Missing robots.txt',
                    fix: 'Create robots.txt file'
                });
            }
        } catch (e) {}

        this.results.seo = issues;
        this.results.seo.meta = meta;
    }

    async takeScreenshot(dir) {
        const screenshotDir = dir || path.join(process.cwd(), 'testpal-reports');
        if (!fs.existsSync(screenshotDir)) {
            fs.mkdirSync(screenshotDir, { recursive: true });
        }

        const filename = `screenshot-${Date.now()}.png`;
        const filepath = path.join(screenshotDir, filename);
        
        await this.page.screenshot({ path: filepath, fullPage: false });
        this.results.screenshots.push(filepath);
    }

    async interactiveTest() {
        // Try clicking buttons and links
        const clickableElements = await this.page.$$('button, a[href], input[type="submit"]');
        
        for (let i = 0; i < Math.min(clickableElements.length, 5); i++) {
            try {
                const el = clickableElements[i];
                const text = await el.evaluate(e => e.textContent?.trim() || e.getAttribute('aria-label') || 'unknown');
                
                // Don't click external links or logout buttons
                const href = await el.evaluate(e => e.href || '');
                if (href && !href.startsWith(this.results.url)) continue;
                if (text.toLowerCase().includes('logout') || text.toLowerCase().includes('sign out')) continue;

                await el.click().catch(() => {});
                await this.page.waitForTimeout(500);
            } catch (e) {}
        }
    }

    generateReport() {
        // Calculate scores for each category
        const securityScore = this.calculateSecurityScore();
        const performanceScore = this.calculatePerformanceScore();
        const accessibilityScore = this.calculateAccessibilityScore();
        const seoScore = this.calculateSEOScore();
        
        const report = {
            url: this.results.url,
            timestamp: this.results.timestamp,
            summary: this.generateSummary(),
            security: {
                score: securityScore,
                passed: securityScore >= 80,
                issues: this.results.security.map(i => ({
                    severity: i.severity,
                    message: i.issue,
                    recommendation: i.fix
                }))
            },
            performance: {
                score: performanceScore,
                passed: performanceScore >= 80,
                pageLoadTime: this.results.performance.loadTime,
                resourceCount: this.results.performance.resourceCount || 0,
                totalSize: this.results.performance.totalSize || 0,
                issues: (this.results.performance.issues || []).map(i => ({
                    severity: i.severity,
                    message: i.issue
                }))
            },
            accessibility: {
                score: accessibilityScore,
                passed: accessibilityScore >= 80,
                issues: this.results.accessibility.map(i => ({
                    severity: i.severity,
                    message: i.issue,
                    recommendation: i.fix
                }))
            },
            seo: {
                score: seoScore,
                passed: seoScore >= 80,
                meta: this.results.seo.meta,
                issues: this.results.seo.filter(i => i.issue).map(i => ({
                    severity: i.severity,
                    message: i.issue,
                    recommendation: i.fix
                }))
            },
            browserTests: {
                passed: 0,
                failed: 0,
                tests: []
            },
            consoleErrors: this.results.console,
            networkErrors: this.results.network,
            screenshots: this.results.screenshots
        };

        return report;
    }
    
    calculateSecurityScore() {
        let score = 100;
        for (const issue of this.results.security) {
            if (issue.severity === 'critical') score -= 25;
            else if (issue.severity === 'major') score -= 10;
            else score -= 5;
        }
        return Math.max(0, score);
    }
    
    calculatePerformanceScore() {
        let score = 100;
        const loadTime = this.results.performance.loadTime || 0;
        
        // Penalize slow load times
        if (loadTime > 5000) score -= 30;
        else if (loadTime > 3000) score -= 20;
        else if (loadTime > 2000) score -= 10;
        
        // Penalize performance issues
        for (const issue of (this.results.performance.issues || [])) {
            if (issue.severity === 'major') score -= 10;
            else score -= 5;
        }
        
        return Math.max(0, score);
    }
    
    calculateAccessibilityScore() {
        let score = 100;
        for (const issue of this.results.accessibility) {
            if (issue.severity === 'major') score -= 15;
            else score -= 5;
        }
        return Math.max(0, score);
    }
    
    calculateSEOScore() {
        let score = 100;
        const seoIssues = this.results.seo.filter(i => i.issue);
        for (const issue of seoIssues) {
            if (issue.severity === 'major') score -= 15;
            else score -= 5;
        }
        return Math.max(0, score);
    }

    generateSummary() {
        const critical = [
            ...this.results.security.filter(i => i.severity === 'critical'),
        ].length;

        const major = [
            ...this.results.security.filter(i => i.severity === 'major'),
            ...this.results.accessibility.filter(i => i.severity === 'major'),
            ...this.results.seo.filter(i => i.severity === 'major'),
            ...(this.results.performance.issues || []).filter(i => i.severity === 'major')
        ].length;

        const minor = [
            ...this.results.security.filter(i => i.severity === 'minor'),
            ...this.results.accessibility.filter(i => i.severity === 'minor'),
            ...this.results.seo.filter(i => i.severity === 'minor'),
            ...(this.results.performance.issues || []).filter(i => i.severity === 'minor')
        ].length;

        const consoleErrors = this.results.console.filter(c => c.type === 'error').length;
        const networkErrors = this.results.network.length;

        return {
            totalIssues: critical + major + minor,
            critical,
            major,
            minor,
            consoleErrors,
            networkErrors,
            loadTime: this.results.performance.loadTime,
            status: critical > 0 ? 'CRITICAL' : major > 0 ? 'NEEDS ATTENTION' : 'GOOD'
        };
    }

    generateMarkdownReport() {
        const r = this.results;
        const summary = this.generateSummary();

        return `# 🌐 TESTPAL URL Analysis Report

**URL**: ${r.url}  
**Analyzed**: ${new Date(r.timestamp).toLocaleString()}  
**Status**: ${summary.status === 'CRITICAL' ? '🔴' : summary.status === 'NEEDS ATTENTION' ? '🟠' : '🟢'} ${summary.status}

---

## 📊 Summary

| Metric | Value |
|--------|-------|
| Total Issues | ${summary.totalIssues} |
| 🔴 Critical | ${summary.critical} |
| 🟠 Major | ${summary.major} |
| 🟡 Minor | ${summary.minor} |
| Console Errors | ${summary.consoleErrors} |
| Network Errors | ${summary.networkErrors} |
| Load Time | ${summary.loadTime}ms |

---

## 🔒 Security (${r.security.length} issues)

${r.security.length === 0 ? '✅ No security issues detected\n' : r.security.map(i => `
### ${i.severity === 'critical' ? '🔴' : i.severity === 'major' ? '🟠' : '🟡'} ${i.issue}
${i.description || ''}
**Fix**: ${i.fix}
`).join('\n')}

---

## ⚡ Performance

| Metric | Value |
|--------|-------|
| Load Time | ${r.performance.loadTime}ms |
| DOM Ready | ${r.performance.domContentLoaded}ms |
| First Paint | ${r.performance.firstPaint}ms |
| Resources | ${r.performance.resourceCount} |
| JS Heap | ${r.performance.jsHeapSize} |
| Status | ${r.performance.statusCode} ${r.performance.statusText} |

${(r.performance.issues || []).map(i => `
- ${i.severity === 'major' ? '🟠' : '🟡'} ${i.issue} → ${i.fix}
`).join('')}

---

## ♿ Accessibility (${r.accessibility.length} issues)

${r.accessibility.length === 0 ? '✅ No accessibility issues detected\n' : r.accessibility.map(i => `
- ${i.severity === 'major' ? '🟠' : '🟡'} **${i.issue}** → ${i.fix}
`).join('')}

---

## 🔍 SEO (${r.seo.filter(i => i.issue).length} issues)

**Page Title**: ${r.seo.meta?.title || 'Missing'}  
**Description**: ${r.seo.meta?.description || 'Missing'}  
**Viewport**: ${r.seo.meta?.viewport ? '✅' : '❌'}  
**Canonical**: ${r.seo.meta?.canonical ? '✅' : '❌'}  
**Open Graph**: ${r.seo.meta?.ogTitle ? '✅' : '❌'}

${r.seo.filter(i => i.issue).map(i => `
- ${i.severity === 'major' ? '🟠' : '🟡'} ${i.issue} → ${i.fix}
`).join('')}

---

## 🖥️ Console Errors (${r.console.length})

${r.console.length === 0 ? '✅ No console errors\n' : r.console.map(c => `
- [${c.type.toUpperCase()}] ${c.text}
`).join('')}

---

## 🌐 Network Errors (${r.network.length})

${r.network.length === 0 ? '✅ No network errors\n' : r.network.map(n => `
- ${n.type}: ${n.url} ${n.status || n.failure || ''}
`).join('')}

---

*Generated by TESTPAL v7.1.1 URL Analyzer | Created by Akash S (AI Engineer)*
`;
    }
}

module.exports = URLAnalyzer;
