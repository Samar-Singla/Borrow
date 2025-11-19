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
          top: 56.5%;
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
      `}</style>
    </div>
  )
}

export default TextLoop
