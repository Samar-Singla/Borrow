"use client"

import React from "react"

const TextLoop: React.FC = () => {
  return (
    <div id="loop">
      <h1>
        <b>BUY</b>SELL <b><i>BORROW</i></b> <span>LEND</span>BUY
        <span><i>SHARE</i></span>
      </h1>
      <h1>
        <b>BUY</b>SELL <b><i>BORROW</i></b> <span>LEND</span>BUY
        <span><i>SHARE</i></span>
      </h1>
      <h1>
        <b>BUY</b>SELL <b><i>BORROW</i></b> <span>LEND</span>BUY
        <span><i>SHARE</i></span>
      </h1>
     <h1>
        <b>BUY</b>SELL <b><i>BORROW</i></b> <span>LEND</span>BUY
        <span><i>SHARE</i></span>
      </h1>
      <style jsx>{`
        #loop {
          display: flex;
          position: absolute;
          top: 2.5%;
          height: 25%;
          width: 100%;
          font-size: 100px;
          white-space: nowrap;
          font-family: gilroy, sans-serif;
          overflow: hidden;
        }

        #loop > h1 {
          font-weight: 400;
          animation: anim 15s linear infinite;
          margin: 0;
          padding-right: 50px;
        }

        #loop > h1 > span {
          -webkit-text-stroke: 1.2px rgb(59, 130, 246);
          color: transparent;
          font-weight: 500;
        }

        @keyframes anim {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        /* Base styling — applies to all screens */
.loop-wrapper {
  position: relative;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  font-family: gilroy, sans-serif;
  z-index: 1;
  margin-top: 4rem;         /* distance from navbar */
  margin-bottom: 6rem;      /* gap before next section */
  display: flex;
  justify-content: center;
}

.loop-track {
  display: flex;
  width: max-content;
  animation: scrollLoop 18s linear infinite;
}

.loop-track h1 {
  margin: 0;
  font-weight: 400;
  line-height: 1.1;
  color: white;
  letter-spacing: 1px;
  padding-right: 80px;       /* controls spacing between repeats */
  font-size: 4rem;           /* default font size */
}

/* Gradient-stroked blue text */
.loop-track h1 span {
  -webkit-text-stroke: 1.5px rgb(59, 130, 246);
  color: transparent;
  font-weight: 600;
}

/* Animation */
@keyframes scrollLoop {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

/* === DESKTOP (≥1280px) === */
@media (min-width: 1280px) {
  .loop-wrapper {
    margin-top: 6rem;       /* adjust vertical placement */
    margin-bottom: 8rem;
  }
  .loop-track h1 {
    font-size: 6rem;        /* make text larger */
    padding-right: 100px;   /* more spacing between loops */
  }
}

/* === LARGE LAPTOP (1024px–1279px) === */
@media (max-width: 1279px) and (min-width: 1024px) {
  .loop-wrapper {
    margin-top: 5rem;
    margin-bottom: 7rem;
  }
  .loop-track h1 {
    font-size: 5rem;
    padding-right: 80px;
  }
}

/* === TABLET (768px–1023px) === */
@media (max-width: 1023px) and (min-width: 768px) {
  .loop-wrapper {
    margin-top: 3.5rem;
    margin-bottom: 6rem;
  }
  .loop-track h1 {
    font-size: 3.5rem;
    padding-right: 60px;
  }
}

/* === MOBILE (480px–767px) === */
@media (max-width: 767px) and (min-width: 480px) {
  .loop-wrapper {
    margin-top: 2.5rem;
    margin-bottom: 4rem;
  }
  .loop-track h1 {
    font-size: 2.4rem;
    padding-right: 40px;
  }
}

/* === SMALL MOBILE (≤479px) === */
@media (max-width: 479px) {
  .loop-wrapper {
    margin-top: 2rem;
    margin-bottom: 3rem;
  }
  .loop-track h1 {
    font-size: 1.8rem;
    padding-right: 30px;
  }
}

      `}</style>
    </div>
  )
}

export default TextLoop
