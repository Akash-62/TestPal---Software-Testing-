const fs = require('fs');
const path = require('path');

class ProjectDetector {
    constructor(projectPath) {
        this.projectPath = path.resolve(projectPath);
    }

    detect() {
        console.log('🔍 Detecting project...');

        // Check for Node.js project
        const nodeProject = this.detectNodeProject();
        if (nodeProject) return nodeProject;

        // Check for Python project
        const pythonProject = this.detectPythonProject();
        if (pythonProject) return pythonProject;

        // Check for Java project
        const javaProject = this.detectJavaProject();
        if (javaProject) return javaProject;

        return {
            type: 'unknown',
            detected: false,
            message: 'Could not detect project type'
        };
    }

    detectNodeProject() {
        const packageJsonPath = path.join(this.projectPath, 'package.json');

        if (!fs.existsSync(packageJsonPath)) {
            return null;
        }

        try {
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

            const framework = this.detectNodeFramework(packageJson);
            const scripts = packageJson.scripts || {};

            // Determine start command
            let startCommand = null;
            let devCommand = null;

            if (scripts.dev) devCommand = 'npm run dev';
            if (scripts.start) startCommand = 'npm run start';

            const command = devCommand || startCommand || 'npm start';

            // Detect port
            const port = this.detectPort(packageJson, framework);

            // Check for API/UI
            const hasAPI = this.hasBackend(this.projectPath, packageJson);
            const hasUI = this.hasFrontend(this.projectPath, packageJson);

            return {
                type: 'nodejs',
                framework,
                detected: true,
                packageManager: this.detectPackageManager(),
                startCommand: command,
                buildCommand: scripts.build ? 'npm run build' : null,
                testCommand: scripts.test ? 'npm test' : null,
                port,
                hasAPI,
                hasUI,
                dependencies: packageJson.dependencies || {},
                devDependencies: packageJson.devDependencies || {},
                name: packageJson.name,
                version: packageJson.version
            };
        } catch (error) {
            console.error('Error reading package.json:', error.message);
            return null;
        }
    }

    detectNodeFramework(packageJson) {
        const deps = {
            ...packageJson.dependencies,
            ...packageJson.devDependencies
        };

        // Check for specific frameworks
        if (deps.next) return 'Next.js';
        if (deps.vite) return 'Vite';
        if (deps['react-scripts']) return 'Create React App';
        if (deps.nuxt) return 'Nuxt';
        if (deps.vue && deps.vite) return 'Vue + Vite';
        if (deps.vue) return 'Vue';
        if (deps.react) return 'React';
        if (deps.express) return 'Express';
        if (deps.fastify) return 'Fastify';
        if (deps.koa) return 'Koa';
        if (deps['@nestjs/core']) return 'NestJS';
        if (deps.angular) return 'Angular';

        return 'Node.js';
    }

    detectPort(packageJson, framework) {
        // Check scripts for port
        const scripts = packageJson.scripts || {};

        for (const script of Object.values(scripts)) {
            const portMatch = script.match(/--port[= ](\d+)/);
            if (portMatch) return parseInt(portMatch[1]);

            const portEnvMatch = script.match(/PORT=(\d+)/);
            if (portEnvMatch) return parseInt(portEnvMatch[1]);
        }

        // Default ports by framework
        const defaultPorts = {
            'Next.js': 3000,
            'Vite': 5173,
            'Create React App': 3000,
            'Vue': 8080,
            'Express': 3000,
            'NestJS': 3000,
            'Angular': 4200
        };

        return defaultPorts[framework] || 3000;
    }

    hasBackend(projectPath, packageJson) {
        const deps = {
            ...packageJson.dependencies,
            ...packageJson.devDependencies
        };

        // Check for backend frameworks
        if (deps.express || deps.fastify || deps.koa || deps['@nestjs/core']) {
            return true;
        }

        // Check for API directories
        const apiPaths = ['api', 'server', 'backend', 'src/api', 'src/server'];
        for (const apiPath of apiPaths) {
            if (fs.existsSync(path.join(projectPath, apiPath))) {
                return true;
            }
        }

        return false;
    }

    hasFrontend(projectPath, packageJson) {
        const deps = {
            ...packageJson.dependencies,
            ...packageJson.devDependencies
        };

        // Check for frontend frameworks
        if (deps.react || deps.vue || deps.angular || deps.svelte) {
            return true;
        }

        // Check for UI directories
        const uiPaths = [
            'src/components',
            'src/pages',
            'components',
            'pages',
            'public',
            'client'
        ];

        for (const uiPath of uiPaths) {
            if (fs.existsSync(path.join(projectPath, uiPath))) {
                return true;
            }
        }

        return false;
    }

    detectPackageManager() {
        // Check for lock files
        if (fs.existsSync(path.join(this.projectPath, 'pnpm-lock.yaml'))) {
            return 'pnpm';
        }
        if (fs.existsSync(path.join(this.projectPath, 'yarn.lock'))) {
            return 'yarn';
        }
        if (fs.existsSync(path.join(this.projectPath, 'package-lock.json'))) {
            return 'npm';
        }
        return 'npm';
    }

    detectPythonProject() {
        const requirementsPath = path.join(this.projectPath, 'requirements.txt');
        const managePyPath = path.join(this.projectPath, 'manage.py');
        const appPyPath = path.join(this.projectPath, 'app.py');

        if (!fs.existsSync(requirementsPath) &&
            !fs.existsSync(managePyPath) &&
            !fs.existsSync(appPyPath)) {
            return null;
        }

        let framework = 'Python';
        let startCommand = 'python app.py';
        let port = 5000;

        // Django
        if (fs.existsSync(managePyPath)) {
            framework = 'Django';
            startCommand = 'python manage.py runserver';
            port = 8000;
        }
        // Flask
        else if (fs.existsSync(appPyPath)) {
            const content = fs.readFileSync(appPyPath, 'utf-8');
            if (content.includes('Flask')) {
                framework = 'Flask';
                startCommand = 'python app.py';
                port = 5000;
            }
        }

        return {
            type: 'python',
            framework,
            detected: true,
            startCommand,
            port,
            hasAPI: true,
            hasUI: fs.existsSync(path.join(this.projectPath, 'templates'))
        };
    }

    detectJavaProject() {
        const pomPath = path.join(this.projectPath, 'pom.xml');
        const gradlePath = path.join(this.projectPath, 'build.gradle');

        if (fs.existsSync(pomPath)) {
            return {
                type: 'java',
                framework: 'Maven',
                detected: true,
                startCommand: 'mvn spring-boot:run',
                port: 8080,
                hasAPI: true,
                hasUI: false
            };
        }

        if (fs.existsSync(gradlePath)) {
            return {
                type: 'java',
                framework: 'Gradle',
                detected: true,
                startCommand: './gradlew bootRun',
                port: 8080,
                hasAPI: true,
                hasUI: false
            };
        }

        return null;
    }

    detectEnvironment() {
        const envPath = path.join(this.projectPath, '.env');
        const envExamplePath = path.join(this.projectPath, '.env.example');

        if (fs.existsSync(envPath)) {
            return { hasEnv: true, path: envPath };
        }
        if (fs.existsSync(envExamplePath)) {
            return { hasEnv: false, examplePath: envExamplePath };
        }

        return { hasEnv: false };
    }
}

module.exports = ProjectDetector;
