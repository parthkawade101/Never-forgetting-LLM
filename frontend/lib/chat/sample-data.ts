import type { Conversation, Message } from './types'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

function msg(id: string, role: Message['role'], content: string, createdAt: number): Message {
  return { id, role, content, createdAt, feedback: null }
}

function convo(
  id: string,
  title: string,
  ageMs: number,
  model: string,
  turns: Array<[Message['role'], string]>,
): Conversation {
  const now = Date.now()
  const start = now - ageMs
  const messages = turns.map(([role, content], i) => msg(`${id}-m${i}`, role, content, start + i * 2 * MINUTE))
  return {
    id,
    title,
    createdAt: start,
    updatedAt: messages[messages.length - 1]?.createdAt ?? start,
    archived: false,
    model,
    messages,
  }
}

export function createSampleConversations(): Conversation[] {
  return [
    convo('c-debounce', 'useDebounce hook in TypeScript', 40 * MINUTE, 'lumen-2-pro', [
      [
        'user',
        'Can you write a typed `useDebounce` hook for React? I want to use it for a search input that hits an API.',
      ],
      [
        'assistant',
        `Here's a small, fully typed hook. It delays updating the returned value until the input has stopped changing for \`delay\` milliseconds.

\`\`\`tsx
import { useEffect, useState } from 'react'

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}
\`\`\`

### Using it with a search input

\`\`\`tsx
function Search() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 400)
  const { data } = useSWR(debouncedQuery ? \`/api/search?q=\${debouncedQuery}\` : null, fetcher)

  return <input value={query} onChange={(e) => setQuery(e.target.value)} />
}
\`\`\`

A few notes:

- The cleanup function cancels the pending timeout on every keystroke, so only the **last** value is committed.
- Passing \`null\` as the SWR key skips the request while the query is empty.
- If you need to debounce a *callback* instead of a value, consider a \`useDebouncedCallback\` variant built on \`useRef\`.`,
      ],
    ]),
    convo('c-db', 'Postgres vs. MongoDB for analytics', 3 * HOUR, 'lumen-2', [
      ['user', 'We are building an internal analytics dashboard. Postgres or MongoDB?'],
      [
        'assistant',
        `For an analytics dashboard, **Postgres is usually the stronger default**. Here's how they compare on the things that matter most for this use case:

| Consideration | Postgres | MongoDB |
| --- | --- | --- |
| Aggregations & joins | Excellent — window functions, CTEs | Aggregation pipeline, joins are limited |
| Schema | Strict, enforced | Flexible, per-document |
| Time-series | Native partitioning, TimescaleDB | Time-series collections |
| Tooling for BI | Works with nearly every BI tool | Requires connectors |

> If your events have wildly varying shapes, store them in a \`jsonb\` column in Postgres — you get flexibility without giving up SQL.

**Recommendation:** start with Postgres, add materialized views for heavy dashboard queries, and revisit only if write volume outgrows a single primary.`,
      ],
    ]),
    convo('c-email', 'Rewrite onboarding email', DAY + 2 * HOUR, 'lumen-2', [
      [
        'user',
        'Rewrite this to be warmer and shorter: "Your account has been created. Please complete the setup steps listed in the dashboard to begin using the product."',
      ],
      [
        'assistant',
        `Here are two options, depending on the tone you want:

**Friendly**

> Welcome aboard! Your account is ready. Head to your dashboard — a few quick steps and you'll be up and running.

**Concise**

> You're all set. Finish setup in your dashboard to get started.

Both cut the length roughly in half and replace passive phrasing ("has been created") with direct, active language.`,
      ],
      ['user', 'The friendly one is great. Can you add a subject line?'],
      [
        'assistant',
        `Sure — a few subject lines that match the friendly tone:

1. **Welcome — let's get you set up**
2. Your account is ready — here's your first step
3. You're in. Here's what's next

I'd go with **#1**: it's warm, clear, and sets the expectation that there's a short next step.`,
      ],
    ]),
    convo('c-container', 'Explain CSS container queries', DAY + 6 * HOUR, 'lumen-2-mini', [
      ['user', 'Explain CSS container queries like I already know media queries.'],
      [
        'assistant',
        `Media queries ask *"how wide is the viewport?"* Container queries ask *"how wide is my parent?"* — which makes components truly portable.

\`\`\`css
.card-wrapper {
  container-type: inline-size;
}

@container (min-width: 420px) {
  .card {
    display: grid;
    grid-template-columns: 120px 1fr;
  }
}
\`\`\`

The same \`.card\` now lays out horizontally in a wide main column and stacks in a narrow sidebar — without knowing anything about the page around it.`,
      ],
    ]),
    convo('c-lisbon', 'Weekend trip to Lisbon', 3 * DAY, 'lumen-2', [
      ['user', 'Plan a relaxed 2-day weekend in Lisbon. I like food and walking, not museums.'],
      [
        'assistant',
        `## Day 1 — Alfama & the river

- **Morning:** Coffee and a *pastel de nata* at Manteigaria, then wander uphill through Alfama.
- **Midday:** Lunch at a small tasca — order grilled sardines if they're in season.
- **Afternoon:** Miradouro de Santa Luzia for the view, then walk down to the river.
- **Evening:** Dinner in Príncipe Real, drinks at a rooftop bar.

## Day 2 — Belém & LX Factory

- **Morning:** Tram 15 to Belém, pastries at Pastéis de Belém (go early).
- **Afternoon:** Stroll the waterfront, then browse LX Factory's shops and cafés.
- **Evening:** Sunset at Miradouro da Senhora do Monte.

Wear comfortable shoes — Lisbon's hills are no joke.`,
      ],
    ]),
    convo('c-okr', 'Quarterly OKR draft', 5 * DAY, 'lumen-2-pro', [
      ['user', 'Draft Q3 OKRs for a 6-person design systems team.'],
      [
        'assistant',
        `**Objective 1: Make the design system the fastest way to ship UI**

- KR1: Increase component adoption across product surfaces from 62% to 80%
- KR2: Reduce median time-to-first-PR for new contributors to under 2 days
- KR3: Ship 6 new composable primitives with full accessibility coverage

**Objective 2: Raise the quality bar**

- KR1: Zero critical accessibility issues in the core library
- KR2: Visual regression coverage on 100% of published components

Want me to add owners or turn this into a table?`,
      ],
    ]),
    convo('c-git', 'Git rebase vs. merge', 14 * DAY, 'lumen-2', [
      ['user', 'When should I rebase instead of merge?'],
      [
        'assistant',
        `A useful rule of thumb:

> **Rebase private branches, merge public ones.**

- Use \`git rebase main\` on your own feature branch to keep a clean, linear history before opening a PR.
- Use a merge (or squash merge) when integrating into a shared branch, so you never rewrite history others depend on.

If you've already pushed and someone else is working on the branch, avoid rebasing — or coordinate and use \`git push --force-with-lease\`.`,
      ],
    ]),
    convo('c-sourdough', 'Sourdough starter troubleshooting', 32 * DAY, 'lumen-2-mini', [
      ['user', "My sourdough starter smells like nail polish remover. Is it dead?"],
      [
        'assistant',
        `Not dead — just **hungry**. That acetone smell means the yeast has run out of food.

1. Discard all but about 50 g of starter.
2. Feed it 1:1:1 (starter : flour : water) by weight.
3. Keep it somewhere warm (24–26 °C) and feed every 12 hours.

Within two or three days it should smell pleasantly tangy again and double in size after each feeding.`,
      ],
    ]),
  ]
}
