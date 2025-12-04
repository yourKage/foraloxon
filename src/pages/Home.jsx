import React, { useEffect, useState } from 'react'
import ExhibitCard from '../components/ExhibitCard'
import Starfield from '../components/Starfield'

export default function Home(){
  const [exhibits, setExhibits] = useState([])

  useEffect(()=>{
    // load local sample JSON
    fetch('/exhibits.json')
      .then(r => r.json())
      .then(data => setExhibits(data))
      .catch(()=> setExhibits([]))
  },[])

  return (
    <div className="min-h-screen p-8">
      <Starfield />
      <header className="max-w-4xl mx-auto text-center py-8">
        <h1 className="text-4xl font-extrabold">The Museum of Her</h1>
        <p className="mt-2 text-gray-600">A small museum dedicated to everything that makes her radiant.</p>
      </header>

      <main className="max-w-5xl mx-auto grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {exhibits.map((ex,i) => <ExhibitCard key={i} exhibit={ex} />)}
      </main>

      <footer className="max-w-4xl mx-auto text-center mt-12 text-sm text-gray-500">
        Tip: edit <code>public/exhibits.json</code> to customize the museum.
      </footer>
    </div>
  )
}
