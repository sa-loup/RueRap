// wow-effects.js - Ultimate Visual Effects Engine
export class WowEffects {
  constructor() {
    this.particlesContainer = document.getElementById('particles-container');
    this.mouseGlow = document.getElementById('mouse-glow');
    this.morphOverlay = document.getElementById('morph-overlay');
    this.progressCircle = document.getElementById('progress-circle');
    this.waveformContainer = document.getElementById('waveform-container');
    this.coverContainer = document.querySelector('.cover-container');
    this.nowPlaying = document.querySelector('.now-playing');
    
    this.particleCount = 30;
    this.waveformBarCount = 44;
    this.isMouseGlowActive = false;
    
    this.init();
  }

  init() {
    this.createParticles();
    this.initMouseGlow();
    this.initWaveform();
    this.initTiltEffect();
    this.initMagneticButtons();
    this.initRippleEffect();
    this.initProgressRing();
    this.initEnergyLines();
    this.createSparkles(this.nowPlaying, 18);
    this.initButtonFollow();
  }

  // 1. Floating Particles
  createParticles() {
    if (!this.particlesContainer) return;

    for (let i = 0; i < this.particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      const x = Math.random() * 100;
      const size = Math.random() * 3 + 1.5;
      const duration = Math.random() * 18 + 12;
      const drift = (Math.random() - 0.5) * 120;
      const delay = Math.random() * 18;
      
      particle.style.left = `${x}%`;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.setProperty('--drift', `${drift}px`);
      particle.style.animationDuration = `${duration}s`;
      particle.style.animationDelay = `-${delay}s`;
      
      this.particlesContainer.appendChild(particle);
    }
  }

  // 2. Mouse Glow
  initMouseGlow() {
    if (!this.mouseGlow) return;

    let rafId = null;
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      
      if (!this.isMouseGlowActive) {
        this.isMouseGlowActive = true;
        this.mouseGlow.classList.add('active');
      }
      
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          currentX += (targetX - currentX) * 0.15;
          currentY += (targetY - currentY) * 0.15;
          
          this.mouseGlow.style.left = `${currentX}px`;
          this.mouseGlow.style.top = `${currentY}px`;
          
          rafId = null;
        });
      }
    });

    document.addEventListener('mouseleave', () => {
      this.isMouseGlowActive = false;
      this.mouseGlow.classList.remove('active');
    });
  }

  // 3. Waveform Bars
  initWaveform() {
    if (!this.waveformContainer) return;

    for (let i = 0; i < this.waveformBarCount; i++) {
      const bar = document.createElement('div');
      bar.className = 'waveform-bar';
      
      const speed = Math.random() * 0.6 + 0.35;
      const height = Math.random() * 0.65 + 0.35;
      const delay = (i / this.waveformBarCount) * 1.2 + Math.random() * 0.3;
      
      bar.style.setProperty('--speed', `${speed}s`);
      bar.style.setProperty('--height', height);
      bar.style.setProperty('--delay', `${delay}s`);
      
      this.waveformContainer.appendChild(bar);
    }
  }

  // 4. 3D Tilt
  initTiltEffect() {
    const tiltContainer = document.querySelector('.tilt-container');
    const tiltElement = document.querySelector('.tilt-element');
    
    if (!tiltContainer || !tiltElement) return;

    let rafId = null;
    let targetRotateX = 0, targetRotateY = 0;
    let currentRotateX = 0, currentRotateY = 0;

    tiltContainer.addEventListener('mousemove', (e) => {
      const rect = tiltContainer.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      
      targetRotateX = -y * 12;
      targetRotateY = x * 12;
      
      const shine = tiltElement.querySelector('.tilt-shine');
      if (shine) {
        const shineX = (e.clientX - rect.left) / rect.width * 100;
        const shineY = (e.clientY - rect.top) / rect.height * 100;
        shine.style.background = `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255,255,255,0.18) 0%, transparent 55%)`;
      }
      
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          currentRotateX += (targetRotateX - currentRotateX) * 0.12;
          currentRotateY += (targetRotateY - currentRotateY) * 0.12;
          
          tiltElement.style.transform = `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg) scale(1.02)`;
          
          rafId = null;
        });
      }
    });

    tiltContainer.addEventListener('mouseleave', () => {
      targetRotateX = 0;
      targetRotateY = 0;
      
      const animate = () => {
        currentRotateX *= 0.9;
        currentRotateY *= 0.9;
        
        tiltElement.style.transform = `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg) scale(1)`;
        
        if (Math.abs(currentRotateX) > 0.1 || Math.abs(currentRotateY) > 0.1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    });
  }

  // 5. Magnetic Buttons
  initMagneticButtons() {
    const buttons = document.querySelectorAll('.btn--magnetic');
    
    buttons.forEach(btn => {
      let rafId = null;
      let targetX = 0, targetY = 0;
      let currentX = 0, currentY = 0;
      
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        targetX = (e.clientX - rect.left - rect.width / 2) * 0.25;
        targetY = (e.clientY - rect.top - rect.height / 2) * 0.25;
        
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            currentX += (targetX - currentX) * 0.2;
            currentY += (targetY - currentY) * 0.2;
            
            btn.style.transform = `translate(${currentX}px, ${currentY}px)`;
            
            rafId = null;
          });
        }
      });

      btn.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
        
        const animate = () => {
          currentX *= 0.85;
          currentY *= 0.85;
          
          btn.style.transform = `translate(${currentX}px, ${currentY}px)`;
          
          if (Math.abs(currentX) > 0.1 || Math.abs(currentY) > 0.1) {
            requestAnimationFrame(animate);
          }
        };
        requestAnimationFrame(animate);
      });
    });
  }

  // 6. Ripple Effect
  initRippleEffect() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn, .playlist-item');
      if (!btn) return;
      
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.left = `${x - 25}px`;
      ripple.style.top = `${y - 25}px`;
      ripple.style.width = '50px';
      ripple.style.height = '50px';
      
      btn.style.position = btn.style.position || 'relative';
      btn.appendChild(ripple);
      
      setTimeout(() => ripple.remove(), 700);
    });
  }

  // 7. Progress Ring
  initProgressRing() {
    if (!this.progressCircle) return;
    
    const radius = 152;
    const circumference = 2 * Math.PI * radius;
    
    this.progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    this.progressCircle.style.strokeDashoffset = circumference;
  }

  updateProgressRing(progress) {
    if (!this.progressCircle) return;
    
    const radius = 152;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - Math.max(0, Math.min(1, progress)));
    
    this.progressCircle.style.strokeDashoffset = offset;
  }

  // 8. Morph Transition
  triggerMorphTransition(callback) {
    if (!this.morphOverlay) {
      callback?.();
      return;
    }

    this.morphOverlay.classList.add('active');
    this.morphOverlay.classList.remove('exit');

    setTimeout(() => {
      callback?.();
      
      setTimeout(() => {
        this.morphOverlay.classList.remove('active');
        this.morphOverlay.classList.add('exit');
        
        setTimeout(() => {
          this.morphOverlay.classList.remove('exit');
        }, 1000);
      }, 200);
    }, 600);
  }

  // 9. Bass Drop
  triggerBassDrop() {
    if (!this.coverContainer) return;
    
    this.coverContainer.classList.remove('bass-drop');
    void this.coverContainer.offsetWidth;
    this.coverContainer.classList.add('bass-drop');
    
    setTimeout(() => {
      this.coverContainer.classList.remove('bass-drop');
    }, 400);
  }

  // 10. Track Change
  onTrackChange(callback) {
    this.nowPlaying?.classList.add('track-changing');
    
    this.triggerMorphTransition(() => {
      callback?.();
      
      setTimeout(() => {
        this.nowPlaying?.classList.remove('track-changing');
      }, 300);
    });
  }

  // 11. Loading State
  setLoading(isLoading) {
    const spinner = document.getElementById('loading-spinner');
    if (!spinner) return;
    
    spinner.classList.toggle('active', isLoading);
  }

  // 12. Sparkles
  createSparkles(container, count = 10) {
    if (!container) return;
    
    for (let i = 0; i < count; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'sparkle';
      
      sparkle.style.left = `${Math.random() * 100}%`;
      sparkle.style.top = `${Math.random() * 100}%`;
      sparkle.style.setProperty('--duration', `${Math.random() * 3 + 2}s`);
      sparkle.style.setProperty('--delay', `${Math.random() * 4}s`);
      
      container.appendChild(sparkle);
    }
  }

  // 13. Energy Lines
  initEnergyLines() {
    if (!this.nowPlaying) return;
    
    const container = document.createElement('div');
    container.className = 'energy-lines';
    
    for (let i = 0; i < 6; i++) {
      const line = document.createElement('div');
      line.className = 'energy-line';
      
      line.style.setProperty('--speed', `${Math.random() * 3 + 2}s`);
      line.style.setProperty('--delay', `${Math.random() * 4}s`);
      line.style.top = `${Math.random() * 100}%`;
      line.style.height = '1px';
      
      container.appendChild(line);
    }
    
    this.nowPlaying.appendChild(container);
  }

  // 14. Button follow cursor (liquid effect)
  initButtonFollow() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        
        btn.style.setProperty('--x', `${x}%`);
        btn.style.setProperty('--y', `${y}%`);
      });
    });
  }
}

export const wowEffects = new WowEffects();
export default wowEffects;
