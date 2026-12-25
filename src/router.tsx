import { createBrowserRouter, redirect } from 'react-router'
import { Shell } from './components/shell/Shell'
import { Loading } from './components/ui/blocks'
import { Broken, NotFound } from './pages/Fallback'

/** Every page is its own chunk. Each page module exports `Component`. */
export const router = createBrowserRouter([
  {
    element: <Shell />,
    hydrateFallbackElement: <Loading />,
    children: [
      {
        errorElement: <Broken />,
        children: [
          { path: '/', lazy: () => import('./pages/Home') },
          { path: '/explore', lazy: () => import('./pages/Explore') },
          { path: '/explore/:id', lazy: () => import('./pages/Domain') },
          { path: '/explore/:domain/:id', lazy: () => import('./pages/Topic') },
          { path: '/paths', lazy: () => import('./pages/Paths') },
          { path: '/lab', lazy: () => import('./pages/Labs') },
          { path: '/lab/:id', lazy: () => import('./pages/Lab') },
          { path: '/lab/:lab/bench', lazy: () => import('./pages/OpenBench') },
          { path: '/lab/:lab/:experiment', lazy: () => import('./pages/Experiment') },
          { path: '/visualizations', lazy: () => import('./pages/Visualizations') },
          { path: '/visualizations/:id', lazy: () => import('./pages/Visualization') },
          { path: '/engineering', lazy: () => import('./pages/engineering/Hub') },
          { path: '/engineering/areas/:id', lazy: () => import('./pages/engineering/AreaPage') },
          { path: '/engineering/lifecycle', lazy: () => import('./pages/engineering/Lifecycle') },
          { path: '/engineering/projects', lazy: () => import('./pages/engineering/Projects') },
          { path: '/engineering/projects/:id', lazy: () => import('./pages/engineering/ProjectPage') },
          { path: '/engineering/design', lazy: () => import('./pages/engineering/Designs') },
          { path: '/engineering/design/:id', lazy: () => import('./pages/engineering/DesignPage') },
          { path: '/engineering/handbook', lazy: () => import('./pages/engineering/Handbook') },
          { path: '/engineering/handbook/:id', lazy: () => import('./pages/engineering/HandbookPage') },
          { path: '/engineering/references', lazy: () => import('./pages/engineering/References') },
          { path: '/systems', lazy: () => import('./pages/systems/Hub') },
          { path: '/systems/areas/:id', lazy: () => import('./pages/systems/Area') },
          { path: '/systems/projects', lazy: () => import('./pages/systems/Projects') },
          { path: '/systems/projects/:id', lazy: () => import('./pages/systems/ProjectPage') },
          { path: '/systems/tables', lazy: () => import('./pages/systems/Tables') },
          { path: '/systems/tools', lazy: () => import('./pages/systems/Tools') },
          { path: '/systems/references', lazy: () => import('./pages/systems/References') },
          { path: '/how-things-work', lazy: () => import('./pages/Devices') },
          { path: '/how-things-work/compare', lazy: () => import('./pages/Compare') },
          { path: '/how-things-work/scenarios/:id', lazy: () => import('./pages/Scenario') },
          { path: '/how-things-work/case-studies/:id', lazy: () => import('./pages/CaseStudy') },
          { path: '/how-things-work/:id', lazy: () => import('./pages/Device') },
          { path: '/atlas', lazy: () => import('./pages/Atlas') },
          { path: '/learn/:id', lazy: () => import('./pages/Lesson') },
          { path: '/search', lazy: () => import('./pages/SearchPage') },
          {
            path: '/library',
            lazy: () => import('./pages/library/Library'),
            children: [
              { index: true, loader: () => redirect('/library/saved') },
              { path: 'saved', lazy: () => import('./pages/library/Saved') },
              { path: 'lessons', lazy: () => import('./pages/library/Lessons') },
              { path: 'topics', lazy: () => import('./pages/library/Topics') },
              { path: 'notes', lazy: () => import('./pages/library/Notes') },
              { path: 'glossary', lazy: () => import('./pages/library/Glossary') },
              { path: 'diagrams', lazy: () => import('./pages/library/Diagrams') },
              { path: 'history', lazy: () => import('./pages/library/History') },
            ],
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])
