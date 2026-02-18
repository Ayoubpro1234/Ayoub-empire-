
class SoundManager {
  private sounds: Record<string, HTMLAudioElement> = {};
  private muted: boolean = false;

  constructor() {
    // Load mute state from local storage
    const savedMute = localStorage.getItem('ayoub_sound_muted');
    this.muted = savedMute === 'true';

    // Initialize sounds
    // Note: If local files don't exist, these might fail silently in the browser console.
    // Ensure you place these files in your /public/sounds/ folder or use the fallback logic below.
    this.sounds = {
      reward: new Audio('/sounds/reward.mp3'),
      alert: new Audio('/sounds/alert.mp3'),
      emperor: new Audio('/sounds/emperor.mp3'),
      // Fallback/Default UI sounds (optional usage)
      click: new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.m4a'),
      success: new Audio('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.m4a'), // Backup reward
      alarm: new Audio('https://assets.mixkit.co/active_storage/sfx/995/995-preview.m4a'),   // Backup alert
      fanfare: new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.m4a') // Backup emperor
    };

    // Preload
    Object.values(this.sounds).forEach(s => s.load());
  }

  play(name: string) {
    if (this.muted) return;

    const audio = this.sounds[name];
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => {
          // Fallback if local file fails, try backup online URL
          if (name === 'reward') this.sounds.success.play().catch(() => {});
          if (name === 'alert') this.sounds.alarm.play().catch(() => {});
          if (name === 'emperor') this.sounds.fanfare.play().catch(() => {});
          console.warn(`Sound '${name}' failed to play (might be missing file). Trying fallback.`);
      });
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('ayoub_sound_muted', String(this.muted));
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}

export const soundManager = new SoundManager();
