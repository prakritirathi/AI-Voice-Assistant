export const useVoiceFeedback = () => {
  const speak = (text) => {
    const synth = window.speechSynthesis;

    // Stop any current speech
    if (synth.speaking) {
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    synth.speak(utterance);
  };

  return { speak };
};
