import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CourseCard, type CourseCardProps } from './CourseCard'

afterEach(cleanup)

const course: CourseCardProps = {
  slug: 'js-track', href: '/courses/js-track', title: 'JavaScript', description: 'Course description',
  lessons: { total: 10, free: 2, premium: 8 },
  problems: { total: 50, byDifficulty: {} },
  progress: {
    lessonProgress: { completed: 4, total: 10, percentage: 40 },
    problemProgress: { completed: 10, total: 50, percentage: 20 },
  },
}

describe('course completion scope', () => {
  it('labels the problem counter with one word and explains that optional work counts', () => {
    render(<CourseCard {...course} />)
    expect(screen.getByText('problems', { selector: 'span.whitespace-nowrap' })).toBeInTheDocument()
    expect(screen.getByText('20%')).toBeInTheDocument()
    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(screen.getByText(/counts your marks across the full course, including optional practice/)).toBeInTheDocument()
  })

  it('does not claim to have saved marks for an anonymous visitor', () => {
    render(<CourseCard {...course} progress={null} />)
    expect(screen.queryByText(/counts your marks/)).not.toBeInTheDocument()
    expect(screen.getByText('problems', { selector: 'span.whitespace-nowrap' })).toBeInTheDocument()
  })

  it('keeps every progress-ring label to one unwrapped word so it fits inside the ring', () => {
    const { container } = render(<CourseCard {...course} />)
    const labels = [...container.querySelectorAll('.relative.h-\\[6rem\\] span.block')]
    expect(labels.map(label => label.textContent)).toEqual(['lessons', 'problems'])
    for (const label of labels) {
      expect(label.textContent).toMatch(/^\S+$/)
      expect(label).toHaveClass('whitespace-nowrap')
    }
  })
})
