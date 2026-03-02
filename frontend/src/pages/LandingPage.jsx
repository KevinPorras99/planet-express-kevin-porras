import { SignInButton, SignUpButton } from '@clerk/clerk-react'
import { LockIcon, SparklesIcon, PackageIcon, BoltIcon, RocketIcon } from '../components/Icons'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-pe-green/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pe-red/5 rounded-full blur-3xl" />
        {/* Stars */}
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-0.5 h-0.5 bg-white/40 rounded-full"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.7 + 0.1,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-2xl animate-slide-up">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-48 h-48 flex items-center justify-center mx-auto mb-6 rounded-full overflow-hidden bg-gradient-to-br from-pe-green/20 to-pe-red/20 border-2 border-pe-green/40 shadow-2xl shadow-pe-green/20">
            <img
              src="/planet-express-logo-removebg.png"
              alt="Planet Express Logo"
              className="w-full h-full object-cover animate-pulse-glow"
              onError={(e) => {
                e.target.style.display = 'none'
                const fallback = e.target.parentElement.querySelector('.fallback-icon')
                if (fallback) fallback.style.display = 'flex'
              }}
            />
            <div className="fallback-icon hidden items-center justify-center absolute">
              <RocketIcon className="w-24 h-24 text-pe-light" />
            </div>
          </div>
          <h1 className="font-display font-800 text-4xl sm:text-5xl text-pe-light mb-2 tracking-tight">
            PLANET EXPRESS
          </h1>
          <p className="font-mono text-pe-green text-sm tracking-[0.3em] uppercase">
            Intergalactic Shipping Tracker
          </p>
        </div>

        <p className="text-pe-muted text-lg mb-2 font-body max-w-md mx-auto leading-relaxed">
          "Good news everyone — we're accepting intergalactic delivery requests!"
        </p>
        <p className="text-pe-muted/60 text-sm mb-10 font-mono">— Prof. Hubert J. Farnsworth</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <SignInButton mode="modal">
            <button className="btn-primary text-base py-3 px-8 flex items-center gap-2 justify-center">
              <LockIcon className="w-5 h-5" /> Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="btn-secondary text-base py-3 px-8 flex items-center gap-2 justify-center">
              <SparklesIcon className="w-5 h-5" /> Create Account
            </button>
          </SignUpButton>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-4 sm:gap-8">
          {[
            { icon: <PackageIcon className="w-7 h-7 mx-auto" />, label: 'Track Packages', desc: 'Real-time status updates' },
            { icon: <SparklesIcon className="w-7 h-7 mx-auto" />, label: 'Intergalactic', desc: 'Across any galaxy' },
            { icon: <BoltIcon className="w-7 h-7 mx-auto" />, label: 'Express Routes', desc: 'Urgent deliveries available' },
          ].map((f) => (
            <div key={f.label} className="text-center">
              <div className="text-2xl mb-2">{f.icon}</div>
              <p className="font-display font-semibold text-pe-light text-sm">{f.label}</p>
              <p className="text-pe-muted text-xs mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
