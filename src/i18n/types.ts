export interface TranslationKeys {
  home: {
    title: string;
    summary: string;
    scanning: string;
  };
  folder: {
    videoCount_one?: string;
    videoCount_other: string;
  };
  settings: {
    title: string;
    language: string;
  };
  player: {
    playbackError: string;
    errorMessage: string;
    retry: string;
    goBack: string;
    skipBack: string;
    skipForward: string;
    speed: string;
    speedTitle: string;
    speedNormal: string;
    volume: string;
    aspectFill: string;
    aspectFit: string;
    replay: string;
    previous: string;
    next: string;
    play: string;
    pause: string;
    back: string;
    seek: string;
  };
  empty: {
    permissionTitle: string;
    permissionSubtitle: string;
    openSettings: string;
    noVideosTitle: string;
    noVideosSubtitle: string;
    scanAgain: string;
    settingsAlertTitle: string;
    settingsAlertMessage: string;
  };
  errorBoundary: {
    title: string;
    fallbackMessage: string;
    tryAgain: string;
  };
  format: {
    durationFallback: string;
    sizeFallback: string;
    sizeUnits: string[];
    justNow: string;
    minAgo_one?: string;
    minAgo_other?: string;
    hourAgo_one?: string;
    hourAgo_other?: string;
    dayAgo_one?: string;
    dayAgo_other?: string;
  };
  permissions: {
    videoTitle: string;
    videoMessage: string;
    storageTitle: string;
    storageMessage: string;
    allow: string;
    deny: string;
  };
}
