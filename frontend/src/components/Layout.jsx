import Navbar from './Navbar'
import ChatWidget from './ChatWidget'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {children}
      </main>
      <footer className="border-t border-pe-dark-3 py-4 text-center">
        <p className="text-pe-muted text-xs font-mono">
          Planet Express, Inc. © 3000 — "Our Crew Is Replaceable. Your Package Isn't."
        </p>
      </footer>
      <ChatWidget />
    </div>
  )
}
