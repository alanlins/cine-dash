import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { ErrorState } from './components/ErrorState'
import { LoadingState } from './components/LoadingState'
import { I18nProvider } from './i18n/I18nProvider'
import { getMissingKeyError, isApiKeyConfigured } from './lib/api'

// One chunk per page: the first visit only downloads what it shows.
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })))
const TopRated = lazy(() => import('./pages/TopRated').then((m) => ({ default: m.TopRated })))
const Popular = lazy(() => import('./pages/Popular').then((m) => ({ default: m.Popular })))
const Search = lazy(() => import('./pages/Search').then((m) => ({ default: m.Search })))
const Details = lazy(() => import('./pages/Details').then((m) => ({ default: m.Details })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 md:py-8">
      <LoadingState count={10} />
    </div>
  )
}

function AppContent() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-900 text-white">
      <Header />
      <main className="flex-grow">
        {!isApiKeyConfigured() ? (
          <div className="mx-auto max-w-7xl px-4 py-12">
            <ErrorState error={getMissingKeyError()} />
          </div>
        ) : (
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/top-rated" element={<TopRated />} />
              <Route path="/popular" element={<Popular />} />
              <Route path="/search" element={<Search />} />
              <Route path="/details/:mediaType/:id" element={<Details />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        )}
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </I18nProvider>
  )
}

export default App
