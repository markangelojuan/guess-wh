import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Room from './pages/Room'
import { useGameSounds } from './hooks/useGameSounds'
import SoundToggle from './components/ui/SoundToggle'

export default function App() {
  useGameSounds()
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room/:code" element={<Room />} />
      </Routes>

      <SoundToggle />
    </div>
  )
}