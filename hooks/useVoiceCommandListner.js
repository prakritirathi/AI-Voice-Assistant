// src/hooks/useVoiceCommandListener.ts
import { useEffect } from "react";

export function useVoiceCommandListener(trigger, callback) {
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      if (transcript.includes(trigger.toLowerCase())) {
        callback();
      }
    };

    recognition.onerror = (err) => {
      console.warn("Speech recognition error:", err);
    };

    return () => {
      recognition.stop();
    };
  }, [trigger, callback]);
}
