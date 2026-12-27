import { useEffect, useState } from 'react'

/** Height of the sticky site header, so sticky bars sit right under it. */
export function useHeaderHeight() {
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return
    const measure = () => setHeight(header.offsetHeight)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  return height
}

/**
 * The id of the section being read: the last one whose top has passed `offset`,
 * or the last section at the end of the page.
 */
export function useScrollSpy(ids: string[], offset: number) {
  const [active, setActive] = useState(ids[0] ?? '')
  const list = ids.join('|')

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const sections = list.split('|').flatMap(id => document.getElementById(id) ?? [])
      if (sections.length === 0) return
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const passed = sections.filter(section => section.getBoundingClientRect().top <= offset + 8)
      setActive((atEnd ? sections.at(-1)! : passed.at(-1) ?? sections[0]).id)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [list, offset])

  return active
}
