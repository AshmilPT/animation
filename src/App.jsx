import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

function App() {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const frameCount = 151;

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"]
  });

  // Relative path for local file support
  const getFramePath = (index) => `images/herosection/ezgif-frame-${index.toString().padStart(3, '0')}.png`;

  const renderFrame = (index) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const img = imagesRef.current[index];
    
    if (img && img.complete) {
      const canvasRatio = canvas.width / canvas.height;
      const imgRatio = img.width / img.height;
      
      let drawWidth, drawHeight, offsetX, offsetY;

      if (canvasRatio > imgRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
      } else {
        drawWidth = canvas.height * imgRatio;
        drawHeight = canvas.height;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
      }
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }
  };

  useEffect(() => {
    const preloadedImages = [];
    let loadedCount = 0;

    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      img.onload = () => {
        loadedCount++;
        if (loadedCount === frameCount) {
          setImagesLoaded(true);
          renderFrame(0);
          // Automatically start scroll after a brief delay once images are ready
          setTimeout(() => {
            startAutoScroll();
          }, 1000);
        }
      };
      preloadedImages.push(img);
    }
    imagesRef.current = preloadedImages;
    
    const resizeCanvas = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        renderFrame(0);
      }
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  useMotionValueEvent(heroScroll, "change", (latest) => {
    const frameIndex = Math.min(frameCount - 1, Math.max(0, Math.floor(latest * (frameCount - 1))));
    requestAnimationFrame(() => renderFrame(frameIndex));
  });

  // Auto-scroll logic
  const startAutoScroll = () => {
    const duration = 15000; // 15 seconds
    const start = window.scrollY;
    const end = heroRef.current.offsetHeight;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      window.scrollTo(0, start + (end - start) * ease);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  // Text scroll animations
  const t1Opacity = useTransform(heroScroll, [0, 0.1, 0.2], [1, 1, 0]);
  const t1Scale = useTransform(heroScroll, [0, 0.2], [1, 1.1]);

  const t2Opacity = useTransform(heroScroll, [0.25, 0.35, 0.45], [0, 1, 0]);
  const t2Y = useTransform(heroScroll, [0.25, 0.35, 0.45], [20, 0, -20]);

  const t3Opacity = useTransform(heroScroll, [0.5, 0.6, 0.7], [0, 1, 0]);
  const t3Y = useTransform(heroScroll, [0.5, 0.6, 0.7], [20, 0, -20]);

  const t4Opacity = useTransform(heroScroll, [0.8, 0.9, 1], [0, 1, 1]);
  const t4Scale = useTransform(heroScroll, [0.8, 1], [0.9, 1]);

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">TCRC</div>
        <nav className="nav-links">
          <a href="#features">The Build</a>
          <a href="#compatibility">Compatibility</a>
          <a href="#specs">Specs</a>
        </nav>
        <a href="#buy" className="cta-button">Buy Now</a>
      </header>

      <main>
        <section ref={heroRef} className="hero-sequence">
          <div className="canvas-wrapper">
            <canvas ref={canvasRef} className="hero-canvas" />
            {!imagesLoaded && <div className="loader">Loading Experience...</div>}
            
            <div className="scroll-content">
              <motion.div className="text-overlay" style={{ opacity: t1Opacity, scale: t1Scale }}>
                <h1>TC200 Bumper</h1>
                <p>The definitive TRX4M upgrade.</p>
              </motion.div>

              <motion.div className="text-overlay" style={{ opacity: t2Opacity, y: t2Y }}>
                <h2>Precision Machined</h2>
                <p>Aerospace-grade aluminum, ultra-lightweight.</p>
              </motion.div>

              <motion.div className="text-overlay" style={{ opacity: t3Opacity, y: t3Y }}>
                <h2>Dual Hitch Design</h2>
                <p>Unmatched scale realism for your rig.</p>
              </motion.div>

              <motion.div className="text-overlay" style={{ opacity: t4Opacity, scale: t4Scale }}>
                <h2>Built for Defender</h2>
                <p>Perfect fit, no modifications required.</p>
              </motion.div>
            </div>
            
            <div className="scroll-indicator">
              <span>Scroll to explore</span>
              <div className="mouse-wheel"></div>
            </div>
          </div>
        </section>

        {/* Feature Section */}
        <section id="features" className="section features-section">
          <motion.div
            className="feature-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div className="feature-card" variants={fadeUp}>
              <div className="feature-content">
                <h3>45 Grams of Perfection</h3>
                <p>Zero burden on your RC body, maximum protection for the front-end. Precision machined lightweight aluminum construction.</p>
              </div>
              <div className="feature-visual">45g</div>
            </motion.div>

            <motion.div className="feature-card reverse" variants={fadeUp}>
              <div className="feature-content">
                <h3>Corrosion-Proof Finish</h3>
                <p>Engineered to endure the elements, not just look the part. Specialized matte black powder coating protects against scratches and rust.</p>
              </div>
              <div className="feature-visual">🛡️</div>
            </motion.div>
          </motion.div>
        </section>

        {/* Compatibility Section */}
        <section id="compatibility" className="section compatibility-section">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeUp}>Tailored for the TRX4M Defender</motion.h2>
            <motion.p variants={fadeUp} style={{ maxWidth: '600px', margin: '0 auto 4rem auto' }}>
              No modifications. No friction. Just a perfect, vehicle-specific fit.
            </motion.p>
            
            <motion.div variants={fadeUp}>
              <img src="exploded.png" alt="Exploded view of TC200 bumper" className="exploded-view" />
            </motion.div>
          </motion.div>
        </section>

        {/* Specs Section */}
        <section id="specs" className="section specs-section">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            style={{ width: '100%' }}
          >
            <motion.h2 variants={fadeUp} style={{ textAlign: 'center' }}>Technical Specifications</motion.h2>
            
            <motion.div className="specs-table" variants={fadeUp}>
              <div className="spec-row">
                <span className="spec-label">Manufacturer</span>
                <span className="spec-value">TCRC (USA)</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Position</span>
                <span className="spec-value">Front-end specific</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Finish</span>
                <span className="spec-value">Matte Black Aluminum</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Weight</span>
                <span className="spec-value">45g</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Install Type</span>
                <span className="spec-value">Bolt-on / No modifications required</span>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Social Proof Section */}
        <section className="section social-proof">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeUp}>Rated 4.9 Stars by the Community</motion.h2>
            
            <motion.div className="testimonial-card" variants={fadeUp}>
              <span className="quote-mark">"</span>
              <h3>Sturdy, durable, and the finest workmanship I've seen for a 1/18 upgrade.</h3>
              <p style={{ marginTop: '2rem' }}>— Verified Buyer</p>
            </motion.div>
          </motion.div>
        </section>

        {/* Footer Section */}
        <footer id="buy" className="footer">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeUp}>Ready to upgrade?</motion.h2>
            <motion.p variants={fadeUp} style={{ marginBottom: '3rem' }}>Experience the definitive TRX4M Defender front bumper.</motion.p>
            
            <motion.div variants={fadeUp}>
              <a href="#" className="cta-button">Buy Now</a>
            </motion.div>
            
            <motion.div variants={fadeUp}>
              <div className="amazon-badge">#11,095 in Remote & App-Controlled Toys</div>
            </motion.div>
            
            <div className="footer-links">
              <a href="#">Support</a>
              <a href="#">Warranty</a>
              <a href="#">Made in USA 🇺🇸</a>
            </div>
          </motion.div>
        </footer>
      </main>
    </div>
  );
}

export default App;
