import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink, Menu, Moon, Sun } from 'lucide-react'
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  ScrollArea,
  SidebarBody,
  SidebarContent,
  SidebarGroupLabel,
  SidebarItem,
  SidebarItemAside,
  SidebarItemContent,
  SidebarItemTitle,
  SidebarList,
  SidebarRoot,
  SidebarSection,
  SidebarSectionChevron,
  SidebarSectionDisclosure,
  SidebarSectionHeader,
  SidebarSectionTitle,
} from '@botiverse/raft-ui'

import { useTheme } from './theme'
import { componentCategories, componentPages, pagesIn, SECTIONS, statusLabels } from '../content/pages'

export const GITHUB_URL = 'https://github.com/Kaikaikaifang/swanlab-design'

/** `main <sha>` is injected at build time (Vite define), so the header never lies about a version. */
export const BUILD_SHA = (import.meta.env.VITE_DESIGN_SHA as string | undefined) ?? 'dev'

function ThemeButton({ className }: { className?: string }) {
  const { mode, setMode } = useTheme()
  return (
    <Button
      variant="on-frame"
      size="icon-md"
      className={className}
      aria-label={mode === 'dark' ? '切换到浅色' : '切换到深色'}
      onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
    >
      {mode === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}

/**
 * The frame: yellow (Boring Light) or a dark surface (Boring Dark), 56 tall. It is the
 * design system's own site chrome; yellow here is not a product status colour.
 */
function TopBar({ onOpenNav }: { onOpenNav: () => void }) {
  return (
    <header className="showcase-frame flex h-14 shrink-0 items-center gap-3 border-b border-line-seam bg-layer-frame px-2 text-foreground-on-frame md:px-5">
      <Button variant="on-frame" size="icon-md" className="md:hidden" aria-label="打开导航" onClick={onOpenNav}>
        <Menu />
      </Button>
      <Link to="/" className="flex min-w-0 items-baseline gap-2 rounded-control outline-none focus-visible:shadow-focus">
        <span className="truncate text-headline font-bold">SwanLab Design System</span>
      </Link>
      <span className="hidden font-mono text-mono-meta text-foreground-on-frame-muted lg:inline">design 0.1 · main {BUILD_SHA}</span>
      <div className="ml-auto flex items-center gap-1">
        <ThemeButton />
        <Button variant="on-frame" size="icon-md" aria-label="GitHub" nativeButton={false} render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}>
          <ExternalLink />
        </Button>
      </div>
    </header>
  )
}

function NavRow({ to, title, status }: { to: string; title: string; status?: string }) {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  return (
    <SidebarItem active={path === to} render={<Link to={to} />}>
      <SidebarItemContent>
        <SidebarItemTitle>{title}</SidebarItemTitle>
      </SidebarItemContent>
      {status && status !== 'adopted' ? <SidebarItemAside className="text-caption">{statusLabels[status as keyof typeof statusLabels]}</SidebarItemAside> : null}
    </SidebarItem>
  )
}

/** The cream sidebar: Overview, then every page by section in reading order. */
export function SiteNav() {
  const { pathname } = useLocation()
  const current = pathname.split('/')[1] ?? ''
  // Sections the reader opened or closed themselves; the current section is always open.
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  useEffect(() => {
    setToggled(previous => (previous[current] === false ? { ...previous, [current]: true } : previous))
  }, [current])
  return (
    <SidebarRoot aria-label="文档导航">
      <SidebarBody>
        <SidebarContent>
          <div className="flex flex-col gap-0.5 py-2">
            <SidebarItem active={pathname === '/'} render={<Link to="/" />}>
              <SidebarItemContent>
                <SidebarItemTitle>概览</SidebarItemTitle>
              </SidebarItemContent>
            </SidebarItem>
          </div>
          {SECTIONS.map(section => (
            <SidebarSection
              key={section.id}
              open={toggled[section.id] ?? section.id === current}
              onOpenChange={value => setToggled(previous => ({ ...previous, [section.id]: value }))}
            >
              <SidebarSectionHeader>
                <SidebarSectionDisclosure>
                  <SidebarSectionTitle>{section.title}</SidebarSectionTitle>
                  <SidebarSectionChevron />
                </SidebarSectionDisclosure>
              </SidebarSectionHeader>
              <SidebarList>
                {pagesIn(section.id).map((page, index, list) => {
                  const previous = list[index - 1]
                  const newCategory = section.id === 'components' && page.category && (previous?.category !== page.category || index === 0)
                  return (
                    <div key={page.path} className="contents">
                      {newCategory ? (
                        <SidebarGroupLabel>{componentCategories.find(item => item.id === page.category)?.title ?? page.category}</SidebarGroupLabel>
                      ) : null}
                      <NavRow to={page.path} title={page.title} status={page.status} />
                    </div>
                  )
                })}
              </SidebarList>
            </SidebarSection>
          ))}
        </SidebarContent>
      </SidebarBody>
    </SidebarRoot>
  )
}

export function scrollToTop() {
  document.getElementById('site-main')?.scrollTo({ top: 0 })
}

/**
 * The site: frame, cream sidebar, paper. Below 768 the sidebar is a drawer.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setNavOpen(false)
    scrollToTop()
  }, [pathname])

  return (
    <div className="flex h-dvh flex-col bg-layer-canvas text-foreground">
      <TopBar onOpenNav={() => setNavOpen(true)} />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-60 shrink-0 md:flex">
          <SiteNav />
        </aside>
        <ScrollArea render={<main id="site-main" />} overscroll="contain" className="min-w-0 flex-1 bg-layer-canvas">
          {children}
        </ScrollArea>
      </div>

      <Drawer open={navOpen} onOpenChange={setNavOpen} swipeDirection="left">
        <DrawerContent className="md:hidden">
          <DrawerHeader className="flex items-center justify-between gap-2">
            <DrawerTitle>SwanLab Design System</DrawerTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon-md" aria-label="GitHub" nativeButton={false} render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}>
                <ExternalLink />
              </Button>
            </div>
          </DrawerHeader>
          <DrawerBody className="p-0">
            <SiteNav />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

