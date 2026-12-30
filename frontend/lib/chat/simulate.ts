import type { TraceStep } from './types'

type Topic = 'code' | 'compare' | 'write' | 'plan' | 'general'

function detectTopic(prompt: string): Topic {
  const p = prompt.toLowerCase()
  if (/\b(code|function|react|typescript|javascript|hook|component|api|bug|python|sql|regex|script)\b/.test(p)) return 'code'
  if (/\b(compare|comparison|vs\.?|versus|difference|pros|cons|table)\b/.test(p)) return 'compare'
  if (/\b(email|write|draft|rewrite|message|letter|post|copy|tweet)\b/.test(p)) return 'write'
  if (/\b(plan|itinerary|schedule|steps|roadmap|learn|routine|checklist)\b/.test(p)) return 'plan'
  return 'general'
}

function subjectOf(prompt: string) {
  const clean = prompt.replace(/\s+/g, ' ').trim().replace(/[?.!]+$/, '')
  return clean.length > 70 ? `${clean.slice(0, 67)}…` : clean
}

const responses: Record<Topic, Array<(s: string) => string>> = {
  code: [
    (s) => `Here's a clean way to approach **${s}**. I'll start with a minimal, typed implementation and then explain the trade-offs.

\`\`\`ts
type Result<T> = { ok: true; value: T } | { ok: false; error: string }

export async function safeFetch<T>(url: string, init?: RequestInit): Promise<Result<T>> {
  try {
    const res = await fetch(url, init)
    if (!res.ok) return { ok: false, error: \`Request failed with \${res.status}\` }
    return { ok: true, value: (await res.json()) as T }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
\`\`\`

### Why this shape works

- The \`Result<T>\` union forces callers to handle the error path — no unhandled rejections.
- Network failures and non-2xx responses are normalized into a single \`error\` string.
- It stays framework-agnostic, so you can use it in Server Actions, Route Handlers, or the client.

If you share the surrounding code, I can adapt this to your exact use case.`,
    (s) => `Let's break **${s}** into small, testable pieces.

1. **Define the inputs and outputs** — write the types first.
2. **Handle the edge cases** — empty input, invalid values, and timeouts.
3. **Keep side effects at the edges** — pure logic in the middle is easy to test.

\`\`\`ts
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (size <= 0) throw new RangeError('size must be positive')
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size))
  }
  return out
}
\`\`\`

A quick test to lock in the behavior:

\`\`\`ts
expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
\`\`\`

> Tip: when a function is hard to name, it's usually doing too much — split it.`,
  ],
  compare: [
    (s) => `Good question. Here's a side-by-side look at **${s}**:

| Factor | Option A | Option B |
| --- | --- | --- |
| Learning curve | Gentle | Steeper |
| Flexibility | Moderate | High |
| Ecosystem | Mature | Growing quickly |
| Best for | Teams that want conventions | Teams that want control |

**My take:** pick the option that matches how your team already works. The "better" tool on paper rarely wins if it fights your existing habits.`,
    (s) => `There's no universal winner for **${s}**, but the decision usually comes down to three questions:

1. **What's the cost of being wrong?** If switching later is cheap, choose the faster path now.
2. **Who maintains it?** Favor the option your team can debug at 2 a.m.
3. **What does it lock you into?** Prefer open standards over proprietary formats.

> Write down your criteria *before* evaluating options — it keeps the comparison honest.`,
  ],
  write: [
    (s) => `Here's a draft for **${s}**:

> Hi there,
>
> Thanks for reaching out. I wanted to share a quick update and make sure we're aligned on next steps. I'll follow up by Friday with the details — in the meantime, let me know if anything changes on your side.
>
> Best,
> Alex

**Why it works:** it's short, sets a clear expectation (Friday), and leaves the door open without adding pressure. Want a more formal or more casual version?`,
    (s) => `Two directions for **${s}**:

**Direct**

> Here's where things stand, what I need from you, and when I need it.

**Warm**

> Hope your week is going well! A quick update, plus one small ask when you have a moment.

The direct version suits busy stakeholders; the warm one is better for relationships you're still building.`,
  ],
  plan: [
    (s) => `Here's a simple, realistic plan for **${s}**:

## Week 1 — Foundations
- Set a clear, measurable goal
- Block 30 minutes a day on your calendar
- Gather 2–3 trusted resources (no more)

## Week 2 — Momentum
- Practice daily and keep a short log
- Share progress with one person for accountability

## Week 3 — Review
- Look back at your log: what worked, what didn't?
- Adjust the plan and keep going

> Consistency beats intensity. A small daily habit outlasts a heroic weekend.`,
    (s) => `A step-by-step checklist for **${s}**:

- [ ] Define what "done" looks like
- [ ] List the constraints (time, budget, people)
- [ ] Break the work into milestones
- [ ] Schedule the first milestone this week
- [ ] Review progress every Friday

Would you like me to turn this into a timeline with dates?`,
  ],
  general: [
    (s) => `Here's a clear overview of **${s}**.

At its core, it comes down to a few key ideas:

- **Context matters.** The right answer depends on your constraints and goals.
- **Start simple.** Get a working baseline, then iterate based on real feedback.
- **Measure what changes.** Without a before-and-after, it's hard to know what helped.

> The best decisions are usually reversible ones made quickly, followed by careful observation.

If you tell me more about your situation, I can give you a more specific recommendation.`,
    (s) => `Let me think through **${s}** from a couple of angles.

### The short answer
It depends on what you're optimizing for — speed, quality, or cost — and you can usually only maximize two.

### The longer answer
1. Clarify the outcome you want.
2. Identify the one constraint that matters most.
3. Choose the simplest approach that respects that constraint.

Happy to go deeper on any of these steps.`,
  ],
}

export function buildResponse(prompt: string, variant = 0): string {
  const topic = detectTopic(prompt)
  const options = responses[topic]
  const subject = subjectOf(prompt) || 'your question'
  return options[variant % options.length](subject)
}

type StepTemplate = Omit<TraceStep, 'id' | 'status'>

const stepTemplates: Record<Topic, (s: string) => StepTemplate[]> = {
  code: (s) => [
    {
      kind: 'think',
      activeTitle: 'Thinking about the approach',
      title: 'Thought about the approach',
      detail: `The request is about ${s}. A typed, framework-agnostic helper is the safest starting point, with errors returned as values instead of thrown.`,
    },
    {
      kind: 'search',
      activeTitle: 'Searching the TypeScript docs',
      title: 'Searched the TypeScript docs',
      description: '4 results',
    },
    {
      kind: 'code',
      activeTitle: 'Running tsc --noEmit',
      title: 'Ran tsc --noEmit',
      description: '0 errors',
      detail: '$ tsc --noEmit\nFound 0 errors. Watching for file changes.',
      output: true,
    },
  ],
  compare: (s) => [
    {
      kind: 'think',
      activeTitle: 'Identifying what to compare',
      title: 'Identified what to compare',
      detail: `Breaking ${s} into the factors that usually decide it: learning curve, flexibility, ecosystem and fit.`,
    },
    {
      kind: 'search',
      activeTitle: 'Searching the web for recent comparisons',
      title: 'Searched the web for recent comparisons',
      description: '6 results',
    },
    {
      kind: 'read',
      activeTitle: 'Reading 3 sources',
      title: 'Read 3 sources',
      detail: 'Official documentation, a recent benchmark write-up, and a community survey.',
    },
  ],
  write: (s) => [
    {
      kind: 'think',
      activeTitle: 'Considering tone and audience',
      title: 'Considered tone and audience',
      detail: `For ${s}, a short message with one clear next step will land better than a long one.`,
    },
    {
      kind: 'write',
      activeTitle: 'Drafting the message',
      title: 'Drafted the message',
      description: '2 versions',
    },
  ],
  plan: (s) => [
    {
      kind: 'think',
      activeTitle: 'Clarifying the goal',
      title: 'Clarified the goal',
      detail: `Turning ${s} into a measurable outcome before breaking it down.`,
    },
    {
      kind: 'plan',
      activeTitle: 'Breaking the goal into milestones',
      title: 'Broke the goal into milestones',
      description: '3 milestones',
    },
  ],
  general: (s) => [
    {
      kind: 'think',
      activeTitle: 'Thinking it through',
      title: 'Thought it through',
      detail: `Looking at ${s} from a few angles: constraints, goals, and what can be changed later.`,
    },
    {
      kind: 'search',
      activeTitle: 'Searching for background',
      title: 'Searched for background',
      description: '3 results',
    },
  ],
}

export function buildSteps(prompt: string): TraceStep[] {
  const subject = subjectOf(prompt) || 'your question'
  return stepTemplates[detectTopic(prompt)](subject).map((step, i) => ({
    ...step,
    id: `step-${i}`,
    status: 'pending',
  }))
}

export function shouldSimulateError(prompt: string) {
  return /simulate (an )?error/i.test(prompt)
}

export function titleFromPrompt(prompt: string) {
  const clean = prompt.replace(/\s+/g, ' ').trim()
  if (!clean) return 'New conversation'
  const title = clean.length > 42 ? `${clean.slice(0, 40).trimEnd()}…` : clean
  return title.charAt(0).toUpperCase() + title.slice(1)
}
