// The official player keeps its video, controls, and attribution visible during playback.
let apiPromise;
function playerAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
      tag.remove();
      apiPromise = undefined;
      reject(Error('YouTube に接続できません。通信環境を確認してください。'));
    };
    const timer = setTimeout(fail, 15000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); resolve(window.YT); };
    tag.onerror = fail;
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.append(tag);
  });
  return apiPromise;
}

export class VideoClue {
  constructor(container, videoId, status) {
    this.container = container;
    this.id = videoId;
    this.status = status;
    this.offset = null;
    this.disposed = false;
    this.requested = false;
  }

  async play(seconds) {
    this.seconds = seconds;
    this.requested = true;
    this.startWatchdog();
    if (this.player && this.offset !== null) { this.startClip(); return; }
    if (this.player) { if (this.ready) this.prepare(); return; }
    const YT = await playerAPI();
    if (this.disposed || this.player) return;
    const node = document.createElement('div');
    this.container.replaceChildren(node);
    this.player = new YT.Player(node, {
      width:'100%', height:'100%', host:'https://www.youtube-nocookie.com',
      playerVars:{playsinline:1, origin:location.origin},
      events:{
        onReady:() => {
          if (this.disposed) return;
          this.ready = true;
          this.player.cueVideoById(this.id);
          this.status('loading');
        },
        onStateChange:({data}) => {
          if (this.disposed) return;
          if (data === YT.PlayerState.CUED && this.offset === null) this.prepare();
          if (data === YT.PlayerState.PLAYING) {
            if (!this.requested) { this.stop(); return; }
            if (this.offset === null) { this.prepare(); return; }
            clearTimeout(this.watchdog);
            this.status('playing');
            clearTimeout(this.stopTimer);
            this.stopTimer = setTimeout(() => this.stop(), this.seconds * 1000);
          }
          if (data === YT.PlayerState.ENDED || data === YT.PlayerState.PAUSED) {
            clearTimeout(this.stopTimer);
            this.status('idle');
          }
        },
        onAutoplayBlocked:() => {
          if (this.disposed || !this.requested) return;
          clearTimeout(this.watchdog);
          clearTimeout(this.metadataTimer);
          this.status('tap');
        },
        onError:event => { if (!this.disposed) return this.status('error',event?.data); }
      }
    });
  }

  prepare() {
    if (this.disposed || this.offset !== null) return;
    clearTimeout(this.metadataTimer);
    if (!this.requested) return;
    const duration = this.player.getDuration();
    if (duration >= 5) {
      const margin = Math.min(12, (duration - 5) * 0.08);
      this.offset = margin + Math.random() * (duration - 5 - 2 * margin);
      this.startClip();
      return;
    }
    // A cued video may report duration 0 until playback loads its metadata.
    if (!this.loadingMetadata) {
      this.loadingMetadata = true;
      this.player.mute();
      this.player.playVideo();
    }
    this.metadataTimer = setTimeout(() => this.prepare(), 180);
  }

  startWatchdog() {
    clearTimeout(this.watchdog);
    this.watchdog = setTimeout(() => {
      if (!this.disposed && this.requested) this.status('error', 'timeout');
    }, 30000);
  }

  startClip() {
    clearTimeout(this.stopTimer);
    this.loadingMetadata = false;
    this.player.unMute();
    this.player.loadVideoById({videoId:this.id,startSeconds:this.offset,endSeconds:this.offset+this.seconds});
  }

  stop() {
    this.requested = false;
    this.loadingMetadata = false;
    clearTimeout(this.watchdog);
    clearTimeout(this.metadataTimer);
    clearTimeout(this.stopTimer);
    this.player?.pauseVideo?.();
  }

  destroy() {
    this.disposed = true;
    clearTimeout(this.watchdog);
    clearTimeout(this.metadataTimer);
    clearTimeout(this.stopTimer);
    this.player?.destroy?.();
    this.container.replaceChildren();
  }
}
