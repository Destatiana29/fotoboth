import React from 'react';
import { motion } from 'motion/react';
import { assetUrl } from '../utils/assetUrl';

export function CuteCameraIllustration({ className = 'w-28 h-28' }) {
  return (
    <svg viewBox="0 0 180 150" fill="none" className={className} aria-hidden="true">
      {/* Top flash / viewfinder bump */}
      <path
        d="M58 34L68 18H112L122 34H58Z"
        fill="#EEA6BA"
        stroke="#493D48"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <rect
        x="26"
        y="34"
        width="128"
        height="92"
        rx="24"
        fill="#FFD9E3"
        stroke="#493D48"
        strokeWidth="4.5"
      />
      {/* Cream stripe */}
      <rect x="30" y="54" width="120" height="52" fill="#FFF8F3" />
      <line x1="26" y1="54" x2="154" y2="54" stroke="#493D48" strokeWidth="3.5" />
      <line x1="26" y1="106" x2="154" y2="106" stroke="#493D48" strokeWidth="3.5" />
      {/* Shutter button */}
      <rect
        x="124"
        y="22"
        width="18"
        height="12"
        rx="5"
        fill="#B9D9C2"
        stroke="#493D48"
        strokeWidth="3.5"
      />
      {/* Lens outer */}
      <circle cx="90" cy="80" r="32" fill="#C5D6F5" stroke="#493D48" strokeWidth="4.5" />
      <circle cx="90" cy="80" r="22" fill="#FFF8F3" stroke="#493D48" strokeWidth="4" />
      <circle cx="90" cy="80" r="13" fill="#493D48" />
      <circle cx="96" cy="73" r="4.5" fill="#FFF8F3" />
      <circle cx="83" cy="87" r="2" fill="#FFD9E3" />
      {/* Viewfinder + cute blush */}
      <circle cx="46" cy="44" r="5" fill="#FFF0B8" stroke="#493D48" strokeWidth="2.5" />
      <rect x="122" y="40" width="18" height="9" rx="4.5" fill="#493D48" />
      {/* Sparkle accents */}
      <path
        d="M18 28L21 20L24 28L32 31L24 34L21 42L18 34L10 31L18 28Z"
        fill="#FFF0B8"
        stroke="#493D48"
        strokeWidth="2"
      />
      <path
        d="M158 108L161 101L164 108L171 111L164 114L161 121L158 114L151 111L158 108Z"
        fill="#B9D9C2"
        stroke="#493D48"
        strokeWidth="2"
      />
    </svg>
  );
}

export function FloatingDoodles() {
  return (
    <div className="no-print pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-24 left-[5%] opacity-55 dark:opacity-30"
      >
        <img src={assetUrl('/stickers/sparkle-trio.svg')} alt="" className="w-12 h-12" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute top-36 right-[6%] opacity-55 dark:opacity-30"
      >
        <img src={assetUrl('/stickers/ribbon-pink.svg')} alt="" className="w-14 h-14" />
      </motion.div>

      <motion.div
        animate={{ y: [0, -10, 0], rotate: [-4, 6, -4] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        className="hidden md:block absolute bottom-28 left-[4%] opacity-50 dark:opacity-25"
      >
        <img src={assetUrl('/stickers/flower-daisy.svg')} alt="" className="w-12 h-12" />
      </motion.div>

      <motion.div
        animate={{ y: [0, 14, 0], rotate: [4, -6, 4] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="hidden md:block absolute bottom-24 right-[5%] opacity-50 dark:opacity-25"
      >
        <img src={assetUrl('/stickers/heart-pink.svg')} alt="" className="w-12 h-12" />
      </motion.div>
    </div>
  );
}
