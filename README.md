# 🧪 TESTPAL v7.1.2

**AI-Powered Testing Agent with Framework Intelligence**

[![npm version](https://img.shields.io/npm/v/testpal-ai.svg)](https://www.npmjs.com/package/testpal-ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)

> *Security analysis that understands your framework and learns from its mistakes*

---

## 📋 Table of Contents

- [Why TESTPAL?](#why-testpal)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Features](#features)
- [Detection Rules](#detection-rules)
- [Usage Examples](#usage-examples)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Why TESTPAL?

Traditional security tools produce 30-40% false positives. TESTPAL uses framework intelligence and context-aware analysis to achieve **<5% false positive rate**.

### The Difference

```javascript
// ❌ Other Tools: "SQL INJECTION!"
// ✅ TESTPAL: "This is JSX, it's safe"
<button aria-label={`Click ${count} times`}>Click</button>

// ❌ Other Tools: Miss this
// ✅ TESTPAL: "CRITICAL: HuggingFace token exposed!"
const HF_TOKEN = "hf_xxxxxxxxxxxxx";
```

### Key Advantages

| Feature | Traditional Tools | TESTPAL |
|---------|------------------|---------|
| Framework Detection | ❌ | ✅ React, Vue, Express, Next.js |
| Context-Aware Analysis | ❌ | ✅ Multi-factor confidence scoring |
| False Positive Rate | 30-40% | <5% |
| Secret Detection | 5-10 patterns | 30+ patterns |
| Git History Scanning | ❌ | ✅ |
| Self-Learning | ❌ | ✅ |

---

## 🚀 Installation

```bash
# Global (recommended)
npm install -g testpal-ai

# Local
npm install --save-dev testpal-ai
```

**Requirements:** Node.js 14.0.0 or higher

---

## ⚡ Quick Start

### Basic Usage

```bash
# Interactive mode
testpal

# Analyze current directory
testpal analyze .

# Test a website
testpal url https://example.com

# Full project test (with runtime)
testpal test .
```

### Example Output

```
🧠 Framework-Aware Analysis
📦 Detected: React v18.2.0 (Frontend-only)
🗄️ Database: None detected (SQL checks disabled)
📁 Files analyzed: 234 JavaScript/TypeScript files
⏱️  Time: 3.2s

🔒 SECURITY ISSUES FOUND: 3
  🔴 CRITICAL: 0
  🟠 MAJOR: 2
  🟡 MINOR: 1

Report saved: testpal-reports/report-2025-12-09.md
```

---

## ✨ Features

### 1. Framework Intelligence

Automatically detects your stack and applies relevant rules:

- **Frontend:** React, Vue.js, Next.js, Angular
- **Backend:** Express, Fastify, Nest.js, Koa
- **Databases:** PostgreSQL, MySQL, MongoDB, Prisma, Sequelize
- **Testing:** Jest, Mocha, Cypress, Playwright

### 2. Git Security Scanner (NEW in v7.1)

Scans your entire git history for exposed secrets:

```bash
🔒 Git Security Verification
⚠️  Found 2 issues

🔴 CRITICAL: .env in git history (commit abc123)
└─ Fix: git filter-repo --path .env --invert-paths
   ⚠️  ROTATE ALL KEYS IMMEDIATELY!

🟠 MAJOR: .env not in .gitignore
└─ Fix: echo ".env*" >> .gitignore
```

### 3. 30+ Secret Detection Patterns

| Category | Patterns |
|----------|----------|
| **AI/ML** | OpenAI, Anthropic, HuggingFace, Cohere |
| **Cloud** | AWS, Azure, Google Cloud, Cloudflare |
| **Payment** | Stripe, PayPal, Square |
| **Auth** | Auth0, Firebase, Supabase |
| **VCS** | GitHub, GitLab, Bitbucket |
| **Databases** | MongoDB, PostgreSQL, Redis |
| **General** | JWT, SSH keys, Generic API keys |

### 4. Smart Confidence Scoring

```
Confidence Formula:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Pattern Match:        40%
Context Validation:   25%
Framework Awareness:  20%
File Type Relevance:  15%

Example:
├─ SQL in JSX:              5% (false positive)
├─ SQL without DB:         20% (no database)
├─ SQL with ORM:           60% (ORM handles it)
└─ Raw SQL concatenation:  95% (REAL ISSUE)
```

### 5. False Positive Learning

```bash
# Mark false positive
testpal learn false-positive SEC-003 "JSX template is safe"

# View statistics
testpal learn stats

# Export/Import for team
testpal learn export team-learnings.json
testpal learn import team-learnings.json
```

---

## 🔍 Detection Rules

### 🔴 CRITICAL (10 Rules)
- API keys/tokens exposed (30+ patterns)
- Hardcoded credentials
- .env files in git
- Database connection strings
- JWT signing keys
- SSH private keys

### 🟠 MAJOR (15 Rules)
- SQL injection (context-aware)
- XSS vulnerabilities
- Missing CSRF protection
- Insecure token storage
- Missing rate limiting
- Prompt injection (LLM apps)
- Unhandled promise rejections

### 🟡 MINOR (20+ Rules)
- Loose equality (`==` vs `===`)
- Debug logs in production
- Empty catch blocks
- Missing error boundaries
- Long functions (>50 lines)
- Unused imports
- TODO/FIXME comments

---

## 💡 Usage Examples

### Analyze Specific Files

```bash
# Single file
testpal analyze src/auth/login.js

# Pattern matching
testpal analyze "src/**/*.jsx"

# With exclusions
testpal analyze . --exclude "node_modules/**,*.test.js"
```

### Full Project Test

```bash
testpal test .

# This will:
# 1. Detect framework
# 2. Start dev server
# 3. Run static analysis
# 4. Run browser tests
# 5. Generate report
# 6. Stop server
```

### Website Security Scan

```bash
# Quick scan
testpal url https://example.com

# Full crawl
testpal url https://example.com --full

# Checks: XSS, CORS, CSP, Cookies, SSL/TLS, Headers
```

---

## ⚙️ Configuration

Create `.testpalrc.json` in your project root:

```json
{
  "exclude": [
    "node_modules/**",
    "dist/**",
    "*.test.js"
  ],
  "rules": {
    "SEC-003": "off",
    "SEC-007": "warn"
  },
  "thresholds": {
    "critical": 0,
    "major": 5,
    "minor": 20
  },
  "output": {
    "format": "markdown",
    "path": "./testpal-reports"
  }
}
```

### Inline Suppression

```javascript
// testpal-ignore SEC-003
const query = `SELECT ${safeColumn} FROM users`;

// testpal-ignore-file
// Suppress all rules for this file
```

---

## 📊 Performance

| Metric | Before v7.0 | v7.1.2 | Improvement |
|--------|-------------|--------|-------------|
| False Positive Rate | 33% | <5% | -28% |
| True Positive Rate | 72% | 94% | +22% |
| Framework Detection | 0% | 95% | +95% |
| Secret Patterns | 12 | 30+ | +150% |

### Speed Benchmarks

| Project Size | Files | Time |
|--------------|-------|------|
| Small | 50 | 0.8s |
| Medium | 200 | 3.2s |
| Large | 1000 | 14.5s |
| Enterprise | 5000+ | 58s |

---

## 🤝 Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Quick Start

```bash
git clone https://github.com/Akash-62/TestPal---Software-Testing-.git
cd TestPal---Software-Testing-
npm install
npm test
```

### Adding Rules

```javascript
// In lib/testpal-brain.js
{
    id: 'SEC-XXX',
    severity: 'critical',
    message: 'Description',
    fix: 'How to fix',
    baseConfidence: 0.9,
    fileTypes: ['javascript', 'typescript'],
    pattern: /dangerous-pattern/gi
}
```

---

## 🛣️ Roadmap

### v7.2 (Q1 2025)
- VS Code extension
- GitHub Action
- Real-time analysis
- 40%+ test coverage

### v7.3 (Q2 2025)
- More frameworks (Svelte, Astro)
- CI/CD API
- Custom rules
- Docker scanning

### v8.0 (Q3 2025)
- AI-powered fixes
- Auto PR generation
- Enterprise features
- Cloud dashboard

---

## 📝 License

MIT License - Copyright © 2024-2025 Akash S

---

## 🙏 Acknowledgments

- [Puppeteer](https://pptr.dev/) - Browser automation
- [JSDOM](https://github.com/jsdom/jsdom) - HTML/DOM parsing
- [Axios](https://axios-http.com/) - HTTP client
- [Jest](https://jestjs.io/) - Testing framework

---

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/Akash-62/TestPal---Software-Testing-/issues)
- **Discussions:** [GitHub Discussions](https://github.com/Akash-62/TestPal---Software-Testing-/discussions)
- **npm:** [testpal-ai](https://www.npmjs.com/package/testpal-ai)

---

## ⭐ Show Your Support

If TESTPAL helped you, please star the repo!

[![GitHub stars](https://img.shields.io/github/stars/Akash-62/TestPal---Software-Testing-?style=social)](https://github.com/Akash-62/TestPal---Software-Testing-)

---

<div align="center">

**Made with ❤️ for developers**

[npm](https://www.npmjs.com/package/testpal-ai) • [GitHub](https://github.com/Akash-62/TestPal---Software-Testing-) • [Issues](https://github.com/Akash-62/TestPal---Software-Testing-/issues)

</div>
