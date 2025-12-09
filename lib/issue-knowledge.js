/**
 * TESTPAL v2.5 ELITE - Issue Knowledge Database
 * Comprehensive fix suggestions, test cases, and analysis for each issue type
 */

module.exports = {
    'Potential SQL injection': {
        codeExample: `// BEFORE (UNSAFE):
const query = \`SELECT * FROM users WHERE id = '\${userId}'\`;
const results = await db.query(query);

// AFTER (SAFE - Parameterized Queries):
const query = 'SELECT * FROM users WHERE id = ?';
const results = await db.query(query, [userId]);

// OR using ORM (Sequelize/TypeORM):
const results = await User.findAll({ where: { id: userId } });

// OR using prepared statements:
const stmt = await db.prepare('SELECT * FROM users WHERE id = ?');
const results = await stmt.get(userId);`,
        approach: 'Replace ALL string concatenation in SQL queries with parameterized queries. Use ORM when possible. Add input validation as defense-in-depth. Never trust user input.',
        sideEffects: ['All SQL queries need updating', 'May reveal hidden type mismatches', 'Input validation might reject edge cases', 'Performance usually improves (query plan caching)'],
        testType: 'security + integration',
        testPseudocode: `describe('SQL Injection Prevention', () => {
  test('should reject malicious SQL', async () => {
    const payloads = [
      "' OR '1'='1' --",
      "'; DROP TABLE users; --",
      "1' UNION SELECT * FROM passwords--"
    ];
    
    for (const payload of payloads) {
      await expect(queryDatabase(payload)).rejects.toThrow();
    }
  });
  
  test('should handle special characters safely', async () => {
    const safeName = "O'Brien";
    const result = await queryDatabase(safeName);
    expect(result).toBeDefined();
    expect(result.name).toBe(safeName);
  });
  
  test('should use parameterized queries', () => {
    const query = getQuery();
    expect(query).toContain('?');
    expect(query).not.toMatch(/\\$\\{.*\\}/);
  });
});`
    },
    
    'Potential XSS vulnerability': {
        codeExample: `// BEFORE (UNSAFE):
element.innerHTML = userInput;
document.write(userData);

// AFTER (SAFE):
// Option 1: DOMPurify for HTML content
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userInput);

// Option 2: textContent for plain text (best)
element.textContent = userInput;

// Option 3: Framework escaping (React)
<div>{userInput}</div> // Auto-escaped

// Option 4: Manual escaping
function escapeHtml(text) {
  const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'};
  return text.replace(/[&<>"']/g, m => map[m]);
}
element.textContent = escapeHtml(userInput);`,
        approach: 'Use DOMPurify for HTML sanitization. Prefer textContent over innerHTML for plain text. Let React/Vue handle escaping automatically. Add Content-Security-Policy headers.',
        sideEffects: ['HTML formatting may be stripped', 'Some legitimate content might be blocked', 'Sanitization adds processing overhead (<1ms)', 'May need whitelist configuration'],
        testType: 'security + E2E',
        testPseudocode: `describe('XSS Prevention', () => {
  test('should block script injection', () => {
    const malicious = '<script>alert("XSS")</script>';
    render(malicious);
    expect(document.querySelector('script')).toBeNull();
  });
  
  test('should sanitize event handlers', () => {
    const malicious = '<img src=x onerror="alert(1)">';
    render(malicious);
    const img = document.querySelector('img');
    expect(img.onerror).toBeNull();
  });
  
  test('should allow safe HTML', () => {
    const safe = '<b>Bold</b> and <i>italic</i>';
    render(safe);
    expect(document.querySelector('b')).toBeDefined();
  });
});`
    },
    
    'Hardcoded credential detected': {
        codeExample: `// BEFORE (UNSAFE):
const apiKey = 'sk-1234567890abcdef';
const dbPassword = 'MySecretP@ss';

// AFTER (SAFE):
const apiKey = process.env.API_KEY;
const dbPassword = process.env.DB_PASSWORD;

// .env file (NOT in git):
// API_KEY=sk-1234567890abcdef
// DB_PASSWORD=MySecretP@ss

// .gitignore:
.env
.env.local
*.key
*.pem

// For production, use secret management:
// - AWS Secrets Manager
// - Azure Key Vault
// - HashiCorp Vault
// - Kubernetes Secrets`,
        approach: 'Move all secrets to environment variables immediately. Rotate all exposed credentials. Add .env to .gitignore. Use secret management in production. Add pre-commit hooks to prevent secrets.',
        sideEffects: ['All exposed credentials must be rotated', 'Deployment scripts need env var setup', 'Local development requires .env file', 'CI/CD needs secret injection'],
        testType: 'security + static analysis',
        testPseudocode: `describe('Secret Management', () => {
  test('should not contain hardcoded secrets', () => {
    const files = getAllSourceFiles();
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content).not.toMatch(/password\\s*=\\s*['"][^'"]{8,}['"]/i);
      expect(content).not.toMatch(/api[_-]?key\\s*=\\s*['"][^'"]{8,}['"]/i);
      expect(content).not.toMatch(/secret\\s*=\\s*['"][^'"]{8,}['"]/i);
    }
  });
  
  test('should load from environment', () => {
    expect(process.env.API_KEY).toBeDefined();
    expect(config.apiKey).toBe(process.env.API_KEY);
  });
});`
    },
    
    'console.log found': {
        codeExample: `// REMOVE debug logs:
// console.log('User data:', user); // DELETE
// console.debug('API response:', response); // DELETE

// REPLACE with proper logging:
import logger from './logger';
logger.debug('User data:', user); // Only logs in development
logger.info('User logged in:', user.id);
logger.error('Login failed:', error);

// OR use conditional logging:
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}

// Configure build tools to remove console:
// vite.config.ts:
export default {
  build: {
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  }
};`,
        approach: 'Remove all console.log statements. Use structured logging framework (Winston, Pino) that can be disabled in production. Configure build tools to strip console calls.',
        sideEffects: ['Loss of debug output', 'Need logging framework setup', 'Build configuration changes'],
        testType: 'integration',
        testPseudocode: `describe('Production Build', () => {
  test('should not contain console.log', () => {
    const bundle = fs.readFileSync('dist/bundle.js', 'utf-8');
    expect(bundle).not.toContain('console.log');
    expect(bundle).not.toContain('console.debug');
  });
  
  test('should use logger in development', () => {
    process.env.NODE_ENV = 'development';
    const output = captureLog(() => logger.debug('test'));
    expect(output).toContain('test');
  });
  
  test('should not log in production', () => {
    process.env.NODE_ENV = 'production';
    const output = captureLog(() => logger.debug('test'));
    expect(output).toBe('');
  });
});`
    },
    
    'Use === instead of ==': {
        codeExample: `// BEFORE:
if (value == 0) { } // 0 == "0" is true!
if (obj == null) { } // Only acceptable case

// AFTER:
if (value === 0) { } // Strict equality
if (obj === null || obj === undefined) { }
// OR for null/undefined check:
if (obj == null) { } // Only acceptable use of ==

// Examples of == problems:
0 == "0" // true (should be false)
null == undefined // true
"  \\t\\n " == 0 // true!

// Fix with ===:
0 === "0" // false (correct)
null === undefined // false (correct)`,
        approach: 'Replace all == with === except deliberate null/undefined checks. Enable ESLint eqeqeq rule. Add TypeScript strict mode for compile-time type checking.',
        sideEffects: ['May reveal hidden type bugs', 'Some comparisons need explicit conversion', 'Null checks need both null and undefined'],
        testType: 'unit',
        testPseudocode: `describe('Strict Equality', () => {
  test('should not use loose equality', () => {
    const code = fs.readFileSync('src/index.ts', 'utf-8');
    const matches = code.match(/[^=!]==(?!=)/g) || [];
    // Allow == null checks
    const nullChecks = (code.match(/==\\s*null/g) || []).length;
    expect(matches.length - nullChecks).toBe(0);
  });
  
  test('should handle type differences', () => {
    expect(0 === "0").toBe(false);
    expect(null === undefined).toBe(false);
  });
});`
    },
    
    generic: {
        codeExample: '// Review code at flagged location and apply appropriate fixes',
        approach: 'Manual code review required to determine best fix strategy based on specific context',
        sideEffects: ['Context-dependent - test thoroughly after fixing'],
        testType: 'integration',
        testPseudocode: '// Add appropriate tests after determining fix strategy'
    }
};
