import { Worker } from 'bullmq';
import type { Redis } from 'ioredis';
import type { Logger } from 'pino';
import { request } from 'undici';
import { prisma, OcrStatus } from '@giapha/db';

interface OcrJob {
  documentId: string;
  councilId: string;
}

const AI_URL = process.env.AI_SERVICE_URL ?? 'http://localhost:8001';

export function startOcrWorker(connection: Redis, log: Logger): Worker<OcrJob> {
  const worker = new Worker<OcrJob>(
    'ocr',
    async (job) => {
      const { documentId } = job.data;
      log.info({ documentId, attempt: job.attemptsMade + 1 }, 'ocr.start');

      const doc = await prisma.ocrDocument.findUnique({
        where: { id: documentId },
        include: { source: true, page: true },
      });
      if (!doc) throw new Error(`OcrDocument ${documentId} not found`);

      await prisma.ocrDocument.update({
        where: { id: documentId },
        data: { status: OcrStatus.RUNNING, startedAt: new Date() },
      });

      try {
        const s3Key = doc.page?.s3Key ?? doc.source.originalS3Key;
        if (!s3Key) throw new Error('no s3 key on source/page');

        const res = await request(`${AI_URL}/v1/ocr/run`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            s3_key: s3Key,
            pipeline: doc.pipeline,
            transliterate: true,
          }),
        });
        if (res.statusCode >= 300) {
          throw new Error(`ai-service ${res.statusCode}: ${await res.body.text()}`);
        }
        const out = (await res.body.json()) as {
          model_version: string;
          mean_confidence: number;
          raw_han: string;
          transliteration: string | null;
          vietnamese: string | null;
          regions: Array<{
            x: number; y: number; width: number; height: number;
            read_order: number;
            text_han: string;
            text_han_viet: string | null;
            text_vietnamese: string | null;
            confidence: number;
          }>;
        };

        await prisma.$transaction([
          prisma.ocrDocument.update({
            where: { id: documentId },
            data: {
              status: OcrStatus.SUCCEEDED,
              finishedAt: new Date(),
              modelVersion: out.model_version,
              meanConfidence: out.mean_confidence,
              rawHan: out.raw_han,
              transliteration: out.transliteration,
              vietnamese: out.vietnamese,
            },
          }),
          prisma.ocrRegion.deleteMany({ where: { documentId } }),
          prisma.ocrRegion.createMany({
            data: out.regions.map((r) => ({
              documentId,
              x: r.x,
              y: r.y,
              width: r.width,
              height: r.height,
              readOrder: r.read_order,
              textHan: r.text_han,
              textHanViet: r.text_han_viet,
              textVietnamese: r.text_vietnamese,
              confidence: r.confidence,
            })),
          }),
        ]);

        log.info({ documentId, n_regions: out.regions.length }, 'ocr.success');
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await prisma.ocrDocument.update({
          where: { id: documentId },
          data: { status: OcrStatus.FAILED, finishedAt: new Date(), errorMessage: msg },
        });
        throw err;
      }
    },
    { connection, concurrency: 2 },
  );

  worker.on('failed', (job, err) => {
    log.error({ jobId: job?.id, err: err.message }, 'ocr.failed');
  });
  return worker;
}
