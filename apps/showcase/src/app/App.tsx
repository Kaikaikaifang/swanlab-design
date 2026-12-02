import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'

import { SECTIONS } from '../content/pages'
import type { SectionId } from '../content/pages'
import { SiteShell } from './SiteShell'
import { HomeRoute, NotFound, PageRoute, SectionView } from './views'

/** `<title>` follows the page's own h1, so a tab names what it shows. */
function Title() {
  const { pathname } = useLocation()
  useEffect(() => {
    const heading = document.querySelector('h1')?.textContent?.trim()
    document.title = pathname === '/' || !heading ? 'SwanLab Design System' : `${heading} · SwanLab Design System`
  }, [pathname])
  return null
}

export function App() {
  return (
    <>
      <Title />
      <SiteShell>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          {SECTIONS.map(section => (
            <Route key={section.id} path={`/${section.id}`} element={<SectionView section={section.id as SectionId} />} />
          ))}
          <Route path="/:section/:slug" element={<PageRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteShell>
    </>
  )
}
