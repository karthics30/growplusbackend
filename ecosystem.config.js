module.exports = {
    apps: [
      {
        name: "my-nest-app",
        script: "npm",
        args: "start",
        cwd: "C:/sites/HRMS/hrms-backend/infra-ts/infra-ts", // Make sure this points to the correct project folder
        watch: false, // PM2 handles restarts
        env: {
          NODE_ENV: "local",
        },
      },
    ],
  };
  