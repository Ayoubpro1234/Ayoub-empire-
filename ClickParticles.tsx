
import React, { useEffect } from 'react';

const ClickParticles: React.FC = () => {
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      createParticles(e.clientX, e.clientY);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  const createParticles = (x: number, y: number) => {
    const particleCount = 8;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.classList.add('click-particle');
      document.body.appendChild(particle);

      // Random direction
      const angle = Math.random() * Math.PI * 2;
      const velocity = 20 + Math.random() * 40; // Distance to travel
      const tx = Math.cos(angle) * velocity;
      const ty = Math.sin(angle) * velocity;

      // Set initial position
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      
      // Pass custom properties to CSS
      particle.style.setProperty('--tx', `${tx}px`);
      particle.style.setProperty('--ty', `${ty}px`);
      
      // Random gold colors
      const colors = ['#FFD700', '#FDB931', '#FFFFFF', '#FFA500'];
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

      // Cleanup
      particle.addEventListener('animationend', () => {
        particle.remove();
      });
    }
  };

  return (
    <style>{`
      .click-particle {
        position: fixed;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        box-shadow: 0 0 6px rgba(255, 215, 0, 0.8);
        animation: particle-explode 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards;
      }

      @keyframes particle-explode {
        0% {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
        }
        100% {
          transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0);
          opacity: 0;
        }
      }
    `}</style>
  );
};

export default ClickParticles;
