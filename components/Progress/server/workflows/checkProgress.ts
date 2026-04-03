import type { ClipAlgolia } from 'documents/clip';
import type { ServerActionResponse } from 'hooks/server';
import type { Domain as IngestDomain } from 'ingestion-tables/components/helpers';
import updateCheckDisposition from 'ingestion-tables/footage/[domain]/[id]/server/workflows/updateCheckDisposition';
import {
  publishCheckAlgolia as relationPublishCheckAlgolia,
  unPublishCheckAlgolia as relationUnPublishCheckAlgolia,
} from 'publish-tables/footage/[domain]/[id]/[subdomain]/[subId]/server/workflows';
import {
  publishCheckAlgolia,
  publishCheckDdb,
  publishCheckKeystone,
  unPublishCheckAlgolia,
  unPublishCheckDdb,
} from 'publish-tables/footage/[domain]/[id]/server/workflows';
import type { ZodFormattedError } from 'zod';
import type { CheckProgressPayload, PublishIngestItem } from '../actions';

export type CheckProgressData = Readonly<{
  stillToCheck: PublishIngestItem[];
  /** Used by the progress bar captioning. **/
  current: PublishIngestItem | null;
  problems: (PublishIngestItem & { description: string })[];
}>;

const MAX_TIME = 3_000;

/**
 * This "long polling" function does a couple of special things. It:
 *   - Sets a maximum polling time
 *   - Responds with an array of items not yet checked (kind of pagination but with more freedom).
 */
export default async function checkProgress({
  toCheck,
}: CheckProgressPayload): Promise<ServerActionResponse<CheckProgressData>> {
  let current = toCheck[0];
  const checked: PublishIngestItem[] = []; // Basically, exclude timed-out items.
  const problems: CheckProgressData['problems'] = [];

  const startTime = Date.now();

  for (const item of toCheck) {
    if (Date.now() - startTime >= MAX_TIME) break;

    try {
      if ('subdomain' in item) {
        const { operation, domain, id, subdomain, subId } = item;

        if (
          !['clip', 'collection', 'model', 'scene'].includes(domain) ||
          ![
            'clip-in-collx',
            'clip-in-model',
            'clip-in-scene',
            'collx-in-clip',
            'collx-in-collx',
            'model-in-clip',
          ].includes(subdomain)
        )
          return {
            subtype: 'error',
            message: `Unknown domain or subdomain: ${domain} ${subdomain}`,
          };

        // Note: We're managing only Algolia when it comes to relations, at this point; not ideal, but we're bowing to pressure.
        switch (operation) {
          case 'publish': {
            const response = await relationPublishCheckAlgolia({
              domain,
              id,
              subdomain,
              subId,
            });

            current = item;
            // If server timed out, we will want to try again.
            if (response.subtype !== 'timeout') checked.push(item);

            break;
          }

          case 'unpublish': {
            const response = await relationUnPublishCheckAlgolia({
              domain,
              id,
              subdomain,
              subId,
            });

            current = item;
            // If server timed out, we will want to try again.
            if (response.subtype !== 'timeout') checked.push(item);

            break;
          }

          default:
            return {
              subtype: 'error',
              message: `Unknown operation: ${operation}`,
            };
        }
      } else {
        const { operation, domain, id } = item;

        if (!['clip', 'collection', 'model', 'scene'].includes(domain))
          return {
            subtype: 'error',
            message: `Unknown domain: ${domain}`,
          };

        switch (operation) {
          case 'publish': {
            const keystoneResponse = await publishCheckKeystone({ domain, id });
            if (keystoneResponse.message.startsWith('Validation')) {
              problems.push({
                ...item,
                description: 'There are data issues in Keystone.',
              });

              checked.push(item);
              current = item;

              continue;
            }

            const ddbResponse = await publishCheckDdb({ domain, id });
            if (ddbResponse.message.startsWith('Transformation'))
              problems.push({
                ...item,
                description:
                  'There are issues transforming Keystone data into reports.',
              });

            const algoliaResponse = await publishCheckAlgolia({ domain, id });
            if (algoliaResponse.message.startsWith('Transformation'))
              problems.push({
                ...item,
                description:
                  'legal' in
                  (
                    algoliaResponse as Required<
                      Extract<
                        ServerActionResponse<ZodFormattedError<ClipAlgolia>>,
                        { subtype: 'success' }
                      >
                    >
                  ).data
                    ? 'There may be a legal issue with a model.'
                    : 'Something did not pass publish requirements.',
              });

            current = item;
            // If server timed out, we will want to try again.
            if (
              !(
                algoliaResponse.subtype === 'timeout' || // Checking this first, as it is the usual suspect.
                keystoneResponse.subtype === 'timeout' ||
                ddbResponse.subtype === 'timeout'
              )
            ) {
              checked.push(item);
            }

            break;
          }

          case 'unpublish': {
            const ddbResponse = await unPublishCheckDdb({ domain, id });
            if (ddbResponse.message.startsWith('Unpublish'))
              problems.push({
                ...item,
                description: 'Failure to unpublish in Reports.',
              });

            const algoliaResponse = await unPublishCheckAlgolia({ domain, id });

            current = item;
            // If server timed out, we will want to try again.
            if (
              !(
                algoliaResponse.subtype === 'timeout' || // Checking this first, as it is the usual suspect.
                ddbResponse.subtype === 'timeout'
              )
            )
              checked.push(item);

            break;
          }

          case 'ingest': {
            const response = await updateCheckDisposition({
              domain: domain as IngestDomain,
              id,
            });
            if (
              response.subtype === 'success' &&
              Object.values(response.data ?? {}).filter((val) =>
                val?.startsWith('attachment'),
              )?.length < 5 // Cf. /ingestion-tables/components/helpers.
            )
              problems.push({
                ...item,
                description: 'Failed to apply required metadata to assets.',
              });

            current = item;
            // If server timed out, we will want to try again.
            if (response.subtype !== 'timeout') checked.push(item);

            break;
          }

          default:
            return {
              subtype: 'error',
              message: `Unknown operation: ${operation}`,
            };
        }
      }
    } catch (error) {
      console.error(error);
      return {
        subtype: 'error',
        message: `Server responded with: ${(error as Error).message}`,
      };
    }
  }

  return {
    subtype: 'success',
    message: 'Progress so far',
    data: Object.freeze({
      stillToCheck: determineStillToCheck(toCheck, checked),
      current: current,
      problems,
    }),
  } as Extract<ServerActionResponse<CheckProgressData>, { subtype: 'success' }>;
}

function determineStillToCheck(
  toCheck: CheckProgressPayload['toCheck'],
  checked: PublishIngestItem[],
): PublishIngestItem[] {
  return toCheck.filter((item) =>
    'subdomain' in item
      ? !checked.find(
          // @ts-expect-error TypeScript befuddled by destructure below.
          ({ operation, domain, id, subdomain, subId }) =>
            item.operation === operation &&
            item.domain === domain &&
            item.id === id &&
            item.subdomain === subdomain &&
            item.subId === subId,
        )
      : !checked.find(
          ({ operation, domain, id }) =>
            item.operation === operation &&
            item.domain === domain &&
            item.id === id,
        ),
  );
}
