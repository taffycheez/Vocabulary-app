'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';

interface AudioButtonProps {
  word: string;
  className?: string;
}

export function AudioButton({ word, className = '' }: AudioButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  useEffect(() => {
    // Load voices when component mounts
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setVoicesLoaded(true);
        }
      };

      loadVoices();
      
      // Chrome loads voices asynchronously
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const playPronunciation = () => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      utterance.rate = 0.8; // Slightly slower for clarity
      utterance.pitch = 1.1; // Slightly higher pitch for more feminine sound
      
      // Wait a moment for voices to load if needed
      setTimeout(() => {
        const voices = window.speechSynthesis.getVoices();
        console.log('Available voices:', voices.map(v => v.name));
        
        // Try to find a female voice (prioritize Microsoft voices on Windows)
        const femaleVoice =
          voices.find(v => v.name.includes('Zira')) || // Windows female voice
          voices.find(v => v.name.includes('Microsoft Zira')) ||
          voices.find(v => v.name.includes('Google US English Female')) ||
          voices.find(v => v.name.includes('female') && v.lang.startsWith('en')) ||
          voices.find(v => v.name.includes('Samantha')) || // Mac female voice
          voices.find(v => v.name.includes('Karen')) ||
          voices.find(v => v.lang.startsWith('en') && !v.name.includes('Male'));
        
        if (femaleVoice) {
          utterance.voice = femaleVoice;
          console.log('Selected voice:', femaleVoice.name);
        }
        
        utterance.onstart = () => setIsPlaying(true);
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        
        window.speechSynthesis.speak(utterance);
      }, 100);
    } else {
      alert('Sorry, your browser doesn\'t support text-to-speech.');
    }
  };

  return (
    <Button
      onClick={playPronunciation}
      variant="outline"
      size="sm"
      disabled={isPlaying}
      className={className}
    >
      {isPlaying ? (
        <>
          <span className="animate-pulse">🔊</span>
          <span className="ml-2">Playing...</span>
        </>
      ) : (
        <>
          <span>🔊</span>
          <span className="ml-2">Pronounce</span>
        </>
      )}
    </Button>
  );
}
