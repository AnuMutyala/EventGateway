import winston from 'winston';

const { combine, timestamp, json, colorize, simple } = winston.format;

const isDev = process.env.NODE_ENV === 'development';

export const logger = winston.createLogger({
  level: isDev ? 'debug' : 'info',
  format: combine(
    timestamp(),
    isDev ? combine(colorize(), simple()) : json()
  ),
  transports: [
    new winston.transports.Console(),
  ],
});
