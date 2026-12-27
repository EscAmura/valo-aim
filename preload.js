// the only bridge between the page and the window: read and set fullscreen
const {contextBridge,ipcRenderer}=require('electron');
const st={full:ipcRenderer.sendSync('full?')};
contextBridge.exposeInMainWorld('aimShell',{get full(){return st.full},setFull:b=>ipcRenderer.send('full',!!b)});
ipcRenderer.on('full',(e,b)=>{st.full=b;window.dispatchEvent(new Event('aimfull'))});
