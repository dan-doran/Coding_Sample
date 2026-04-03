'use client';

import { Container, Progress, Stack, Table, Text, Title } from '@mantine/core';
import { useNetwork } from '@mantine/hooks';
import { initialActionState, type ServerActionResponse } from 'hooks/server';
import { startTransition, useActionState, useEffect, useState } from 'react';
import ProblemRow from './ProblemRow';
import {
  checkProgressAction,
  type CheckProgressPayload,
  PublishIngestItem,
} from './server/actions';
import type { CheckProgressData } from './server/workflows/checkProgress';

type PublishIngestProgressProps = Pick<CheckProgressPayload, 'toCheck'>;

export default function PublishProgress({
  toCheck,
}: PublishIngestProgressProps) {
  const [checkAgain, setCheckAgain] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [completed, setCompleted] = useState<number>(0);
  const [current, setCurrent] = useState<PublishIngestItem | null>(null);
  const [problems, setProblems] = useState<CheckProgressData['problems']>([]);
  const [stillToCheck, setStillToCheck] =
    useState<PublishIngestItem[]>(toCheck);

  const [state, dispatch] = useActionState<
    ServerActionResponse<CheckProgressData>,
    CheckProgressPayload
  >(checkProgressAction, initialActionState);

  const getProgress = () =>
    Math.min(Math.ceil((completed / toCheck.length) * 100), 100); // Ensure whole numbers no higher than 100.

  const getProblems = () => {
    const latestProblems = [
      ...problems,
      ...(
        state as Extract<
          ServerActionResponse<CheckProgressData>,
          { subtype: 'success' }
        >
      ).data!.problems,
    ];
    const uniqueProblems: typeof problems = [];
    for (const problem of latestProblems) {
      if (
        !uniqueProblems.find(
          (alreadyFiled) =>
            alreadyFiled.operation === problem.operation &&
            alreadyFiled.domain === problem.domain &&
            alreadyFiled.id === problem.id &&
            alreadyFiled.description === problem.description &&
            (alreadyFiled as Extract<PublishIngestItem, { type?: 'relation' }>)
              .subdomain ===
              (problem as Extract<PublishIngestItem, { type?: 'relation' }>)
                .subdomain &&
            (alreadyFiled as Extract<PublishIngestItem, { type?: 'relation' }>)
              .subId ===
              (problem as Extract<PublishIngestItem, { type?: 'relation' }>)
                .subId,
        )
      )
        uniqueProblems.push(problem);
    }

    return uniqueProblems;
  };

  const getCompleted = () =>
    Math.max(
      toCheck.length -
        (
          state as Extract<
            ServerActionResponse<CheckProgressData>,
            { subtype: 'success' }
          >
        ).data!.stillToCheck.length,
      completed,
    ); // Smooth out the bumps.

  useEffect(() => {
    if (state.subtype === 'error') {
      setProgress(0);
      setCheckAgain(false);
    } else if (!toCheck.length || progress === 100) {
      setCheckAgain(false);
    } else if (checkAgain) {
      // See server/workflows/checkProgress for "long" polling implementation details.
      startTransition(() => dispatch({ toCheck: stillToCheck }));

      if (state.subtype === 'success') {
        setProgress(getProgress());
        setCompleted(getCompleted());
        setCurrent(state.data!.current);
        setProblems(getProblems());
        setStillToCheck(state.data!.stillToCheck);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const { online } = useNetwork();

  return (
    <Container size={980 /* for some reason */}>
      <Stack align={'center'} gap={'xl'}>
        <section>
          <Stack align={'center'}>
            <Title order={2} fw={400} ff={'var(--font-barlow)'}>
              {
                progress === 100
                  ? toCheck.length // done
                  : state.subtype !== 'error'
                    ? completed // in progress
                    : 0 // initial, error, or indeterminate
              }{' '}
              of {toCheck.length} Tasks Complete
            </Title>

            <Stack gap={'0.3rem'}>
              <Progress
                value={progress}
                animated={!online /* visual indicator of network issues */}
                size={'xl'}
                color={'blue.6'}
                w={'45rem'}
                radius={'lg'}
                styles={{
                  root:
                    state.subtype === 'error'
                      ? { outline: '1px solid var(--mantine-color-error)' }
                      : undefined,
                }}
              />
              <Text size={'xs'} c={'dimmed'} mx={'0.3rem'}>
                {
                  !toCheck.length || progress === 100
                    ? 'Finished.' // done
                    : state.subtype === 'initial'
                      ? 'Initiating…' // no progress
                      : state.subtype === 'error'
                        ? 'Hmm, some kind of issue reaching the server?' // error
                        : state.subtype === 'success' && current !== null
                          ? 'subdomain' in current
                            ? `${current.operation === 'unpublish' ? 'Unpublishing' : 'Publishing'} ${current.subdomain.split('-')[0]} ${current.subId} in ${current.subdomain.split('-')[2]} ${current.id}…`
                            : `${current.operation === 'ingest' ? 'Setting Content-Disposition on' : current.operation === 'unpublish' ? 'Unpublishing' : 'Publishing'} ${current.domain} ${current.id}…`
                          : '' // indeterminate
                }
              </Text>
            </Stack>
          </Stack>
        </section>

        {problems.length ? (
          <section style={{ width: '100%' }}>
            <Table highlightOnHover={true}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={2}></Table.Th>
                  <Table.Th>
                    <Title
                      order={3}
                      fz={'h5'}
                      ff={'var(--font-monty)'}
                      fw={600}
                    >
                      Item
                    </Title>
                  </Table.Th>
                  <Table.Th>
                    <Title
                      order={3}
                      fz={'h5'}
                      ff={'var(--font-monty)'}
                      fw={600}
                    >
                      Error
                    </Title>
                  </Table.Th>
                  <Table.Th w={2}></Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {problems.map((problem) => (
                  <ProblemRow key={crypto.randomUUID()} {...problem} />
                ))}
              </Table.Tbody>
            </Table>
          </section>
        ) : undefined}
      </Stack>
    </Container>
  );
}
