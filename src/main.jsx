import React, { lazy, Suspense, useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App.jsx'
import { DemoCartProvider } from './context/DemoCartContext.jsx'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import './styles/index.css'

const StaffApp = lazy(() => import('./StaffApp.jsx'))
const isStaffRoute = () => ['#admin', '#/admin'].includes(window.location.hash.toLowerCase())

function Site() {
  const [staff, setStaff] = useState(isStaffRoute)
  useEffect(() => {
    const syncRoute = () => setStaff(isStaffRoute())
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  return staff
    ? <Suspense fallback={<p role="status" className="p-4">Завантажуємо вхід для персоналу…</p>}><StaffApp /></Suspense>
    : <DemoCartProvider><App /></DemoCartProvider>
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary><Site /></ErrorBoundary>
  </React.StrictMode>,
)
