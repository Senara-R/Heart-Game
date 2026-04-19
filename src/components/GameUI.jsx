import React from 'react'
import { Link } from 'react-router-dom'
import user from '../images/Anime21.png'

import Background from './Layout/Background'

const GameUI = () => {
  return (

    <>
      <Background />
      <h1 className='text-center text-3xl tracking-[0.25em] text-cyan-300 font-extrabold md:relative md:-inset-y-115 md:-inset-x- drop-shadow-[0_6px_20px_rgba(34,211,238,0.45)]'>THE BALL</h1>
      <div className='inline-flex justify-items-center justify-self-center'>
        <Link to="/Register"><img src={user} className='w-33 transition delay-150 duration-300 ease-in-out hover:translate-y-1 hover:scale-110 cursor-pointer md:relative md:-inset-y-120 md:inset-x-156 drop-shadow-[0_8px_20px_rgba(6,182,212,0.45)]' /><h1 className='text-black relative -inset-y-152 inset-x-156 font-semibold tracking-wide bg-white/90 px-2 rounded-md'>User register</h1></Link>
      </div>
    </>

  )
}

export default GameUI