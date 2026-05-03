import { useEffect, useRef, useState } from 'react'
import CigaretteLever from './CigaretteLever'
import './App.css'
import Hand from './assets/Hand.png';
import HandHold from './assets/HandHold.png';

export default function App() {
  const cursorRef = useRef(null)
  const cigaretteRef = useRef(null)
  const [isHeld, setIsHeld] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const [sliderVal, setSliderVal] = useState(20)

  useEffect(() => {
    const move = (e) => {
      const cursor = cursorRef.current
      if (!cursor) return

      const rect = cigaretteRef.current?.getBoundingClientRect()
      const isOverCig = rect
        ? e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom
        : false
      setIsHovering(isOverCig)

      cursor.style.left = `${e.clientX}px`
      cursor.style.top = `${e.clientY}px`
    }

    const down = () => setIsHeld(true)
    const up = () => setIsHeld(false)

    document.addEventListener('mousemove', move)
    document.addEventListener('mousedown', down)
    document.addEventListener('mouseup', up)
    document.addEventListener('mouseleave', up)
    window.addEventListener('blur', up)

    return () => {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mousedown', down)
      document.removeEventListener('mouseup', up)
      document.removeEventListener('mouseleave', up)
      window.removeEventListener('blur', up)
    }
  }, [])

  return (
    <main className="app-root">
      <div
        className="custom-cursor"
        ref={cursorRef}
        style={{
          backgroundImage: `url(${isHeld ? {HandHold} : {Hand}})`,
          filter: `saturate(${1 - sliderVal / 100}) contrast(${1 + sliderVal / 100})`
        }}
      />
      <CigaretteLever
        cigaretteRef={cigaretteRef}
        isHovering={isHovering}
        isHeld={isHeld}
        onSliderChange={setSliderVal}
      />
    </main>
  )
}