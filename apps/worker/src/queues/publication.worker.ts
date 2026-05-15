import { Worker } from 'bullmq';
import type { Redis } from 'ioredis';
import type { Logger } from 'pino';
import { prisma, PublicationStatus } from '@giapha/db';

interface RenderJob {
  publicationId: string;
  councilId: string;
}

/**
 * Render a Publication to:
 *   - A4 PDF song ngữ Hán–Việt (typeset by LaTeX + xelatex with a CJK
 *     and a Vietnamese font, or by `@react-pdf/renderer` + paged.js).
 *   - A0 cây phả hệ (D3 layout → SVG → PDF/PNG cuộn in lớn).
 *
 * This stub merely flips status to RENDERING → PAID-style flow.
 */
export function startPublicationRenderWorker(connection: Redis, log: Logger): Worker<RenderJob> {
  const worker = new Worker<RenderJob>(
    'publication-render',
    async (job) => {
      const { publicationId } = job.data;
      log.info({ publicationId }, 'pub.render.start');

      // TODO: read snapshot, run renderer, upload PDFs, update fields.
      await prisma.publication.update({
        where: { id: publicationId },
        data: { status: PublicationStatus.RENDERING },
      });

      log.info({ publicationId }, 'pub.render.done-stub');
    },
    { connection, concurrency: 1 },
  );

  worker.on('failed', (job, err) => {
    log.error({ jobId: job?.id, err: err.message }, 'pub.render.failed');
  });
  return worker;
}
