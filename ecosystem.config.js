module.exports = {
    apps: [{
        name: 'backend',
        script: './dist/backend/main.js',
        exec_mode: 'fork',
        instances: 1,
    }],
};