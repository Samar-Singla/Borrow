"use client"

import React from "react"

const TextLoop: React.FC = () => {
  return (
    <div className="loop-wrapper">
      <div className="loop-track">
        <h1>
          <b>BUY</b> SELL <b><i>BORROW</i></b> <span>LEND</span> BUY
          <span><i>SHARE</i></span>
        </h1>
        <h1>
          <b>BUY</b> SELL <b><i>BORROW</i></b> <span>LEND</span> BUY
          <span><i>SHARE</i></span>
        </h1>
        <h1>
          <b>BUY</b> SELL <b><i>BORROW</i></b> <span>LEND</span> BUY
          <span><i>SHARE</i></span>
        </h1>
        <h1>
          <b>BUY</b> SELL <b><i>BORROW</i></b> <span>LEND</span> BUY
          <span><i>SHARE</i></span>
        </h1>
      </div>
      <style jsx>{`
        .loop-wrapper {
          position: relative;
          width: 100%;
          overflow: hidden;
          white-space: nowrap;
          /* Fallback to system fonts if gilroy is missing */
          font-family: "Geist", "Inter", sans-serif; 
          z-index: 0;
          margin-top: 8rem;
          margin-bottom: 4rem;
          display: flex;
          justify-content: center;
          opacity: 0.3; /* Subtle background text */
          mask-image: linear-gradient(to right, transparent, black 20%, black 80%, transparent);
        }

        .loop-track {
          display: flex;
          width: max-content;
          animation: scrollLoop 30s linear infinite;
        }

        .loop-track h1 {
          margin: 0;
          font-weight: 800;
          line-height: 1;
          color: rgba(255,255,255,0.1); /* Subtle white */
          letter-spacing: -0.02em;
          padding-right: 4rem;
          font-size: 6rem;
        }

        .loop-track h1 b {
          color: rgba(255,255,255,0.2);
        }

        /* Outline text */
        .loop-track h1 span {
          -webkit-text-stroke: 1px rgba(56, 189, 248, 0.3); /* Primary color with opacity */
          color: transparent;
          font-style: italic;
        }

        @keyframes scrollLoop {
          from { transform: translateX(0); }
          to { transform: translateX(-25%); } /* Adjust based on number of items */
        }

        @media (max-width: 768px) {
          .loop-track h1 {
            font-size: 4rem;
          }
        }
      `}</style>
    </div>
  )
}

export default TextLoop
