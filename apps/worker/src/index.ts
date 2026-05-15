import { Redis } from 'ioredis';
import pino from 'pino';
import { startOcrWorker } from './queues/ocr.worker';
import { startPublicationRenderWorker } from './queues/publication.worker';

const log = pino({ level: process.env.LOG_LEVEL ?? 'info' });

const connection = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const ocr = startOcrWorker(connection, log);
const pub = startPublicationRenderWorker(connection, log);

const shutdown = async (signal: string) => {
  log.info({ signal }, 'worker shutting down');
  await Promise.allSettled([ocr.close(), pub.close()]);
  await connection.quit();
  process.exit(0);
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

log.info('giapha-worker ready');
