'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FiLoader, FiChevronDown, FiChevronUp } from 'react-icons/fi'

// TypeScript interfaces from actual agent response structure
interface GreetingResponse {
  status: 'success' | 'error'
  result: {
    greeting: string
    occasion: string
    personalized_for: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface GreetingHistoryItem {
  greeting: string
  occasion: string
  personalized_for: string
  timestamp: string
}

const AGENT_ID = '6985e914dea12af725a893dd'
const OCCASIONS = ['General', 'Morning', 'Birthday', 'Congratulations'] as const
type Occasion = typeof OCCASIONS[number]

export default function Home() {
  const [name, setName] = useState('')
  const [selectedOccasion, setSelectedOccasion] = useState<Occasion>('General')
  const [loading, setLoading] = useState(false)
  const [currentGreeting, setCurrentGreeting] = useState<GreetingResponse['result'] | null>(null)
  const [history, setHistory] = useState<GreetingHistoryItem[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('greeting_history')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (e) {
        console.error('Failed to parse history:', e)
      }
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('greeting_history', JSON.stringify(history))
    }
  }, [history])

  const handleGetGreeting = async () => {
    if (!name.trim()) {
      setError('Please enter your name')
      return
    }

    setLoading(true)
    setError(null)
    setCurrentGreeting(null)

    try {
      const message = `Generate a ${selectedOccasion} greeting for ${name}`
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const greetingData = result.response.result as GreetingResponse['result']
        setCurrentGreeting(greetingData)

        // Add to history (max 5 items)
        const newHistoryItem: GreetingHistoryItem = {
          ...greetingData,
          timestamp: new Date().toISOString()
        }
        setHistory(prev => [newHistoryItem, ...prev.slice(0, 4)])
      } else {
        setError(result.response.message || 'Failed to generate greeting')
      }
    } catch (err) {
      setError('An unexpected error occurred')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-[hsl(120,10%,4%)] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-[hsl(120,80%,65%)] mb-2 font-mono tracking-tight">
            <span className="inline-block animate-pulse-glow">{'>'}</span> Greeting Assistant
          </h1>
          <p className="text-[hsl(120,60%,50%)] font-mono text-sm">
            Terminal-based greeting generation system
          </p>
        </div>

        {/* Main Greeting Card */}
        <Card className="bg-[hsl(120,10%,8%)] border-2 border-[hsl(120,70%,45%)] shadow-lg shadow-[hsl(120,70%,45%)]/20 mb-6">
          <CardHeader>
            <CardTitle className="text-[hsl(120,80%,65%)] font-mono text-xl">
              Initialize Greeting Protocol
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Name Input */}
            <div className="space-y-2">
              <label className="text-[hsl(120,70%,50%)] font-mono text-sm block">
                {'>'} Enter Name:
              </label>
              <Input
                type="text"
                placeholder="Enter your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[hsl(120,10%,12%)] border-[hsl(120,70%,45%)] text-[hsl(120,80%,65%)] placeholder:text-[hsl(120,40%,35%)] font-mono focus:ring-2 focus:ring-[hsl(120,70%,45%)] focus:shadow-[0_0_10px_hsl(120,70%,45%)] transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleGetGreeting()}
              />
            </div>

            {/* Occasion Selector */}
            <div className="space-y-2">
              <label className="text-[hsl(120,70%,50%)] font-mono text-sm block">
                {'>'} Select Occasion:
              </label>
              <div className="flex gap-2 flex-wrap">
                {OCCASIONS.map((occasion) => (
                  <button
                    key={occasion}
                    onClick={() => setSelectedOccasion(occasion)}
                    className={`px-4 py-2 rounded-full font-mono text-sm border-2 transition-all ${
                      selectedOccasion === occasion
                        ? 'bg-[hsl(120,70%,45%)] border-[hsl(120,70%,45%)] text-[hsl(120,10%,4%)] shadow-[0_0_15px_hsl(120,70%,45%)]'
                        : 'bg-[hsl(120,10%,12%)] border-[hsl(120,60%,35%)] text-[hsl(120,70%,50%)] hover:border-[hsl(120,70%,45%)] hover:shadow-[0_0_10px_hsl(120,70%,45%)]'
                    }`}
                  >
                    {occasion}
                  </button>
                ))}
              </div>
            </div>

            {/* Get Greeting Button */}
            <Button
              onClick={handleGetGreeting}
              disabled={loading}
              className="w-full bg-gradient-to-r from-[hsl(120,70%,45%)] to-[hsl(120,80%,55%)] hover:from-[hsl(120,80%,55%)] hover:to-[hsl(120,80%,65%)] text-[hsl(120,10%,4%)] font-mono font-bold text-lg h-12 border-2 border-[hsl(120,80%,65%)] shadow-lg shadow-[hsl(120,70%,45%)]/30 hover:shadow-[hsl(120,80%,65%)]/50 hover:translate-y-[-2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <FiLoader className="animate-spin" />
                  Processing...
                </span>
              ) : (
                '> Execute Greeting Generation'
              )}
            </Button>

            {/* Error Display */}
            {error && (
              <div className="bg-red-950/50 border-2 border-red-600 rounded p-3 animate-fade-in">
                <p className="text-red-400 font-mono text-sm">
                  {'>'} ERROR: {error}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Response Area */}
        {currentGreeting && (
          <Card className="bg-[hsl(120,10%,8%)] border-2 border-[hsl(120,80%,55%)] shadow-lg shadow-[hsl(120,80%,55%)]/30 mb-6 animate-fade-in">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-[hsl(120,80%,55%)] font-mono text-sm mt-1">{'>'}</span>
                  <div className="flex-1">
                    <p className="text-[hsl(120,80%,65%)] font-mono text-lg leading-relaxed">
                      {currentGreeting.greeting}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 text-[hsl(120,60%,45%)] font-mono text-xs border-t border-[hsl(120,40%,25%)] pt-3">
                  <span>Occasion: {currentGreeting.occasion}</span>
                  <span>•</span>
                  <span>For: {currentGreeting.personalized_for}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Greeting History */}
        {history.length > 0 && (
          <Card className="bg-[hsl(120,10%,8%)] border-2 border-[hsl(120,60%,35%)] shadow-lg shadow-[hsl(120,60%,35%)]/10">
            <CardHeader>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center justify-between w-full group"
              >
                <CardTitle className="text-[hsl(120,70%,50%)] font-mono text-lg">
                  {'>'} Greeting History ({history.length}/5)
                </CardTitle>
                <span className="text-[hsl(120,70%,50%)] group-hover:text-[hsl(120,80%,65%)] transition-colors">
                  {showHistory ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </span>
              </button>
            </CardHeader>
            {showHistory && (
              <CardContent className="space-y-3">
                {history.map((item, index) => (
                  <div
                    key={index}
                    className="bg-[hsl(120,10%,12%)] border border-[hsl(120,50%,30%)] rounded p-4 hover:border-[hsl(120,70%,45%)] transition-colors"
                  >
                    <p className="text-[hsl(120,75%,60%)] font-mono text-sm mb-2">
                      {item.greeting}
                    </p>
                    <div className="flex gap-3 text-[hsl(120,50%,40%)] font-mono text-xs">
                      <span>{item.occasion}</span>
                      <span>•</span>
                      <span>{item.personalized_for}</span>
                      <span>•</span>
                      <span>{formatTimestamp(item.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>
        )}
      </div>

      <style jsx global>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            text-shadow: 0 0 10px hsl(120, 80%, 65%);
          }
          50% {
            text-shadow: 0 0 20px hsl(120, 80%, 65%), 0 0 30px hsl(120, 80%, 55%);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
