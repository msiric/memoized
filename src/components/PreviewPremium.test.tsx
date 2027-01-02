import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LessonPreview } from './LessonPreview'
import { LockedLessonCard, PREVIEW_TOPIC_LIMIT, PREVIEW_TOPIC_LIMIT_MOBILE } from './PreviewPremium'
import { type PracticeProblem } from './ProblemCard'

// The problem cards have their own tests; here only their position matters.
vi.mock('./PracticeProblemGroups', () => ({
  PracticeProblemGroups: ({ problems }: { problems: unknown[] }) => <ol>{problems.map((_, i) => <li key={i}>Problem</li>)}</ol>,
}))

afterEach(cleanup)

const topics = Array.from({ length: 8 }, (_, i) => `Topic ${i + 1}`)
const problem = {
  id: 'p1', title: 'Question one', slug: 'question-one', type: 'THEORY', difficulty: 'EASY',
  question: 'Why?', answer: 'Because.', href: '', link: '/lesson#question-one',
  serializedQuestion: null, serializedAnswer: null,
} as unknown as PracticeProblem

describe('premium preview placement', () => {
  it('puts the locked lesson card where the lesson body would be, above the free practice', () => {
    render(<LessonPreview title="Web APIs" description="Desc" topics={topics} problems={[problem]} />)
    const card = screen.getByRole('region', { name: 'The full Web APIs lesson' })
    const practice = screen.getByRole('heading', { name: 'Practice Problems' })
    expect(card.compareDocumentPosition(practice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(card).getByRole('link', { name: 'Upgrade to Premium' })).toHaveAttribute('data-umami-event-source', 'premium_preview')
  })

  it('ends the practice with one quiet reminder instead of a second large offer', () => {
    render(<LessonPreview title="Web APIs" description="Desc" topics={topics} problems={[problem]} />)
    const reminder = screen.getByRole('complementary', { name: 'Premium' })
    expect(within(reminder).getByRole('link', { name: 'See Premium' })).toHaveAttribute('data-umami-event-source', 'premium_preview_footer')
    expect(screen.getAllByRole('link', { name: 'Upgrade to Premium' })).toHaveLength(1)
    const practice = screen.getByRole('heading', { name: 'Practice Problems' })
    expect(practice.compareDocumentPosition(reminder) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('drops the reminder and the "below stay free" note when there is no practice', () => {
    render(<LessonPreview title="Web APIs" description="Desc" topics={topics} problems={[]} />)
    expect(screen.queryByRole('complementary', { name: 'Premium' })).toBeNull()
    expect(screen.queryByText(/practice questions below stay free/)).toBeNull()
    expect(screen.getByRole('link', { name: 'Upgrade to Premium' })).toBeInTheDocument()
  })

  it('caps the topic list and summarises the rest, with fewer topics on phones', () => {
    render(<LockedLessonCard title="Web APIs" topics={topics} hasPractice />)
    const items = within(screen.getByRole('list', { name: 'Topics in the full lesson' })).getAllByRole('listitem')
    expect(items).toHaveLength(PREVIEW_TOPIC_LIMIT)
    expect(items.slice(PREVIEW_TOPIC_LIMIT_MOBILE).every((li) => li.classList.contains('hidden'))).toBe(true)
    expect(screen.getByText(`and ${topics.length - PREVIEW_TOPIC_LIMIT} more topics`)).toHaveClass('hidden', 'sm:block')
    expect(screen.getByText(`and ${topics.length - PREVIEW_TOPIC_LIMIT_MOBILE} more topics`)).toHaveClass('sm:hidden')
  })

  it('shows no list or summary for a lesson without topics', () => {
    render(<LockedLessonCard title="Web APIs" topics={[]} hasPractice={false} />)
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.queryByText(/more topic/)).toBeNull()
  })
})
