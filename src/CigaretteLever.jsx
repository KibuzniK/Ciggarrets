import { useState, useEffect, useRef, useCallback } from 'react'
import './CigaretteLever.css'
import Package from './assets/Package.png';
import Star from './assets/Star.png';
import Cigarette from './assets/Cigarette.png';
import Face1 from './assets/Face1.png';
import Face2 from './assets/Face2.png';
import Face3 from './assets/Face3.png';
import Face4 from './assets/Face4.png';
import Face5 from './assets/Face5.png';


// ─── Flying cigarette ────────────────────────────────────────────────────────

let flyId = 0
function makeFlyingCig(containerWidth, state) {
  const id      = flyId++
  const baseX   = 0
  const y       =  Math.random() * 50 + state +15
  const angle   =  180 + (Math.random() - 0.5) * 10
  const travel  = 1200
  const delay   = Math.random() * 200
  return { id, x: baseX, y, angle, travel, delay }
}

// ─── Smoke puff ──────────────────────────────────────────────────────────────

let smokeId = 0
function makeSmoke(containerWidth) {
  return {
    id: smokeId++,
    x: containerWidth * 0.88 + (Math.random() - 0.5) * 100,
    y: 55 + Math.random() * 25,
  }
}

// ─── State labels ────────────────────────────────────────────────────────────

const STATE_LABELS  = ['היום אני מפסיק', 'נשבע שזהו', '?אולי רק אחת', 'מגיע לי נו',  'זאת האחרונה']
const HEALTH_COLORS = ['#3B6D11', '#639922', '#BA7517', '#993C1D', '#791F1F']
const Face = [{ src: Face1 }, { src: Face2 }, { src: Face3 }, { src: Face4 }, { src: Face5 }]

function getState(val) {
  if (val < 20) return 0
  if (val < 40) return 1
  if (val < 60) return 2
  if (val < 85) return 3
  return 4
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function CigaretteLever({ cigaretteRef, isHovering, isHeld, onSliderChange }) {
  const [sliderVal,    setSliderVal]    = useState(20)
  const [flyingCigs,   setFlyingCigs]   = useState([])
  const [smokePuffs,   setSmokePuffs]   = useState([])
  const [titlePressed,  setTitlePressed]  = useState(false)
  const leverAreaRef   = useRef(null)
  const flyTimerRef    = useRef(null)
  const smokeTimerRef  = useRef(null)
  const lastStateRef   = useRef(0)
  const trackRef     = useRef(null)


  const currentState  = getState(sliderVal)
  const healthPct     = Math.max(5, Math.round((1 - sliderVal / 100) * 100))
  const containerW    = trackRef.current?.offsetWidth ?? 400
  

  // Thumb position (mirrors native range thumb math)
  const thumbW   = 28
  const trackPct = sliderVal / 100
  const thumbPx  = containerW ? trackPct * containerW  : 0
  const cigRotation = (sliderVal / 100) * -180 - 90
  const titleWeight = (sliderVal / 100) * 1000 + 100
  const borderSize = (sliderVal / 100) * 5 + 1
  const bgColor = `hsl(${240 - (sliderVal / 100) * 240}, 70%, ${30 + (sliderVal / 100) * -25}%)`
  const showStar = !isHeld && sliderVal < 80

  const spawnCigs = useCallback((state) => {
    const count = state === 3 ? 1 : 3
    setFlyingCigs(prev => [
      ...prev,
      ...Array.from({ length: count }, () => makeFlyingCig(containerW, state))
    ])
    setTimeout(() => {
      setFlyingCigs(prev => prev.slice(count))
    }, 900)
  }, [containerW])

  useEffect(() => {
    if (currentState === lastStateRef.current) return
    lastStateRef.current = currentState

    clearInterval(flyTimerRef.current)
    clearInterval(smokeTimerRef.current)
    setFlyingCigs([])
    setSmokePuffs([])

    if (currentState >= 3) {
      const interval = currentState === 3 ? 1300 : 700
      spawnCigs(currentState)
      flyTimerRef.current = setInterval(() => spawnCigs(currentState), interval)
    }
    if (currentState >= 4) {
      smokeTimerRef.current = setInterval(() => {
        const puff = makeSmoke(containerW)
        setSmokePuffs(prev => [...prev, puff])
        setTimeout(() => setSmokePuffs(prev => prev.filter(p => p.id !== puff.id)), 1100)
      }, 450)
    }
    return () => {
      clearInterval(flyTimerRef.current)
      clearInterval(smokeTimerRef.current)
    }
  }, [currentState, spawnCigs, containerW])

  const handleTitleClick = () => {
    setTitlePressed(true);
    setTimeout(() => setTitlePressed(false), 5000);
  }

  return (
    <div className="cl-wrapper"style={{ backgroundColor: bgColor, transition: 'background-color 0.4s' }}>
      <div className="cl-stage" ref={leverAreaRef}>

        {/* LEFT: cig pack */}
        <div className="cl-endpoint cl-endpoint--left">
          {/* 🔁 Swap with: <img src="/assets/pack.png" alt="cigarette pack" className="asset-pack" /> */}
          <img src={Package} className="asset-pack" />
        </div>

        {/* LEVER TRACK */}
          <div className="cl-track-wrap" ref={trackRef}>
          <div className="cl-track">
            <div className="cl-track-fill" style={{ width: `${sliderVal}%` }} />
          </div>

          {/* Star background behind the cigarette */}
          {showStar && (
            <img
              src={Star}
              className="asset-star"
              alt="star"
              style={{ left: `${thumbPx}px` }}
            />
          )}

          {/* Slider handle rendered as a cigarette */}
          <div
            className="cl-slider-cig"
            ref={cigaretteRef}
            style={{
              left: `${thumbPx}px`,
              transform: isHovering ? 'translate(-50%, -50%) scale(1.2)' : 'translate(-50%, -50%)'
            }}
          >
            {/* 🔁 Swap with: <img src="/assets/cig.png" alt="cigarette" className="asset-cig" /> */}
            <img src={Cigarette} className="asset-cig" style={{ transform: `rotate(${cigRotation}deg)` }} />
          </div>

          {/* Flying cigarettes 
          {flyingCigs.map(cig => (
            <div
              key={cig.id}
              className="cl-flying-cig"
              style={{
                left:            `${cig.x}px`,
                top:             `${cig.y}px`,
                '--angle':       `${cig.angle}deg`,
                '--travel':      `-${cig.travel}px`,
                animationDelay:  `${cig.delay}ms`,
              }}
            >
              <img src="/assets/Cigarette.png" className="asset-cig-sm" />
            </div>
          ))}*/}

          {/* Smoke puffs */}
          {smokePuffs.map(puff => (
            <div
              key={puff.id}
              className="cl-smoke"
              style={{ left: `${puff.x}px`, top: `${puff.y}px` }}
            />
          ))}

          {/* Native range input (invisible thumb — visual thumb is cl-slider-cig) */}
          <input
            type="range"
            min="0" max="100" step="1"
            value={sliderVal}
            onChange={e => {
              const value = Number(e.target.value)
              setSliderVal(value)
              onSliderChange?.(value)
            }}
            className="cl-range"
            aria-label="Cigarette lever"
          />
        </div>

        {/* RIGHT: face */}
        <div className="cl-endpoint cl-endpoint--right">
          {/* 🔁 Swap with: <img src={`/assets/face-${currentState + 1}.png`} alt="face" className="asset-face" /> */}
            <img src={Face[currentState].src} className="asset-face" />           
        </div>
      </div>

      {/* Health bar 
      <div className="cl-health-row">
        <span className="cl-health-label">healthy</span>
        <div className="cl-health-bg">
          <div
            className="cl-health-fill"
            style={{
              width:      `${healthPct}%`,
              background: HEALTH_COLORS[currentState],
            }}
          />
        </div>
        <span className="cl-health-label cl-health-label--right">smoker</span>
      </div>*/}

      {/* Status 
      <p className="cl-status">{STATE_LABELS[currentState]}</p>
      */}
      <div className="app-title" style={{ fontWeight: `${titleWeight}` , border: `${borderSize}px solid #ffb700` }} onClick={handleTitleClick}>
        {titlePressed ? 'טוב אחי' : STATE_LABELS[currentState]}
      </div>
    </div>
  )
}
