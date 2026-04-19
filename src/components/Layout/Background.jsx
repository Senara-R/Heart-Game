import React, { useEffect } from 'react'

const Background = () => {
  //Stop screen scrolling
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);
  return (
    <div className='bg-[url(/src/images/Interface.png)] bg-contain bg-no-repeat border-2 border-sky-100/60 rounded-3xl font-mono justify-self-center w-100 h-150 text-center m-3 shadow-[0_20px_50px_-16px_rgba(15,23,42,0.85)] bg-slate-900/55 backdrop-blur-sm'>
      <div className='bg-[url(/src/images/Anime22.png)] bg-contain bg-no-repeat justify-items-center justify-self-center flex justify-center relative inset-y-8 inset-x-0 w-110 h-130 saturate-110 contrast-110'>

      </div>
    </div>
  )
}

export default Background