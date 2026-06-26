import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOG_DIR = path.join(__dirname, "../../logs");

// Create logs directory if it doesn't exist
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const getTimestamp = () => new Date().toISOString();

const logToFile = (level, message) => {
  const date = new Date().toISOString().split("T")[0];
  const logFile = path.join(LOG_DIR, `${date}.log`);
  const logMessage = `[${getTimestamp()}] [${level.toUpperCase()}] ${message}\n`;
  
  fs.appendFileSync(logFile, logMessage, "utf8");
};

const logger = {
  info: (message) => {
    const formattedMessage = `[INFO] ${message}`;
    console.log(formattedMessage);
    logToFile("info", message);
  },
  error: (message, error) => {
    const errorMessage = error ? `${message} - ${error.stack || error}` : message;
    const formattedMessage = `\x1b[31m[ERROR] ${errorMessage}\x1b[0m`;
    console.error(formattedMessage);
    logToFile("error", errorMessage);
  },
  warn: (message) => {
    const formattedMessage = `\x1b[33m[WARN] ${message}\x1b[0m`;
    console.warn(formattedMessage);
    logToFile("warn", message);
  },
  debug: (message) => {
    if (process.env.NODE_ENV !== "production") {
      const formattedMessage = `\x1b[34m[DEBUG] ${message}\x1b[0m`;
      console.log(formattedMessage);
      logToFile("debug", message);
    }
  }
};

export default logger;
