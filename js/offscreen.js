/**
 * Athar TAB - Offscreen Audio Helper (Manifest V3)
 * Plays Azan audio in the background even when Athar Tab / New Tab is not open.
 */

let audioEl = document.getElementById('offscreen-audio');

function getAudio() {
  if (!audioEl) {
    audioEl = document.getElementById('offscreen-audio') || new Audio();
  }
  return audioEl;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'playAzanAudio') {
    const audio = getAudio();
    const url = message.url;
    if (!url) {
      sendResponse({ success: false, error: 'No audio URL' });
      return;
    }

    try {
      audio.pause();
      audio.currentTime = 0;
      audio.src = url;
      audio.volume = message.volume !== undefined ? message.volume : 1.0;
      audio.load();

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            sendResponse({ success: true, playing: true });
          })
          .catch((err) => {
            console.warn('Athar TAB: Offscreen Azan playback rejected:', err);
            sendResponse({ success: false, error: err.message });
          });
      } else {
        sendResponse({ success: true, playing: true });
      }

      audio.onended = () => {
        chrome.runtime.sendMessage({ action: 'azanAudioEnded' }).catch(() => {});
      };

      return true; // async
    } catch (err) {
      console.error('Athar TAB: Offscreen play error:', err);
      sendResponse({ success: false, error: err.message });
      return;
    }
  }

  if (message.action === 'stopAzanAudio') {
    const audio = getAudio();
    if (audio) {
      audio.onended = null;
      audio.pause();
      // Drop the source so a play() still loading cannot resume after the stop.
      audio.removeAttribute('src');
      audio.load();
    }
    sendResponse({ success: true, stopped: true });
  }
});
