import { useState, Suspense, Component } from 'react'
import { AnimatePresence } from 'framer-motion'
import Landing from './components/Landing'
import MiMoUniverse from './components/MiMoUniverse'
import LoadingScreen from './components/LoadingScreen'

class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-xiaomi-darker text-white p-8">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold mb-2">渲染出错了</h2>
            <p className="text-gray-400 text-sm mb-4">{this.state.error.message}</p>
            <button
              onClick={() => { this.setState({ error: null }); window.location.reload() }}
              className="px-6 py-2 bg-xiaomi-orange rounded-lg cursor-pointer"
            >
              刷新重试
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const [started, setStarted] = useState(false)

  return (
    <ErrorBoundary>
      <div className="w-full h-full relative">
        <AnimatePresence mode="wait">
          {!started ? (
            <Landing key="landing" onStart={() => setStarted(true)} />
          ) : (
            <Suspense fallback={<LoadingScreen />}>
              <MiMoUniverse key="universe" />
            </Suspense>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  )
}
