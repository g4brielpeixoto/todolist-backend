import { createLogger, format, transports } from 'winston';

const { combine, timestamp, json, errors } = format;

const logger = createLogger({
  level: 'info', // Log info level and above
  format: combine(
    errors({ stack: true }), // Log the stack trace for errors
    timestamp(),
    json() // Use JSON format for easier parsing by log aggregators like CloudWatch
  ),
  transports: [
    new transports.Console({
      format: combine(
        format.colorize(), // Colorize for better readability in local console
        format.simple()    // Simple format for local console
      ),
    }),
  ],
});

export default logger;
