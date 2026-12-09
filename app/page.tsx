import Home from '@/components/Home'
import Landing from '@/components/Landing'

// Both are in the HTML: first-time visitors and search engines get the landing page,
// returning readers (html.visited, set before paint in app/layout.tsx) get their shelves.
export default function HomePage() {
  return (
    <>
      <div className="landing-only">
        <Landing />
      </div>
      <div className="app-only">
        <Home />
      </div>
    </>
  )
}
