const { spawn } = require('child_process');
const http = require('http');
const https = require('https');

class RuntimeManager {
    constructor(projectConfig) {
        this.config = projectConfig;
        this.process = null;
        this.startTime = null;
        this.logs = {
            stdout: [],
            stderr: []
        };
    }

    async start() {
        console.log('\n🚀 Starting project...');
        console.log(`   Command: ${this.config.startCommand}`);
        console.log(`   Port: ${this.config.port}`);

        return new Promise((resolve, reject) => {
            const [command, ...args] = this.config.startCommand.split(' ');

            this.process = spawn(command, args, {
                cwd: this.config.projectPath || process.cwd(),
                shell: true,
                stdio: ['pipe', 'pipe', 'pipe']
            });

            this.startTime = Date.now();

            // Capture stdout
            this.process.stdout.on('data', (data) => {
                const output = data.toString();
                this.logs.stdout.push(output);

                // Look for ready indicators
                if (this.isServerReady(output)) {
                    console.log('   ✅ Server output detected');
                }
            });

            // Capture stderr
            this.process.stderr.on('data', (data) => {
                const output = data.toString();
                this.logs.stderr.push(output);

                // Some frameworks log to stderr (like Vite)
                if (this.isServerReady(output)) {
                    console.log('   ✅ Server output detected');
                }
            });

            // Handle process exit
            this.process.on('exit', (code) => {
                if (code !== 0 && code !== null) {
                    console.error(`   ❌ Process exited with code ${code}`);
                }
            });

            // Handle errors
            this.process.on('error', (error) => {
                console.error(`   ❌ Error starting process: ${error.message}`);
                reject(error);
            });

            // Wait for server to be ready
            this.waitForServer()
                .then(() => {
                    const startupTime = ((Date.now() - this.startTime) / 1000).toFixed(1);
                    console.log(`   ✅ Project ready (${startupTime}s)`);
                    resolve({
                        process: this.process,
                        url: `http://localhost:${this.config.port}`,
                        startupTime
                    });
                })
                .catch(reject);
        });
    }

    isServerReady(output) {
        const readyIndicators = [
            'ready',
            'listening',
            'started',
            'server running',
            'compiled successfully',
            'local:',
            'localhost'
        ];

        return readyIndicators.some(indicator =>
            output.toLowerCase().includes(indicator)
        );
    }

    async waitForServer(maxAttempts = 60, interval = 500) {
        console.log(`   ⏳ Waiting for http://localhost:${this.config.port}...`);

        for (let i = 0; i < maxAttempts; i++) {
            try {
                const healthy = await this.checkHealth();
                if (healthy) {
                    return true;
                }
            } catch (error) {
                // Server not ready yet, continue waiting
            }

            // Show progress dots
            if (i % 4 === 0 && i > 0) {
                process.stdout.write('.');
            }

            await this.sleep(interval);
        }

        throw new Error(`Server did not start within ${(maxAttempts * interval) / 1000}s`);
    }

    async checkHealth() {
        return new Promise((resolve) => {
            const url = `http://localhost:${this.config.port}`;

            const req = http.get(url, (res) => {
                // Any response (even 404) means server is up
                resolve(true);
            });

            req.on('error', () => {
                resolve(false);
            });

            req.setTimeout(1000, () => {
                req.destroy();
                resolve(false);
            });
        });
    }

    async testEndpoint(endpoint = '/') {
        return new Promise((resolve) => {
            const url = `http://localhost:${this.config.port}${endpoint}`;

            http.get(url, (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        body: data,
                        success: res.statusCode >= 200 && res.statusCode < 400
                    });
                });
            }).on('error', (error) => {
                resolve({
                    status: 0,
                    error: error.message,
                    success: false
                });
            });
        });
    }

    async stop() {
        if (!this.process) {
            return;
        }

        console.log('\n🛑 Stopping project...');

        return new Promise((resolve) => {
            this.process.on('exit', () => {
                console.log('   ✅ Project stopped');
                this.process = null;
                resolve();
            });

            // Try graceful shutdown first
            this.process.kill('SIGTERM');

            // Force kill after 5 seconds
            setTimeout(() => {
                if (this.process) {
                    this.process.kill('SIGKILL');
                }
            }, 5000);
        });
    }

    getLogs() {
        return {
            stdout: this.logs.stdout.join(''),
            stderr: this.logs.stderr.join(''),
            combined: [...this.logs.stdout, ...this.logs.stderr].join('')
        };
    }

    getErrors() {
        const errorKeywords = ['error', 'failed', 'exception', 'fatal'];

        return this.logs.stderr.filter(line =>
            errorKeywords.some(keyword =>
                line.toLowerCase().includes(keyword)
            )
        );
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    isRunning() {
        return this.process !== null && !this.process.killed;
    }

    getUptime() {
        if (!this.startTime) return 0;
        return Date.now() - this.startTime;
    }
}

module.exports = RuntimeManager;
