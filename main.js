const { app, BrowserWindow, screen, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
	const size = Math.round(260 * 0.6); // 60% of original (156)
	const margin = 20;

	const primary = screen.getPrimaryDisplay();
	const workArea = primary.workArea; // accounts for taskbar
	const x = workArea.x + workArea.width - size - margin;
	const y = workArea.y + workArea.height - size - margin;

	const win = new BrowserWindow({
		width: size,
		height: size,
		x,
		y,
		frame: false,
		transparent: true,
		resizable: false,
		alwaysOnTop: true,
		skipTaskbar: false,
		hasShadow: true,
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true,
			devTools: false,
			preload: path.join(__dirname, 'preload.js')
		}
	});

	// remove menu so users cannot open devtools from menu
	win.removeMenu();

	win.loadFile(path.join(__dirname, 'index.html'));

	// handle close from renderer via IPC
	ipcMain.on('close-window', (event) => {
		const senderWin = BrowserWindow.fromWebContents(event.sender);
		if (senderWin) senderWin.close();
	});

	// keep on top and visible on all workspaces
	win.setAlwaysOnTop(true, 'floating');
	win.setVisibleOnAllWorkspaces(true);
}

app.whenReady().then(() => {
	createWindow();
	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit();
});

