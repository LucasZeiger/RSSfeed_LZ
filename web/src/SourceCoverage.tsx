import type { Dataset, Status } from './types'

export default function SourceCoverage({
  data,
  region,
  status,
}: {
  data: Dataset
  region: string
  status: Status
}) {
  const feeds = data.sources.filter((source) => region === 'all' || source.country === region)
  const counts = new Map<string, number>()
  for (const article of data.articles)
    counts.set(article.source_id, (counts.get(article.source_id) || 0) + 1)
  return (
    <details className="source-coverage">
      <summary>Source coverage · {feeds.length} feeds</summary>
      <p>
        Articles retained in the published dataset for the selected region. Several feeds can belong
        to one publisher.
      </p>
      <ul>
        {feeds.map((source) => (
          <li key={source.id}>
            <strong>{source.name}</strong> · {counts.get(source.id) || 0} articles ·{' '}
            {source.political_leaning}
            {data.mode === 'live' && (
              <div>
                Latest collection: {status.source_results[source.id] || 'No result reported'}
              </div>
            )}
            {source.classification && (
              <small>
                {source.classification.methodology} · {source.classification.reviewer} ·{' '}
                {source.classification.reviewed_at}
              </small>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}
