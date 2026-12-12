import React, { useEffect, useState } from 'react'
import catalog from '@surflane/design-tokens/catalog.json'
import { Field, Input, Select, Button, Text, CopyButton } from '@surflane/ui'
import { codeText } from './codeText'
import { FoundationPage, FoundationSection } from './FoundationPage'
import { useLocale } from './i18n'
import { useLocation } from './router'
import { text } from './i18n/pages/TokenBrowser'
/** A token only the compact scope sets, like a density role, reads as nothing on
 * the root: it is read on a compact probe instead and shown as the compact value. */
function useResolvedTokens() {
  const [values, setValues] = useState<
    Record<string, { value: string; compact?: boolean }>
  >({})
  useEffect(() => {
    const update = () => {
      const css = getComputedStyle(document.documentElement)
      const probe = document.createElement('div')
      probe.setAttribute('data-ui-density', 'compact')
      probe.hidden = true
      document.body.append(probe)
      const compact = getComputedStyle(probe)
      setValues(
        Object.fromEntries(
          catalog.tokens.map((token) => {
            const value = css.getPropertyValue(token.name).trim()
            if (value) return [token.name, { value }]
            return [
              token.name,
              {
                value: compact.getPropertyValue(token.name).trim(),
                compact: true,
              },
            ]
          }),
        ),
      )
      probe.remove()
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    window.addEventListener('resize', update)
    const media = matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      media.removeEventListener('change', update)
    }
  }, [])
  return values
}
/** The token browser alone, as the foundation lab embeds it. */
export function TokenBrowser() {
  const t = text[useLocale().locale]
  return (
    <section aria-labelledby='tokens-title' id='tokens'>
      <h2 id='tokens-title'>{t.title}</h2>
      <Text color='secondary'>{t.intro(catalog.tokens.length)}</Text>
      <Browser initialQuery='' />
    </section>
  )
}
/** The /tokens foundation page, opened on the query from its URL. */
export function TokenPage() {
  const t = text[useLocale().locale]
  // A prerendered page has no query, so a ?q= link applies once the page is live.
  const initialQuery =
    new URL(useLocation(), 'http://catalog').searchParams.get('q') ?? ''
  return (
    <FoundationPage
      principles={t.principles}
      sections={t.sections}
      related={[
        '/foundations/themes',
        '/foundations/color',
        '/foundations/layout',
        '/foundations/typography',
      ]}
    >
      <FoundationSection id='reading'>
        {t.reading.map((paragraph) => (
          <p key={paragraph}>{codeText(paragraph)}</p>
        ))}
      </FoundationSection>
      <FoundationSection id='tokens'>
        <Text color='secondary'>{t.intro(catalog.tokens.length)}</Text>
        <Browser initialQuery={initialQuery} />
      </FoundationSection>
    </FoundationPage>
  )
}
function Browser({ initialQuery }: { initialQuery: string }) {
  const t = text[useLocale().locale]
  const [query, setQuery] = useState(initialQuery),
    [category, setCategory] = useState('all'),
    [limit, setLimit] = useState(24)
  useEffect(() => {
    setQuery(initialQuery)
    setCategory('all')
    setLimit(24)
  }, [initialQuery])
  const values = useResolvedTokens()
  const tokens = catalog.tokens.filter(
    (token) =>
      (category === 'all' || token.category === category) &&
      [
        token.name,
        token.description,
        token.tier,
        t.tiers[token.tier],
        ...token.aliases,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  const changeQuery = (value: string) => {
    setQuery(value)
    setLimit(24)
  }
  return (
    <>
      <div className='foundation-controls'>
        <Field.Root>
          <Field.Label>{t.search}</Field.Label>
          <Input
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
          />
        </Field.Root>
        <Field.Root>
          <Field.Label>{t.category}</Field.Label>
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value)
              setLimit(24)
            }}
            options={[
              { value: 'all', label: t.allCategories },
              ...catalog.categories.map((value) => ({ value, label: value })),
            ]}
          />
        </Field.Root>
      </div>
      <Text variant='caption' color='muted' aria-live='polite'>
        {t.count(tokens.length, Math.min(limit, tokens.length))}
      </Text>
      <div className='token-list'>
        {tokens.slice(0, limit).map((token) => (
          <article
            className='token-row'
            key={token.name}
            data-token={token.name}
          >
            <div className='token-identity'>
              <span
                className={'token-preview token-preview--' + token.type}
                aria-hidden='true'
                style={
                  token.type === 'color'
                    ? { background: `var(${token.name})` }
                    : token.type === 'shadow'
                      ? { boxShadow: `var(${token.name})` }
                      : undefined
                }
              >
                {token.type === 'typography'
                  ? 'Aa'
                  : token.type === 'duration'
                    ? 'ms'
                    : ''}
              </span>
              <div>
                <Text as='div' variant='mono'>
                  {token.name}
                </Text>
                <Text variant='caption' color='muted'>
                  {token.category} · {t.tiers[token.tier]}
                  {token.description ? ' / ' + token.description : ''}
                </Text>
              </div>
            </div>
            <div className='token-value'>
              <Text as='div' variant='mono' data-testid='resolved-value'>
                {values[token.name]?.value
                  ? values[token.name].compact
                    ? t.compactValue(values[token.name].value)
                    : values[token.name].value
                  : '…'}
              </Text>
              <details>
                <summary>{t.sourceAndReferences}</summary>
                {token.variants.map((v, i) => (
                  <div key={i}>
                    <Text variant='caption' color='muted'>
                      {v.context}
                    </Text>
                    <code>{v.value}</code>
                    <Text variant='caption' color='muted'>
                      {v.file}:{v.line}
                    </Text>
                  </div>
                ))}
                {token.aliases.length > 0 && (
                  <div className='token-aliases'>
                    {token.aliases.map((alias) => (
                      <button
                        type='button'
                        key={alias}
                        onClick={() => {
                          setCategory('all')
                          changeQuery(alias)
                        }}
                      >
                        {alias}
                      </button>
                    ))}
                  </div>
                )}
              </details>
            </div>
            {/* The result shows in the token's own button, then the action returns. */}
            <CopyButton
              className='token-copy'
              value={`var(${token.name})`}
              aria-label={t.copyLabel(token.name)}
              labels={{
                copy: t.copy,
                copied: t.copied,
                copyError: t.unavailable,
              }}
            />
          </article>
        ))}
      </div>
      {tokens.length === 0 && <Text color='secondary'>{t.noMatching}</Text>}
      {tokens.length > limit && (
        <Button variant='outline' onClick={() => setLimit(limit + 24)}>
          {t.showMore}
        </Button>
      )}
    </>
  )
}
