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
          { path: '/explore/:id', lazy: () => import('./pages/Subject') },
          { path: '/paths', lazy: () => import('./pages/Paths') },
          { path: '/lab', lazy: () => import('./pages/Labs') },
          { path: '/lab/:id', lazy: () => import('./pages/Lab') },
          { path: '/how-things-work', lazy: () => import('./pages/Devices') },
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
