import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const services = [
  {
    name: "Frontend",
    executable: path.join(projectRoot, "node_modules", "vite", "bin", "vite.js"),
    args: [],
  },
  {
    name: "Backend",
    executable: path.join(projectRoot, "node_modules", "nodemon", "bin", "nodemon.js"),
    args: [
      "--watch",
      path.join(projectRoot, "backend", "src"),
      "--watch",
      path.join(projectRoot, "backend", "db", "dbconfig.js"),
      "--ignore",
      path.join(projectRoot, "backend", "uploads", "**"),
      path.join(projectRoot, "backend", "src", "server.js"),
    ],
  },
];

const children = [];
let stopping = false;

function stopServices(signal = "SIGTERM") {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill(signal);
  }
}

for (const service of services) {
  const child = spawn(process.execPath, [service.executable, ...service.args], {
    cwd: projectRoot,
    stdio: "inherit",
  });

  children.push(child);

  child.on("error", (error) => {
    console.error(`[${service.name}] Não foi possível iniciar: ${error.message}`);
    process.exitCode = 1;
    stopServices();
  });

  child.on("exit", (code, signal) => {
    if (!stopping) {
      console.log(`[${service.name}] encerrou. Finalizando os demais processos.`);
      process.exitCode = code ?? 1;
      stopServices(signal ?? "SIGTERM");
    }
  });
}

process.on("SIGINT", () => stopServices("SIGINT"));
process.on("SIGTERM", () => stopServices("SIGTERM"));
