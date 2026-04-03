import { IdNotFound } from 'publish-tables/components';

export default function NotFound() {
  return (
    <article>
      <IdNotFound
        notFoundMessage={
          'Need something like “clip-in-scene” or “model-in-clip.” Sorry!'
        }
      />
    </article>
  );
}
