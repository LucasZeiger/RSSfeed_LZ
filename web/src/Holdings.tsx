import { safeLink } from './links'
import { useState } from 'react'
import type { Dataset } from './types'

interface Holding {
  symbol: string
  company: string
  shares: number
}
const key = 'newslens.holdings.v1'
const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
function load(): Holding[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(saved)
      ? saved.filter(
          (h) =>
            h &&
            typeof h.symbol === 'string' &&
            typeof h.company === 'string' &&
            Number.isFinite(h.shares) &&
            h.shares > 0,
        )
      : []
  } catch {
    return []
  }
}

export default function Holdings({ data }: { data: Dataset }) {
  const [holdings, setHoldings] = useState(load)
  const [symbol, setSymbol] = useState('')
  const [company, setCompany] = useState('')
  const [shares, setShares] = useState('')
  const [notice, setNotice] = useState('')
  function save(next: Holding[]) {
    setHoldings(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setNotice('')
    } catch {
      setNotice('Browser storage is unavailable. Changes last for this visit.')
    }
  }
  return (
    <section className="holdings">
      <h2>My holdings</h2>
      <p>
        Saved in this browser. Enter a ticker and company name to find mentions in collected
        headlines and excerpts.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const ticker = symbol.trim().toUpperCase()
          if (
            !ticker ||
            !normalise(company) ||
            !Number.isFinite(Number(shares)) ||
            Number(shares) <= 0
          )
            return
          save([
            ...holdings.filter((h) => h.symbol !== ticker),
            { symbol: ticker, company: company.trim(), shares: Number(shares) },
          ])
          setSymbol('')
          setCompany('')
          setShares('')
        }}
      >
        <label>
          Ticker
          <input
            required
            maxLength={24}
            pattern="[A-Za-z0-9.^:=_\-]+"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            placeholder="e.g. SHEL.L"
          />
        </label>
        <label>
          Company or fund name
          <input
            required
            maxLength={100}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Shell"
          />
        </label>
        <label>
          Shares
          <input
            type="number"
            required
            step="any"
            min="0"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
          />
        </label>
        <button type="submit">Save holding</button>
      </form>
      {notice && <p role="status">{notice}</p>}
      {holdings.map((h) => {
        const name = ' ' + normalise(h.company) + ' '
        const matches = data.articles
          .filter((a) => (' ' + normalise(a.title + ' ' + a.summary) + ' ').includes(name))
          .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
        const related = data.stories.flatMap((s) =>
          s.exposures
            .filter((e) => e.symbols.includes(h.symbol))
            .map((e) => ({ story: s, exposure: e })),
        )
        return (
          <article key={h.symbol}>
            <h3>
              {h.company} ({h.symbol}) · {h.shares} shares
            </h3>
            <button onClick={() => save(holdings.filter((x) => x.symbol !== h.symbol))}>
              Remove {h.symbol}
            </button>
            <p>{matches.length} company-name mentions in this dataset</p>
            {matches.slice(0, 5).map((a) => (
              <p key={a.id}>
                <a href={safeLink(a.url)} target="_blank" rel="noreferrer">
                  {a.title}
                </a>{' '}
                · {data.sources.find((s) => s.id === a.source_id)?.name}
              </p>
            ))}
            {related.length > 0 && (
              <details>
                <summary>{related.length} possible market exposures</summary>
                {related.slice(0, 5).map(({ story, exposure }) => (
                  <p key={story.id + exposure.category}>
                    {story.title} · {exposure.matches[h.symbol]}{' '}
                    <a
                      href={safeLink(
                        data.articles.find((a) => a.id === exposure.article_ids[0])?.url,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Source
                    </a>
                  </p>
                ))}
              </details>
            )}
          </article>
        )
      })}
    </section>
  )
}
