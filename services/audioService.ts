/**
 * Audio Service for Adhan Playback
 * Uses expo-audio for playback with real adhan sound files
 */

/**
 * Adhan sound catalog — each entry maps to a bundled MP3 file
 */
export const ADHAN_CATALOG = [
  {
    id: "makkah_haram",
    name: "Makkah Al-Haram",
    muezzin: "Muhammad Ramadan Saad",
    origin: "Makkah, Saudi Arabia",
    asset: require("@/assets/audio/makkah_haram.mp3"),
  },
  {
    id: "ahmed_el_kourdi",
    name: "Ahmed El Kourdi",
    muezzin: "Ahmed El Kourdi",
    origin: "Egypt",
    asset: require("@/assets/audio/ahmed_el_kourdi.mp3"),
  },
  {
    id: "hamza_al_majale",
    name: "Hamza Al Majale",
    muezzin: "Hamza Al Majale",
    origin: "Jordan",
    asset: require("@/assets/audio/hamza_al_majale.mp3"),
  },
  {
    id: "ismail_al_sheikh",
    name: "Ismail Al Sheikh",
    muezzin: "Ismail Al Sheikh",
    origin: "Saudi Arabia",
    asset: require("@/assets/audio/ismail_al_sheikh.mp3"),
  },
  {
    id: "mohammed_kabbara",
    name: "Mohammed Kabbara",
    muezzin: "Mohammed Salahuddin Kabbara",
    origin: "Lebanon",
    asset: require("@/assets/audio/mohammed_kabbara.mp3"),
  },
  {
    id: "nasser_al_obaid",
    name: "Nasser Al Obaid",
    muezzin: "Nasser Al Obaid",
    origin: "Saudi Arabia",
    asset: require("@/assets/audio/nasser_al_obaid.mp3"),
  },
  {
    id: "hassan_baalul",
    name: "Hassan Baalul",
    muezzin: "Hassan Salah Baalul",
    origin: "Egypt",
    asset: require("@/assets/audio/hassan_baalul.mp3"),
  },
  {
    id: "mansur_al_zahrane",
    name: "Mansur Al Zahrane",
    muezzin: "Mansur Al Zahrane",
    origin: "Saudi Arabia",
    asset: require("@/assets/audio/mansur_al_zahrane.mp3"),
  },
  {
    id: "fajr_ibraheem",
    name: "Fajr Adhan",
    muezzin: "Ibraheem Jabr Abu Raheq",
    origin: "Palestine",
    asset: require("@/assets/audio/fajr_ibraheem.mp3"),
  },
  {
    id: "qatar_yasser",
    name: "Qatar Adhan",
    muezzin: "Yasser Abdu Allah Al Hawre",
    origin: "Qatar",
    asset: require("@/assets/audio/qatar_yasser.mp3"),
  },
] as const;

export type AdhanSoundId = (typeof ADHAN_CATALOG)[number]["id"];

let currentSound: any = null;

/**
 * Configure audio session to play in silent mode
 */
export async function configureAudioSession() {
  try {
    const { setAudioModeAsync } = require("expo-audio");
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'mixWithOthers'
    });
    console.log("[Zenith] Audio session configured for expo-audio");
  } catch (error) {
    console.warn("[Zenith] Could not configure audio session:", error);
  }
}

/**
 * Play adhan sound by ID
 */
export async function playAdhan(soundId: string = "makkah_haram") {
  try {
    await stopAdhan();

    const entry = ADHAN_CATALOG.find((a) => a.id === soundId);
    if (!entry) {
      console.warn(`[Zenith] Unknown adhan sound: ${soundId}`);
      return;
    }

    const { createAudioPlayer } = require("expo-audio");
    const player = createAudioPlayer(entry.asset, {
      muted: false,
      loop: false,
    });

    currentSound = player;
    player.play();

    // Since createAudioPlayer is imperative, we could listen for finish,
    // but the player will naturally stop when done.
  } catch (error) {
    console.error("[Zenith] Error playing adhan:", error);
  }
}

/**
 * Stop the currently playing adhan
 */
export async function stopAdhan() {
  if (currentSound) {
    try {
      currentSound.pause();
      currentSound.release();
    } catch (error) {
      // Sound may already be unloaded
    }
    currentSound = null;
  }
}

/**
 * Set adhan volume (0-100)
 */
export async function setAdhanVolume(volume: number) {
  if (currentSound) {
    currentSound.volume = volume / 100;
  }
}
