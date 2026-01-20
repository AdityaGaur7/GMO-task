import { ArtworksTable } from './components/ArtworksTable'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <header className="app-header">
        <h1 className="app-title">Art Institute Gallery</h1>
        <p className="app-subtitle">Explore the collection with seamless pagination and selection</p>
      </header>

      <main className="container mx-auto px-4">
        <ArtworksTable />
      </main>

      <footer className="text-center text-gray-400 text-sm mt-8 pb-4">
        <p>Assignment Project - Built with React + PrimeReact</p>
      </footer>
    </div>
  )
}

export default App
