import { useEffect, useState } from 'react'
import { startLenis, getLenis } from './lib/lenis'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Why from './components/Why'
import Skies from './components/Skies'
import Week from './components/Week'
import Notes from './components/Notes'
import Departures from './components/Departures'
import Closing, { Footer } from './components/Closing'

export default function App() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const l = startLenis(); l.stop()
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('is-loading', !ready)
    if (ready) getLenis()?.start()
  }, [ready])

  return (
    <>
      <Loader onDone={() => setReady(true)} />
      <Nav />
      <main>
        <Hero ready={ready} />
        <Why />
        <Skies />
        <Week />
        <Notes />
        <Departures />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
