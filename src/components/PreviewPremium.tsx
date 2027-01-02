import Link from 'next/link'
import { HiArrowRight, HiLockClosed, HiSparkles } from 'react-icons/hi2'
import { PREMIUM_PREFIX } from '@/constants'

/** How many topics the locked card lists before summarising the rest. */
export const PREVIEW_TOPIC_LIMIT = 6
/** Phones list fewer, so the free practice still starts near the first screen. */
export const PREVIEW_TOPIC_LIMIT_MOBILE = 3

function moreTopics(count: number) {
  return `and ${count} more ${count === 1 ? 'topic' : 'topics'}`
}

/**
 * Sits where the lesson body would be for a Premium reader, so a visitor sees
 * what the full lesson covers at the point it would appear.
 */
export function LockedLessonCard({
  title,
  topics,
  hasPractice,
}: {
  title: string
  topics: string[]
  hasPractice: boolean
}) {
  const shown = topics.slice(0, PREVIEW_TOPIC_LIMIT)
  const remaining = topics.length - shown.length
  const remainingMobile = topics.length - Math.min(topics.length, PREVIEW_TOPIC_LIMIT_MOBILE)

  return (
    <section
      aria-labelledby="locked-lesson-heading"
      className="mb-8 rounded-xl border border-zinc-200 bg-white p-4 sm:mb-10 sm:p-6 dark:border-zinc-700 dark:bg-zinc-900"
    >
      <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
        <HiLockClosed aria-hidden="true" className="h-3.5 w-3.5" />
        Full lesson · Premium
      </p>
      <h2
        id="locked-lesson-heading"
        className="break-words text-lg font-semibold tracking-tight text-zinc-900 dark:text-white"
      >
        The full {title} lesson
      </h2>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Walkthroughs, examples and implementation detail for every topic.
      </p>

      {shown.length > 0 && (
        <ul
          aria-label="Topics in the full lesson"
          className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2"
        >
          {shown.map((topic, index) => (
            <li
              key={topic}
              className={`${index >= PREVIEW_TOPIC_LIMIT_MOBILE ? 'hidden sm:flex' : 'flex'} min-w-0 items-start gap-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300`}
            >
              <span
                aria-hidden="true"
                className="mt-2.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-lime-500"
              />
              <span className="min-w-0 break-words">{topic}</span>
            </li>
          ))}
        </ul>
      )}
      {remainingMobile > 0 && (
        <p className="mt-2 pl-3.5 text-sm text-zinc-500 sm:hidden dark:text-zinc-400">
          {moreTopics(remainingMobile)}
        </p>
      )}
      {remaining > 0 && (
        <p className="mt-2 hidden pl-3.5 text-sm text-zinc-500 sm:block dark:text-zinc-400">
          {moreTopics(remaining)}
        </p>
      )}

      <div className="mt-4 flex flex-col items-start gap-2.5 sm:mt-5 sm:flex-row sm:items-center sm:gap-4">
        <Link
          href={PREMIUM_PREFIX}
          data-umami-event="upgrade_clicked"
          data-umami-event-source="premium_preview"
          className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <HiSparkles aria-hidden="true" className="h-4 w-4" />
          Upgrade to Premium
        </Link>
        {hasPractice && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            The practice questions below stay free.
          </p>
        )}
      </div>
    </section>
  )
}

/** A quiet reminder after the free practice; the main offer is the card above. */
export function PreviewPremiumReminder({ title }: { title: string }) {
  return (
    <aside
      aria-label="Premium"
      className="mt-8 flex flex-col gap-2 rounded-xl border border-zinc-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:border-zinc-700"
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Finished the practice? The full {title} lesson is in Premium.
      </p>
      <Link
        href={PREMIUM_PREFIX}
        data-umami-event="upgrade_clicked"
        data-umami-event-source="premium_preview_footer"
        className="group inline-flex flex-shrink-0 items-center gap-1 rounded text-sm font-medium text-zinc-900 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 dark:text-white"
      >
        See Premium
        <HiArrowRight
          aria-hidden="true"
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </aside>
  )
}
