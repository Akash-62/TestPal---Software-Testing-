#!/usr/bin/env node

/**
 * TESTPAL v7.1.0 - AI-Powered Testing Agent (Hardened Security Edition)
 * Created by: Akash S (AI Engineer)
 * 
 * Two Powerful Modes:
 * 1. Local Project Testing - Full code analysis
 * 2. URL Website Testing - Live site crawling
 */

const { spawn } = require('child_process');
const path = require('path');
const readline = require('readline');

const args = process.argv.slice(2);
const VERSION = '7.1.2';
const AUTHOR = 'Akash S (AI Engineer)';

// ═══════════════════════════════════════════════════════════════
// BANNER
// ═══════════════════════════════════════════════════════════════

function showBanner() {
    console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║   ████████╗███████╗███████╗████████╗██████╗  █████╗ ██╗           ║
║   ╚══██╔══╝██╔════╝██╔════╝╚══██╔══╝██╔══██╗██╔══██╗██║           ║
║      ██║   █████╗  ███████╗   ██║   ██████╔╝███████║██║           ║
║      ██║   ██╔══╝  ╚════██║   ██║   ██╔═══╝ ██╔══██║██║           ║
║      ██║   ███████╗███████║   ██║   ██║     ██║  ██║███████╗      ║
║      ╚═╝   ╚══════╝╚══════╝   ╚═╝   ╚═╝     ╚═╝  ╚═╝╚══════╝      ║
║                                                                   ║
║              🤖 AI-Powered Testing Agent v${VERSION}                 ║
║              👨‍💻 Created by: ${AUTHOR}                    ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
`);
}

// ═══════════════════════════════════════════════════════════════
// INTERACTIVE MODE SELECTION
// ═══════════════════════════════════════════════════════════════

async function showModeSelection() {
    showBanner();
    
    console.log(`
┌─────────────────────────────────────────────────────────────────┐
│                    SELECT TESTING MODE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   [1] 🧪 LOCAL PROJECT TESTING                                  │
│       • Full source code analysis                               │
│       • 🧠 SMART: Framework-aware detection                     │
│       • 🎯 SMART: Only relevant security checks                 │
│       • ✅ 95%+ accuracy (reduced false positives)              │
│       • Auto-detect: React, Vue, Express, etc.                  │
│       • Best for: Your own projects                             │
│                                                                 │
│   [2] 🌐 URL WEBSITE TESTING                                    │
│       • Live website crawling                                   │
│       • Security headers & SSL check                            │
│       • Performance & load time analysis                        │
│       • SEO & accessibility audit                               │
│       • Best for: Any public website                            │
│                                                                 │
│   [3] 📊 SHOW LEARNING STATS                                    │
│       • View false positive reports                             │
│       • See rule accuracy statistics                            │
│                                                                 │
│   [4] ❌ EXIT                                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
`);

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('  Enter your choice (1/2/3/4): ', (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

async function promptForPath() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('  Enter project path (or press Enter for current directory): ', (answer) => {
            rl.close();
            resolve(answer.trim() || '.');
        });
    });
}

async function promptForURL() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('  Enter website URL (e.g., https://example.com): ', (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

async function promptForCrawl() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('  Enable multi-page crawling? (y/n): ', (answer) => {
            rl.close();
            resolve(answer.trim().toLowerCase() === 'y');
        });
    });
}

// ═══════════════════════════════════════════════════════════════
// HELP
// ═══════════════════════════════════════════════════════════════

if (args.includes('--help') || args.includes('-h')) {
    showBanner();
    console.log(`
USAGE:
  testpal                      Interactive mode selection
  testpal <path>               Test local project
  testpal url <website>        Test live website

URL OPTIONS:
  testpal url <site>           Quick analysis
  testpal url <site> --full    Full analysis with crawling
  testpal url <site> --crawl   Crawl multiple pages

LOCAL OPTIONS:
  testpal test <path>          Full test with browser
  testpal analyze <path>       Static analysis only

OTHER:
  testpal learn stats          Show AI learning statistics
  testpal --version            Show version
  testpal --help               Show this help

EXAMPLES:
  testpal                              # Interactive mode
  testpal ./my-project                 # Test local project
  testpal url https://google.com       # Test website
  testpal url https://site.com --crawl # Crawl & test

Created by: ${AUTHOR}
`);
    process.exit(0);
}

// ═══════════════════════════════════════════════════════════════
// VERSION
// ═══════════════════════════════════════════════════════════════

if (args.includes('--version') || args.includes('-v')) {
    const scriptPath = path.join(__dirname, 'testpal-test.js');
    spawn(process.execPath, [scriptPath, '--version'], { stdio: 'inherit' });
    return;
}

// ═══════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════

async function main() {
    const scriptPath = path.join(__dirname, 'testpal-test.js');
    const originalPath = path.resolve(__dirname, '..');

    // Direct URL command
    if (args[0] === 'url') {
        const url = args[1];
        if (!url) {
            console.log('\n❌ Missing URL! Usage: testpal url https://example.com\n');
            process.exit(1);
        }
        
        const urlArgs = ['url', url];
        if (args.includes('--full') || args.includes('--crawl')) {
            urlArgs.push('--full');
        }
        urlArgs.push('--original-path=' + originalPath);
        
        const proc = spawn(process.execPath, [scriptPath, ...urlArgs], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        return;
    }

    // Direct test command
    if (args[0] === 'test') {
        const targetDir = args[1] || '.';
        const proc = spawn(process.execPath, [
            scriptPath, 'test', path.resolve(targetDir), '--original-path=' + originalPath
        ], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        return;
    }

    // Direct analyze command
    if (args[0] === 'analyze') {
        const targetDir = args[1] || '.';
        const proc = spawn(process.execPath, [
            scriptPath, 'analyze', path.resolve(targetDir), '--original-path=' + originalPath
        ], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        return;
    }

    // Learn commands
    if (args[0] === 'learn') {
        const learnArgs = ['learn', ...args.slice(1)];
        const proc = spawn(process.execPath, [scriptPath, ...learnArgs], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        return;
    }

    // Direct path provided
    if (args.length > 0 && !args[0].startsWith('-')) {
        const targetDir = args[0];
        const proc = spawn(process.execPath, [
            scriptPath, 'test', path.resolve(targetDir), '--original-path=' + originalPath
        ], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        return;
    }

    // ═══════════════════════════════════════════════════════════════
    // INTERACTIVE MODE - No arguments provided
    // ═══════════════════════════════════════════════════════════════
    
    const choice = await showModeSelection();

    if (choice === '1') {
        // Local Project Testing
        console.log('\n🧪 LOCAL PROJECT TESTING\n');
        const targetPath = await promptForPath();
        
        console.log(`\n🚀 Starting analysis of: ${path.resolve(targetPath)}\n`);
        
        const proc = spawn(process.execPath, [
            scriptPath, 'test', path.resolve(targetPath), '--original-path=' + originalPath
        ], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        
    } else if (choice === '2') {
        // URL Website Testing
        console.log('\n🌐 URL WEBSITE TESTING\n');
        const url = await promptForURL();
        
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            console.log('\n❌ Invalid URL! Must start with http:// or https://\n');
            process.exit(1);
        }
        
        const enableCrawl = await promptForCrawl();
        
        console.log(`\n🚀 Starting analysis of: ${url}`);
        if (enableCrawl) console.log('   📄 Multi-page crawling enabled\n');
        
        const urlArgs = ['url', url];
        if (enableCrawl) urlArgs.push('--full');
        urlArgs.push('--original-path=' + originalPath);
        
        const proc = spawn(process.execPath, [scriptPath, ...urlArgs], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        
    } else if (choice === '3') {
        // Show Learning Stats
        console.log('\n📊 LEARNING STATISTICS\n');
        const learnArgs = ['learn', 'stats', '--original-path=' + originalPath];
        const proc = spawn(process.execPath, [scriptPath, ...learnArgs], { stdio: 'inherit' });
        proc.on('exit', (code) => process.exit(code));
        
    } else if (choice === '4') {
        console.log('\n👋 Goodbye!\n');
        process.exit(0);
    } else {
        console.log('\n❌ Invalid choice. Please enter 1, 2, 3, or 4.\n');
        process.exit(1);
    }
}

main().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
});
