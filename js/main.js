import { setupLanguage } from './language.js';
import { setupDesktop } from './desktop.js';
import { setupRoom } from './room.js';

setupRoom(setupDesktop());
setupLanguage();
