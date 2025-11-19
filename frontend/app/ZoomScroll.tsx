"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ZoomScroll.css";

export default function ZoomScroll() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: "+=180%",
          scrub: true,
          pin: true,
          anticipatePin: 1,
          markers: false, // set true for debugging
        },
      });

      // Step 1 — Zoom the background image
      tl.to(".zoom-img", {
        scale: 2,
        ease: "power2.inOut",
      });

      // Step 2 — Fade out the image (reveal text underneath)
      tl.to(".zoom-img", {
        opacity: 0,
        ease: "power2.out",
        duration: 1,
      });

      // Step 3 — Fade in text loop
      tl.to(
        ".textloop-line",
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power2.out",
        },
        "-=0.8" // slight overlap for cinematic feel
      );

      // Step 4 — Small hold before releasing pin
      tl.to({}, { duration: 0.5 });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="zoom-wrapper" ref={wrapperRef}>
      {/* Background image zooms and fades */}
      <img
        className="zoom-img"
        src="/borrow-bg.jpg" // Ensure this file is inside /public/
        alt="Zoom Scroll Background"
      />

      {/* Single continuous infinite text loop */}
      <div className="textloop-line">
        <div className="textloop-track">
          <h1>
            <b>BUY</b> SELL <b><i>BORROW</i></b> <span>LEND</span> BUY{" "}
            <span><i>SHARE</i></span> <b>BUY</b> SELL <b><i>BORROW</i></b>{" "}
            <span>LEND</span> BUY <span><i>SHARE</i></span> <b>BUY</b> SELL{" "}
            <b><i>BORROW</i></b> <span>LEND</span> BUY <span><i>SHARE</i></span>
          </h1>
          <h1>
            <b>BUY</b> SELL <b><i>BORROW</i></b> <span>LEND</span> BUY{" "}
            <span><i>SHARE</i></span> <b>BUY</b> SELL <b><i>BORROW</i></b>{" "}
            <span>LEND</span> BUY <span><i>SHARE</i></span> <b>BUY</b> SELL{" "}
            <b><i>BORROW</i></b> <span>LEND</span> BUY <span><i>SHARE</i></span>
          </h1>
        </div>
      </div>
    </section>
  );
}
