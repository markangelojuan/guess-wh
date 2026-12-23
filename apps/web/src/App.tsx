import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Room from './pages/Room'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room/:code" element={<Room />} />
      </Routes>
    </div>
  )
}