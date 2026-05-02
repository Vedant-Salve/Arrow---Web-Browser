const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('browserAPI', {
  // Navigation
  navigate: (url) => ipcRenderer.invoke('navigate', url),
  goBack: () => ipcRenderer.invoke('go-back'),
  goForward: () => ipcRenderer.invoke('go-forward'),
  reload: () => ipcRenderer.invoke('reload'),
  goHome: () => ipcRenderer.invoke('go-home'),
  
  // Tab Management
  newTab: (url) => ipcRenderer.invoke('new-tab', url),
  switchTab: (tabId) => ipcRenderer.invoke('switch-tab', tabId),
  closeTab: (tabId) => ipcRenderer.invoke('close-tab', tabId),

  // Listeners from Main
  onUrlUpdate: (callback) => ipcRenderer.on('update-url', (event, url) => callback(url)),
  onLoadStart: (callback) => ipcRenderer.on('load-start', () => callback()),
  onLoadStop: (callback) => ipcRenderer.on('load-stop', () => callback()),
  
  // New Tab Listeners
  onTabCreated: (callback) => ipcRenderer.on('tab-created', (event, data) => callback(data)),
  onUpdateTabTitle: (callback) => ipcRenderer.on('update-tab-title', (event, data) => callback(data)),
  onActiveTabChanged: (callback) => ipcRenderer.on('active-tab-changed', (event, tabId) => callback(tabId)),
  onAllTabsClosed: (callback) => ipcRenderer.on('all-tabs-closed', () => callback())
});

// THE AD ASSASSIN SCRIPT (Unchanged)
window.addEventListener('DOMContentLoaded', () => {
  if (window.location.hostname.includes('youtube.com')) {
    console.log('🛡️ YouTube Ad Assassin Activated');
    setInterval(() => {
      const skipBtn = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern');
      if (skipBtn) skipBtn.click();

      const adShowing = document.querySelector('.ad-showing');
      if (adShowing) {
        const videoPlayer = document.querySelector('video');
        if (videoPlayer && videoPlayer.duration) {
          videoPlayer.muted = true; 
          videoPlayer.currentTime = videoPlayer.duration; 
        }
      }
      const adBanners = document.querySelectorAll('.ytp-ad-overlay-container, ytd-ad-slot-renderer');
      adBanners.forEach(banner => banner.style.display = 'none');
    }, 500);
  }
});