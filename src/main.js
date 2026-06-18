const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            sandbox: false,
        },
        title: "InMo - Integrated Motion",
        autoHideMenuBar: true,
        backgroundColor: '#1A182E', // Matches dark palette
    });

    mainWindow.loadFile(path.resolve(__dirname, '..', 'index.html'));

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.on('ready', createWindow);

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
    if (mainWindow === null) createWindow();
});

// IPC handler for Python backend
ipcMain.on('start-exercise', (event, exercise) => {
    console.log(`Starting exercise: ${exercise}`);

    const pythonPath = 'python'; // or 'python3' depending on environment
    const scriptPath = path.join(__dirname, 'python', `${exercise.toLowerCase().replace(/ /g, '_')}.py`);

    const pyProcess = spawn(pythonPath, [scriptPath]);

    pyProcess.stdout.on('data', (data) => {
        try {
            const result = JSON.parse(data.toString());
            mainWindow.webContents.send('exercise-data', result);
        } catch (e) {
            console.error('Failed to parse Python output:', data.toString());
        }
    });

    pyProcess.stderr.on('data', (data) => {
        console.error(`Python Error: ${data}`);
    });

    ipcMain.on('stop-exercise', () => {
        pyProcess.kill();
    });
});
