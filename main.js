const { app, BrowserWindow, ipcMain, session, BrowserView } = require('electron');
const path = require('path');
const { ElectronBlocker } = require('@ghostery/adblocker-electron');
const fetch = require('cross-fetch');

let mainWindow;
let blocker;

const tabs = new Map();
let activeTabId = null;
let tabCounter = 0;

function parseUrl(input) {
  if (input.startsWith('http://') || input.startsWith('https://')) return input;
  if (input.includes('.') && !input.includes(' ')) return 'https://' + input;
  return 'https://www.google.com/search?q=' + encodeURIComponent(input);
}

async function initializeAdBlocker() {
  try {
    blocker = await ElectronBlocker.fromLists(fetch, [
      'https://easylist.to/easylist/easylist.txt',
      'https://easylist.to/easylist/easyprivacy.txt',
      'https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/filters.txt',
      'https://raw.githubusercontent.com/uBlockOrigin/uAssets/master/filters/annoyances.txt'
    ]);
    blocker.enableBlockingInSession(session.defaultSession);
  } catch (error) {
    console.error('Failed to initialize ad-blocker:', error);
  }
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    titleBarStyle: 'hidden', // Hides the ugly default title bar
    titleBarOverlay: {
      color: '#000000', // Matches your hacker theme header
      symbolColor: '#ffffff', // White icons for minimize/maximize/close
      height: 40 // Matches your tab bar height
    },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // THIS KILLS THE "FILE, EDIT, VIEW" MENU
  mainWindow.setMenu(null);

  mainWindow.loadFile('index.html');
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  mainWindow.webContents.on('did-finish-load', () => {
    if (tabs.size === 0) createTab('home');
  });
}

function attachView(view) {
  if (mainWindow.getBrowserView() !== view) {
    mainWindow.setBrowserView(view);
  }
  const bounds = mainWindow.getContentBounds();
  view.setBounds({ x: 0, y: 90, width: bounds.width, height: bounds.height - 90 });
  view.setAutoResize({ width: true, height: true });
}

function createTab(url) {
  tabCounter++;
  const tabId = `tab-${tabCounter}`;

  const view = new BrowserView({
    webPreferences: { 
      nodeIntegration: false, 
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js') 
    }
  });

  view.setBackgroundColor('#111111'); 
  tabs.set(tabId, view);
  view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  view.webContents.on('did-navigate', (e, currentUrl) => { 
    if (activeTabId === tabId) {
      if (currentUrl === 'about:blank') {
        try { mainWindow.removeBrowserView(view); } catch(e){}
        mainWindow.webContents.send('update-url', '');
        mainWindow.webContents.send('update-tab-title', { tabId, title: 'New Tab' });
      } else {
        attachView(view);
        mainWindow.webContents.send('update-url', currentUrl);
      }
    }
  });
  
  view.webContents.on('did-navigate-in-page', (e, currentUrl) => { 
    if (activeTabId === tabId && currentUrl !== 'about:blank') {
      mainWindow.webContents.send('update-url', currentUrl); 
    }
  });

  view.webContents.on('did-start-loading', () => { 
    if (activeTabId === tabId && view.webContents.getURL() !== 'about:blank') mainWindow.webContents.send('load-start'); 
  });

  view.webContents.on('did-stop-loading', () => { 
    if (activeTabId === tabId) mainWindow.webContents.send('load-stop'); 
  });
  
  view.webContents.on('page-title-updated', (e, title) => {
    if (view.webContents.getURL() !== 'about:blank') {
      mainWindow.webContents.send('update-tab-title', { tabId, title });
    }
  });

  if (url === 'home' || !url) {
    view.webContents.loadURL('about:blank');
    mainWindow.webContents.send('tab-created', { tabId, title: 'New Tab' });
  } else {
    view.webContents.loadURL(url);
    mainWindow.webContents.send('tab-created', { tabId, title: 'Loading...' });
  }
  
  switchTab(tabId);
}

function switchTab(tabId) {
  if (activeTabId && tabs.has(activeTabId)) {
    try { mainWindow.removeBrowserView(tabs.get(activeTabId)); } catch(e) {}
  }
  
  activeTabId = tabId;
  const view = tabs.get(tabId);
  const currentUrl = view.webContents.getURL();

  if (!currentUrl || currentUrl === 'about:blank') {
    mainWindow.webContents.send('update-url', '');
    mainWindow.webContents.send('update-tab-title', { tabId, title: 'New Tab' });
  } else {
    attachView(view);
    mainWindow.webContents.send('update-url', currentUrl);
  }
}

function closeTab(tabId) {
  if (!tabs.has(tabId)) return;
  
  const view = tabs.get(tabId);
  try { mainWindow.removeBrowserView(view); } catch(e) {}
  
  if (view.webContents && !view.webContents.isDestroyed()) {
    view.webContents.removeAllListeners(); 
    view.webContents.close();
  }
  tabs.delete(tabId);

  if (activeTabId === tabId) {
    const remainingTabs = Array.from(tabs.keys());
    if (remainingTabs.length > 0) {
      switchTab(remainingTabs[remainingTabs.length - 1]);
      mainWindow.webContents.send('active-tab-changed', remainingTabs[remainingTabs.length - 1]);
    } else {
      activeTabId = null;
      mainWindow.webContents.send('all-tabs-closed');
    }
  }
}

ipcMain.handle('new-tab', (event, url) => {
  if (url === 'home') createTab('home');
  else createTab(parseUrl(url));
});
ipcMain.handle('switch-tab', (event, tabId) => switchTab(tabId));
ipcMain.handle('close-tab', (event, tabId) => closeTab(tabId));

ipcMain.handle('navigate', (event, url) => {
  if (!activeTabId) return createTab(parseUrl(url));
  const parsedUrl = parseUrl(url);
  const view = tabs.get(activeTabId);
  view.webContents.loadURL(parsedUrl);
  attachView(view);
});

ipcMain.handle('go-back', () => { if (activeTabId && tabs.get(activeTabId).webContents.navigationHistory.canGoBack()) tabs.get(activeTabId).webContents.navigationHistory.goBack(); });
ipcMain.handle('go-forward', () => { if (activeTabId && tabs.get(activeTabId).webContents.navigationHistory.canGoForward()) tabs.get(activeTabId).webContents.navigationHistory.goForward(); });
ipcMain.handle('reload', () => { if (activeTabId) tabs.get(activeTabId).webContents.reload(); });
ipcMain.handle('go-home', () => { if (activeTabId) tabs.get(activeTabId).webContents.loadURL('about:blank'); });

app.whenReady().then(async () => {
  await initializeAdBlocker();
  createWindow();
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });