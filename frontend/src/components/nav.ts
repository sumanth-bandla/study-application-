export interface NavItem {
  to: string
  label: string
  icon: string
  end?: boolean
  hint?: string
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: 'layout-dashboard', end: true },
      { to: '/planner', label: 'Study Planner', icon: 'calendar-days' },
      { to: '/timer', label: 'Study Timer', icon: 'timer' },
    ],
  },
  {
    title: 'Learn',
    items: [
      { to: '/subjects', label: 'Subjects & Syllabus', icon: 'book-open' },
      { to: '/roadmap', label: 'Skills Roadmap', icon: 'map' },
      { to: '/teacher', label: 'AI Teacher', icon: 'bot' },
      { to: '/library', label: 'Learning Library', icon: 'library' },
    ],
  },
  {
    title: 'Practice & Test',
    items: [
      { to: '/practice', label: 'Coding Lab & MCQs', icon: 'code-2' },
      { to: '/revision', label: 'Revision Center', icon: 'calendar-clock' },
      { to: '/exams', label: 'Examination Center', icon: 'clipboard-list' },
    ],
  },
  {
    title: 'Build & Career',
    items: [
      { to: '/projects', label: 'Project Lab', icon: 'folder-git-2' },
      { to: '/career', label: 'Career Studio', icon: 'briefcase' },
      { to: '/analytics', label: 'Analytics', icon: 'bar-chart-3' },
      { to: '/settings', label: 'Settings', icon: 'settings' },
    ],
  },
]

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items)
