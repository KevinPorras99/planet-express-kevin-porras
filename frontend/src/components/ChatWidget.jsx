import { useState, useRef, useEffect } from 'react'
import { chatWithAI } from '../lib/api'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: '¡Buenas noticias a todos! Soy el experto en el universo de Futurama. Pregúntame sobre personajes, planetas, episodios, la nave Planet Express, ¡o cualquier cosa del año 3000!',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      inputRef.current?.focus()
    }
  }, [open, messages])

  async function handleSend() {
    const text = input.trim()
    if (!text || loading) return

    setInput('')
    setError(null)
    setMessages((prev) => [...prev, { role: 'user', text }])
    setLoading(true)

    try {
      const res = await chatWithAI(text)
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.response }])
    } catch (err) {
      const status = err.response?.status
      let msg = 'Error inesperado. Intenta de nuevo.'
      if (status === 401) msg = 'API key de OpenAI inválida. Contacta al administrador.'
      else if (status === 429) msg = 'Límite de uso alcanzado. Intenta más tarde.'
      else if (status === 504) msg = 'Timeout al conectar con la IA. Intenta de nuevo.'
      else if (status === 503) msg = 'El servicio de IA no está configurado.'
      else if (err.response?.data?.detail) msg = err.response.data.detail
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-pe-green hover:bg-pe-green-light transition-colors shadow-lg flex items-center justify-center animate-pulse-glow"
        title="Chat Futurama AI"
      >
        {open ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col rounded-xl border border-pe-dark-3 bg-pe-dark-2 shadow-2xl animate-slide-up overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-pe-dark-3 border-b border-pe-dark-4">
            <div className="w-8 h-8 rounded-full bg-pe-green flex items-center justify-center text-sm font-bold text-white font-mono">
              PE
            </div>
            <div>
              <p className="text-pe-light text-sm font-semibold font-display">Planet Express AI</p>
              <p className="text-pe-muted text-xs font-mono">Experto en Futurama</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 max-h-80">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-pe-green text-white rounded-br-none'
                      : 'bg-pe-dark-4 text-pe-light rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-pe-dark-4 rounded-lg rounded-bl-none px-4 py-2">
                  <div className="flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-pe-muted animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-pe-muted animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-pe-muted animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="text-pe-red text-xs text-center bg-pe-red/10 rounded-lg px-3 py-2 border border-pe-red/30">
                {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 px-3 py-3 border-t border-pe-dark-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pregunta sobre Futurama..."
              disabled={loading}
              className="flex-1 bg-pe-dark-3 text-pe-light text-sm rounded-lg px-3 py-2 outline-none border border-pe-dark-4 focus:border-pe-green transition-colors placeholder-pe-muted disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-lg bg-pe-green hover:bg-pe-green-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
