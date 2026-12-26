import { contextBridge, ipcRenderer } from 'electron';
import type { BrowserEvent, HapiApi } from '../shared/api';

const call = <T>(channel: string, ...args: unknown[]) => ipcRenderer.invoke(channel, ...args) as Promise<T>;

const api: HapiApi = {
  info: () => call('app:info'),
  quit: () => call('app:quit'),
  toggleFullscreen: () => call('app:fullscreen'),
  save: { get: (k) => call('save:get', k), set: (k, val) => call('save:set', k, val) },
  docs: { list: () => call('docs:list'), put: (d) => call('docs:put', d), remove: (id) => call('docs:remove', id), export: (t, b) => call('docs:export', t, b) },
  web: {
    open: (id, url, p) => call('web:open', id, url, p),
    navigate: (id, url) => call('web:navigate', id, url),
    command: (id, cmd) => call('web:command', id, cmd),
    show: (id, r) => call('web:show', id, r),
    capture: (id) => call('web:capture', id),
    close: (id) => call('web:close', id),
    openExternal: (url) => call('web:external', url),
    settings: (s) => call('web:settings', s),
    answerPermission: (id, a, r) => call('web:permission', id, a, r),
    permissions: () => call('web:permissions'),
    revokePermission: (o, p) => call('web:revoke', o, p),
    history: (q) => call('web:history', q),
    bookmarks: () => call('web:bookmarks'),
    bookmark: (b, on) => call('web:bookmark', b, on),
    downloads: () => call('web:downloads'),
    downloadAction: (id, a) => call('web:download-action', id, a),
    clear: (w) => call('web:clear', w),
    onEvent: (cb) => {
      const listener = (_e: unknown, event: BrowserEvent) => cb(event);
      ipcRenderer.on('web:event', listener);
      return () => ipcRenderer.removeListener('web:event', listener);
    },
  },
};

contextBridge.exposeInMainWorld('hapi', api);
