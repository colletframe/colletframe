import {defineConfig} from 'vite';
import motionCanvasPlugin from '@motion-canvas/vite-plugin';
import ffmpegPlugin from '@motion-canvas/ffmpeg';

const unwrap = <T>(m: T): T => ((m as any).default ?? m) as T;

export default defineConfig({plugins: [unwrap(motionCanvasPlugin)(), unwrap(ffmpegPlugin)()]});
