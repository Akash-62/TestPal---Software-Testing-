# Contributing to TESTPAL

Thank you for your interest in contributing to TESTPAL! We welcome contributions from the community.

## 🚀 Getting Started

### Prerequisites
- Node.js >= 14.0.0
- npm or yarn
- Git

### Development Setup
```bash
# 1. Fork the repository
# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/testpal-ai.git
cd testpal-ai

# 3. Install dependencies
npm install

# 4. Create a branch
git checkout -b feature/your-feature-name

# 5. Make your changes
# ...

# 6. Test your changes
npm test
node bin/testpal.js --version

# 7. Commit and push
git add .
git commit -m "feat: add your feature"
git push origin feature/your-feature-name

# 8. Open a Pull Request
```

---

## 📝 Code Standards

### Naming Conventions
- **Files**: `kebab-case.js` (e.g., `git-security-checker.js`)
- **Classes**: `PascalCase` (e.g., `GitSecurityChecker`)
- **Functions**: `camelCase` (e.g., `sanitizePath`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `MAX_FILE_SIZE`)

### Code Style
```javascript
// ✅ Good
class SecurityChecker {
    /**
     * Check if file is secure
     * @param {string} filePath - Path to file
     * @returns {boolean} - True if secure
     */
    isSecure(filePath) {
        if (!filePath) {
            throw new Error('File path required');
        }
        return this.performCheck(filePath);
    }
}

// ❌ Bad
class security_checker {
    isSecure(fp) {
        return this.performCheck(fp);
    }
}
```

### Documentation
All functions and classes must have JSDoc comments:

```javascript
/**
 * Description of what this function does
 * 
 * @param {Type} paramName - Description of parameter
 * @param {Type} [optionalParam] - Optional parameter
 * @returns {Type} - Description of return value
 * @throws {Error} - When error occurs
 * 
 * @example
 * const result = myFunction('input');
 * console.log(result); // Expected output
 */
```

---

## 🧪 Testing

### Writing Tests
Create tests in `test/` directory:

```javascript
// test/git-security-checker.test.js
const GitSecurityChecker = require('../lib/git-security-checker');

describe('GitSecurityChecker', () => {
    it('should detect git repository', () => {
        const checker = new GitSecurityChecker('.');
        expect(checker.isGitRepo).toBe(true);
    });

    it('should sanitize file paths', () => {
        const checker = new GitSecurityChecker('.');
        const result = checker.sanitizeFileName('test.js');
        expect(result).toBe('test.js');
    });

    it('should reject malicious paths', () => {
        const checker = new GitSecurityChecker('.');
        expect(() => {
            checker.sanitizeFileName('../../../etc/passwd');
        }).toThrow();
    });
});
```

### Running Tests
```bash
npm test
```

---

## 🐛 Bug Reports

### Before Submitting
1. Check existing issues
2. Try latest version: `npm install -g testpal-ai@latest`
3. Collect reproduction steps

### Bug Report Template
```markdown
**Description**
Clear description of the bug

**To Reproduce**
1. Run `testpal analyze my-project`
2. See error...

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- TESTPAL version: 7.1.0
- Node.js version: 18.0.0
- OS: Windows 11 / macOS 13 / Ubuntu 22.04
- Project framework: React / Vue / Express

**Additional Context**
Any relevant logs or screenshots
```

---

## ✨ Feature Requests

### Feature Request Template
```markdown
**Problem**
What problem does this solve?

**Proposed Solution**
How would you implement it?

**Alternatives**
What other approaches did you consider?

**Additional Context**
Why is this important?
```

---

## 🎯 Adding New Detection Rules

### Rule Structure
```javascript
// In lib/testpal-brain.js
{
    id: 'SEC-XXX',                    // Unique ID
    severity: 'critical',             // critical | major | minor
    message: 'Short description',     // User-facing message
    fix: 'How to fix this issue',     // Actionable fix
    baseConfidence: 0.9,              // 0.0 to 1.0
    fileTypes: ['javascript'],        // Applicable file types
    pattern: /regex-pattern/,         // Detection regex
    
    // Optional: Exclude false positives
    exclude: (line, content, ctx) => {
        return ctx.isTestFile || line.includes('// safe');
    },
    
    // Optional: Requires specific context
    requiresContext: (ctx) => {
        return ctx.hasDatabase;  // Only run if DB present
    },
    
    // Optional: Dynamic confidence
    calculateConfidence: (line, context) => {
        if (context.isFrontendOnly) return 0.2;
        return 0.9;
    }
}
```

### Testing Your Rule
```javascript
// test/rules/sec-xxx.test.js
describe('SEC-XXX: Your Rule Name', () => {
    it('should detect the issue', () => {
        const code = `const x = unsafeCode();`;
        const issues = brain.analyze(code, 'test.js');
        expect(issues).toContainRule('SEC-XXX');
    });

    it('should not flag safe code', () => {
        const code = `const x = safeCode();`;
        const issues = brain.analyze(code, 'test.js');
        expect(issues).not.toContainRule('SEC-XXX');
    });

    it('should respect context', () => {
        // Test with different frameworks
        const reactCode = `<div>{userInput}</div>`;
        const issues = brain.analyze(reactCode, 'App.jsx', {
            hasReact: true
        });
        expect(issues).toHaveLength(0); // Safe in React
    });
});
```

---

## 🏆 Recognition

Contributors will be:
- Listed in README.md
- Mentioned in release notes
- Credited in commit history

Top contributors may be invited to join the core team!

---

## 📜 Code of Conduct

### Our Standards
- Be respectful and inclusive
- Accept constructive criticism
- Focus on what's best for the project
- Show empathy towards others

### Unacceptable Behavior
- Harassment or discrimination
- Trolling or insulting comments
- Personal or political attacks
- Publishing private information

---

## 🤝 Pull Request Process

### Before Submitting
- [ ] Tests pass locally
- [ ] Code follows style guide
- [ ] JSDoc comments added
- [ ] README updated (if needed)
- [ ] CHANGELOG updated

### PR Template
```markdown
**Description**
What does this PR do?

**Related Issue**
Fixes #123

**Type of Change**
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

**Testing**
How did you test this?

**Checklist**
- [ ] Tests pass
- [ ] Code documented
- [ ] No lint errors
- [ ] README updated
```

---

## 📞 Questions?

- Open a [Discussion](https://github.com/akashs/testpal-ai/discussions)
- Join our [Discord](https://discord.gg/testpal) (coming soon)
- Email: contribute@testpal-ai.com

---

**Thank you for making TESTPAL better! 🙏**
