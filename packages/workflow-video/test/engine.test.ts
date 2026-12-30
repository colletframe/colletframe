import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { packageDir, videoWorkflow } from '../src/index.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
let e: any;
beforeAll(async () => {
  e = await import(pathToFileURL(join(packageDir, 'vendor/video-engine.mjs')).href);
});
const fixture = JSON.parse(readFileSync(join(packageDir, 'test/fixtures/guide-6.json'), 'utf8'));

/** A mono WAV of the given samples in [-1, 1]. */
function wav(samples: number[], rate: number, bits: 16 | 24 | 32): Buffer {
  const width = bits / 8;
  const data = Buffer.alloc(samples.length * width);
  samples.forEach((x, i) => {
    const max = 2 ** (bits - 1);
    const v = Math.max(-max, Math.min(max - 1, Math.round(x * max)));
    if (bits === 16) data.writeInt16LE(v, i * 2);
    else if (bits === 24) data.writeIntLE(v, i * 3, 3);
    else data.writeInt32LE(v, i * 4);
  });
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVE', 8);
  head.write('fmt ', 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * width, 28);
  head.writeUInt16LE(width, 32);
  head.writeUInt16LE(bits, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}
/** Voice lines of the given lengths joined by `pause` seconds of digital silence. */
function voice(lengths: number[], rate = 1000, pause = 0.4): number[] {
  const out: number[] = [];
  lengths.forEach((len, i) => {
    if (i) out.push(...new Array(Math.round(pause * rate)).fill(0));
    for (let k = 0; k < Math.round(len * rate); k += 1) out.push(0.3 * Math.sin(k / 3) + (k % 2 ? 0.01 : -0.01));
  });
  return out;
}

describe('video engine: shipped as vendor files', () => {
  it('ships the engine, its container and the checker to .colletframe/vendor/', () => {
    expect(videoWorkflow().vendor!.map((v) => v.path)).toEqual(['video-check.mjs', 'video-engine.mjs', 'video-engine-container.mjs', 'video-engine.Dockerfile', 'video-voice.py', 'video-voice.Dockerfile']);
    const dockerfile = readFileSync(join(packageDir, 'vendor/video-engine.Dockerfile'), 'utf8');
    for (const tool of ['chromium', 'ffmpeg', 'vhs', 'ttyd', 'agg', 'tmux', 'asciinema', 'faster-whisper', 'playwright-core']) expect(dockerfile).toContain(tool);
    expect(dockerfile).not.toMatch(/remotion/i);
  });
});

describe('video engine: timeline', () => {
  it('reads PCM WAV files and finds the voice lines in the digital silences', () => {
    for (const bits of [16, 24, 32] as const) {
      const cuts = e.lineCuts(e.readWav(wav(voice([1.2, 0.8, 2.0]), 1000, bits)), 3);
      expect(cuts.map(([a, b]: number[]) => [e.r3(a), e.r3(b)])).toEqual([
        [0, 1.2],
        [1.6, 2.4],
        [2.8, 4.8],
      ]);
    }
    expect(() => e.lineCuts(e.readWav(wav(voice([1, 1]), 1000, 16)), 3)).toThrow(/found 2 voice lines, expected 3/);
  });

  it('gives exactly the offsets of g6_timeline.py for guide 6', () => {
    expect(e.timeline(fixture.spec, fixture.cuts).offsets).toEqual(fixture.expected);
  });

  it('lays rows by the voice, with floors for takes and cards, and groups them into scenes', () => {
    const t = e.timeline({ rows: { 2: { floor: 5 }, 3: { takes: [6, 3] } }, scenes: [{ name: 'a', from: 1, to: 2 }, { name: 'b', from: 3, to: 3 }] }, [[0, 1], [1.4, 2.4], [2.8, 3.8]]);
    expect(t.rowLen).toEqual({ 1: 2.4, 2: 5, 3: 6.4 });
    expect(t.offsets.lines.map((l: { at: number }) => l.at)).toEqual([0.3, 2.7, 7.7]);
    expect(t.scenes).toEqual([{ name: 'a', start: 0, length: 7.4 }, { name: 'b', start: 7.4, length: 6.4 }]);
  });
});

describe('video engine: checks fail a bad build with a clear message', () => {
  const script = (lines: string[]) => `# Script\n\n## Lines\n| Scene | Time | Line | Fact | Source |\n|---|---|---|---|---|\n${lines.map((l, i) => `| S${i + 1} | 0:00 | ${l} | no | — |`).join('\n')}\n`;

  it('vo-check: symbols, code, links and lines too long for one breath', () => {
    expect(e.voCheck(script(['Run init in the workspace.']))).toEqual([]);
    expect(e.voCheck(script(['Open <workspace> and `npx init`, see https://x.dev', new Array(40).fill('word').join(' ')]))).toEqual([
      'scene S1: symbols the voice reads aloud or skips (< > { } [ ] \\ | ~ ^): write them as words',
      'scene S1: code in backticks: write how it is said',
      'scene S1: a link: say where to find it instead',
      'scene S2: 40 words in one line, more than 28: split it for breath',
    ]);
  });

  it('voice against the script: what speech recognition did not hear, or heard instead', () => {
    expect(e.asrDiff('Run init. Then doctor.', 'run init then doctor').problems).toEqual([]);
    const { problems, ratio } = e.asrDiff('Run init in the workspace, then doctor.', 'run in it in the workspace doctor');
    expect(problems).toEqual(['said "in it" instead of "init"', 'not said: "then"']);
    expect(ratio).toBeLessThan(0.97);
    expect(e.asrDiff('Ask Claude.', 'ask клод', { клод: 'claude' }).problems).toEqual([]);
  });

  it('loudness: −16 LUFS ± 1 and a true peak under −1 dBTP', () => {
    expect(e.loudnessCheck({ integrated: -16.4, peak: -1.8 })).toEqual([]);
    expect(e.loudnessCheck({ integrated: -21.2, peak: 0.3 })).toEqual([
      'loudness -21.2 LUFS, expected -16 ± 1: run mux again',
      'true peak 0.3 dBTP, above -1: lower the level',
    ]);
    expect(e.loudnessCheck({ integrated: NaN, peak: NaN })).toEqual(['loudness could not be measured: is there audio?']);
  });

  it('subtitles: made from the script and the offsets, and their timing checked', () => {
    const srt = e.makeSrt(['Run init in the workspace.', 'Then run doctor. It checks everything the agent needs and says what to fix.'], { lines: [{ at: 0.3, cut: [0, 2] }, { at: 3, cut: [2.4, 6.4] }] }, { max: 42 });
    expect(e.srtCheck(srt, { duration: 8 })).toEqual([]);
    const cues = e.parseSrt(srt);
    expect(cues.map((c: { text: string }) => c.text)).toEqual(['Run init in the workspace.', 'Then run doctor.', 'It checks everything the agent needs and', 'says what to fix.']);
    expect(cues[0].start).toBe(0.3);
    expect(cues[0].end).toBeCloseTo(2.6, 3);
    const bad = '1\n00:00:01,000 --> 00:00:01,300\nToo short.\n\n2\n00:00:01,200 --> 00:00:09,000\nOverlaps and runs past the end.\n';
    expect(e.srtCheck(bad, { duration: 8 })).toEqual([
      'cue 1: shown 0.30 s, less than 0.7 s to read',
      'cue 2: starts at 1.200 s, before cue 1 ends',
      'cue 2: ends at 9.000 s, after the video (8.000 s)',
    ]);
  });

  it('the engine check command fails with one line per problem', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cf-engine-'));
    writeFileSync(join(dir, 'script.md'), script(['Run init in the workspace.']));
    writeFileSync(join(dir, 'heard.txt'), 'run in it in the workspace');
    writeFileSync(join(dir, 'bad.srt'), '1\n00:00:01,000 --> 00:00:01,100\nx\n');
    const engine = join(packageDir, 'vendor/video-engine.mjs');
    const run = spawnSync(process.execPath, [engine, 'check', dir, join(dir, 'script.md'), '--srt', join(dir, 'bad.srt'), '--transcript', join(dir, 'heard.txt')], { encoding: 'utf8' });
    expect(run.status).toBe(1);
    expect(run.stdout).toContain('✗ ');
    expect(run.stdout).toContain('less than 0.7 s to read');
    expect(run.stdout).toContain('voice: said "in it" instead of "init"');
    writeFileSync(join(dir, 'heard.txt'), 'run init in the workspace');
    writeFileSync(join(dir, 'ok.srt'), '1\n00:00:01,000 --> 00:00:03,000\nRun init in the workspace.\n');
    const ok = spawnSync(process.execPath, [engine, 'check', dir, join(dir, 'script.md'), '--srt', join(dir, 'ok.srt'), '--transcript', join(dir, 'heard.txt')], { encoding: 'utf8' });
    expect(ok.stdout).toContain('✓ the engine checks passed');
    expect(ok.status).toBe(0);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe('video engine: mux and frame sheet', () => {
  it('lays each voice line at its offset, ducks the music under speech and levels to −16 LUFS', () => {
    const graph = e.muxGraph({ lines: [{ at: 0.3, cut: [0, 2] }, { at: 3, cut: [2.4, 6.4] }] }, { music: true });
    expect(graph).toContain('[1:a]atrim=start=0:end=2,asetpts=PTS-STARTPTS,adelay=300|300[v0]');
    expect(graph).toContain('adelay=3000|3000[v1]');
    expect(graph).toContain('sidechaincompress');
    expect(graph).toContain('loudnorm=I=-16');
    expect(graph.endsWith(',apad[aout]')).toBe(true);
    expect(e.muxGraph({ lines: [{ at: 0, cut: [0, 1] }] })).not.toContain('sidechaincompress');
  });

  it('tiles frames in a grid', () => {
    expect(e.sheetLayout(4, 2)).toBe('0_0|w0_0|0_h0|w0_h0');
    expect(e.sheetLayout(3, 3)).toBe('0_0|w0_0|w0+w1_0');
  });
});

describe('video engine: onboarding tools and voice', () => {
  it('checks every tool with one line each and says what to do', () => {
    const all = { node: 20, ffmpeg: { version: '6.1.1', year: 2023 }, docker: true, engineImage: true, voiceImage: true, models: { voice: true, asr: true }, gpu: false };
    const ok = e.toolsReport(all);
    expect(ok.ok).toBe(true);
    expect(ok.lines.at(-1)).toMatch(/on the CPU: slower/);
    const missing = e.toolsReport({ ...all, ffmpeg: false, models: { voice: false, asr: true } });
    expect(missing.ok).toBe(false);
    expect(missing.lines).toContain('✗ ffmpeg: not found — install it, or set FFMPEG to its path');
    expect(missing.lines).toContain('✗ voice model (ResembleAI/chatterbox): not downloaded — video-engine.mjs models shows its size');
    expect(e.toolsReport({ node: 18, ffmpeg: { version: '6.1.1', year: 2023 }, docker: false }).lines).toEqual(['✗ node 18: version 20 or later is needed', '✓ ffmpeg 6.1.1', '✗ docker: not running — install Docker and start it']);
    const old = e.parseFfmpegVersion('ffmpeg version N-92722-gf22fcd4483 Copyright (c) 2000-2018 the FFmpeg developers');
    expect(e.toolsReport({ ...all, ffmpeg: old }).lines).toContain('✗ ffmpeg N-92722-gf22fcd4483: older than 4.4, the mix needs a newer one — install a current ffmpeg, or set FFMPEG to its path');
    expect(e.ffmpegRecent(e.parseFfmpegVersion('ffmpeg version 4.4.2 Copyright (c) 2000-2021'))).toBe(true);
    expect(e.ffmpegRecent(e.parseFfmpegVersion('ffmpeg version 4.3.1 Copyright (c) 2000-2020'))).toBe(false);
  });

  it('pins the voice model and counts only the files it uses', () => {
    const [voiceModel, asrModel] = e.MODELS;
    expect(voiceModel.repo).toBe('ResembleAI/chatterbox');
    const siblings = [{ rfilename: 't3_mtl23ls_v2.safetensors', size: 2e9 }, { rfilename: 't3_cfg.safetensors', size: 1e9 }, { rfilename: 's3gen.pt', size: 1e9 }];
    expect(e.gb(e.modelSize(voiceModel, siblings))).toBe('3.0 GB');
    expect(e.modelSize(asrModel, siblings)).toBe(4e9);
    const dockerfile = readFileSync(join(packageDir, 'vendor/video-voice.Dockerfile'), 'utf8');
    expect(dockerfile).toContain('chatterbox-tts==0.1.7');
    expect(readFileSync(join(packageDir, 'vendor/video-voice.py'), 'utf8')).toContain('t3_mtl23ls_v2.safetensors');
  });

  it('takes the voice profile from colletframe.voice.json, the default without one', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cf-voice-'));
    expect(e.voiceProfile(dir)).toBe('default');
    writeFileSync(join(dir, 'colletframe.voice.json'), JSON.stringify({ voiceVersion: 1, profile: 'C:/voices/me' }));
    expect(e.voiceProfile(dir)).toBe('C:/voices/me');
    rmSync(dir, { recursive: true, force: true });
  });

  it('says which voice speaks, and warns only when there is no voice file', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cf-voice-'));
    const none = e.voiceUsed({ root: dir });
    expect(none.line).toBe('voice: the default voice');
    expect(none.warning).toContain(`no colletframe.voice.json in ${dir}`);
    writeFileSync(join(dir, 'colletframe.voice.json'), JSON.stringify({ voiceVersion: 1, profile: 'default' }));
    expect(e.voiceUsed({ root: dir })).toEqual({ profile: 'default', line: 'voice: the default voice' });
    expect(e.voiceUsed({ given: 'C:/voices/new', root: dir, draft: true })).toEqual({ profile: 'C:/voices/new', line: 'voice: the draft profile C:/voices/new' });
    writeFileSync(join(dir, 'colletframe.voice.json'), JSON.stringify({ voiceVersion: 1, profile: 'C:/voices/me' }));
    expect(e.voiceUsed({ root: dir })).toEqual({ profile: 'C:/voices/me', line: 'voice: the profile C:/voices/me' });
    rmSync(dir, { recursive: true, force: true });
  });

  it('runs the installed scripts in every container, over the copies in the images', () => {
    const at = (file: string) => join(packageDir, 'vendor', file);
    expect(e.engineRun(['-v', 'x:/project'], ['render'])).toEqual(['run', '--rm', '-v', `${at('video-engine-container.mjs')}:/usr/local/lib/video-engine-container.mjs:ro`, '-v', 'x:/project', 'colletframe-video-engine', 'render']);
    expect(e.voiceRun([], ['models'])).toEqual(['run', '--rm', '-v', `${at('video-voice.py')}:/opt/video-voice.py:ro`, '-v', 'colletframe-video-models:/models', 'colletframe-video-voice', 'models']);
    // The mounts land where the Dockerfiles put the copies, and nothing runs a container another way.
    expect(readFileSync(at('video-engine.Dockerfile'), 'utf8')).toContain('COPY video-engine-container.mjs /usr/local/lib/video-engine-container.mjs');
    expect(readFileSync(at('video-voice.Dockerfile'), 'utf8')).toContain('COPY video-voice.py /opt/video-voice.py');
    expect(readFileSync(at('video-engine.mjs'), 'utf8').match(/'run', '--rm'/g)).toHaveLength(2);
  });

  it('renders the smoke scene with the same project setup as the fixture', () => {
    const fixtureMeta = JSON.parse(readFileSync(join(packageDir, 'test/fixtures/scene-project/src/project.meta'), 'utf8'));
    expect(JSON.parse(e.SMOKE_SCENE['src/project.meta'])).toEqual(fixtureMeta);
    expect(JSON.parse(e.SMOKE_SCENE['package.json']).dependencies).toEqual(JSON.parse(readFileSync(join(packageDir, 'test/fixtures/scene-project/package.json'), 'utf8')).dependencies);
  });
});

describe('video engine: when a render is finished', () => {
  const send = (method: string, data: unknown) => JSON.stringify({ type: 'custom', event: 'motion-canvas/ffmpeg', data: { method, data } });
  const ack = (method: string, status = 'success', message?: string) => JSON.stringify({ type: 'custom', event: 'motion-canvas/ffmpeg-ack', data: { status, method, message } });
  const ui = 'http://127.0.0.1:9000/node_modules/.vite/deps/@motion-canvas_ui.js?v=1';
  let watch: any;
  beforeEach(async () => {
    watch = (await import(pathToFileURL(join(packageDir, 'vendor/video-engine-container.mjs')).href)).renderWatch();
  });

  it('waits for the exporter to close the file and counts the frames it was given', () => {
    watch.sent(send('start', { name: 'project', fps: 30 }));
    watch.received(ack('start'));
    for (let i = 0; i < 3; i += 1) {
      watch.sent(send('handleFrame', { data: 'data:image/png;base64,AAAA' }));
      watch.received(ack('handleFrame'));
    }
    watch.sent(send('end', 0));
    expect(watch.state.done).toBe(false);
    watch.received(ack('end'));
    expect(watch.state).toMatchObject({ name: 'project', fps: 30, frames: 3, done: true, errors: [] });
  });

  it('starts over when the page reloads', () => {
    watch.sent(send('start', { name: 'project', fps: 30 }));
    watch.sent(send('handleFrame', {}));
    watch.sent(send('start', { name: 'project', fps: 30 }));
    watch.sent(send('handleFrame', {}));
    expect(watch.state.frames).toBe(1);
  });

  it('takes an error Motion Canvas logs, and not the other noise on the console', () => {
    watch.console('error', 'a note from the scene', 'http://127.0.0.1:9000/src/scenes/hello.tsx');
    watch.console('error', 'Failed to load resource: 404', 'http://127.0.0.1:9000/favicon.ico');
    watch.console('warning', 'a warning', ui);
    watch.console('debug', 'seek time 3 {}', ui);
    watch.received('not json');
    expect(watch.state.errors).toEqual([]);
    watch.console('error', 'broken scene {}', ui);
    expect(watch.state.errors).toEqual(['broken scene']);
  });

  it('says why the exporter gave no video', () => {
    watch.received(ack('end', 'error', 'ffmpeg exited with code 1'));
    expect(watch.state.errors[0]).toBe('the video exporter failed (end): ffmpeg exited with code 1');
  });

  it('names an exporter that makes images', () => {
    watch.sent(JSON.stringify({ type: 'custom', event: 'motion-canvas:export', data: { frame: 0 } }));
    expect(watch.state.errors[0]).toMatch(/exports images/);
  });
});

// Builds and runs the engine container: set COLLETFRAME_DOCKER=1 (the release check does).
describe.runIf(process.env.COLLETFRAME_DOCKER === '1')('video engine: render in Docker', () => {
  /** Renders the fixture project with changes to its files. */
  const render = (change: Record<string, (text: string) => string> = {}, extra: Record<string, Buffer> = {}) => {
    const project = mkdtempSync(join(tmpdir(), 'cf-scenes-'));
    spawnSync(process.execPath, ['-e', `require('fs').cpSync(${JSON.stringify(join(packageDir, 'test/fixtures/scene-project'))}, ${JSON.stringify(project)}, { recursive: true })`]);
    for (const [path, edit] of Object.entries(change)) {
      const before = readFileSync(join(project, path), 'utf8');
      const after = edit(before);
      expect(after).not.toBe(before);
      writeFileSync(join(project, path), after);
    }
    for (const [path, data] of Object.entries(extra)) writeFileSync(join(project, path), data);
    return new Promise<{ status: number | null; out: string; video: string }>((done) => {
      const run = spawn(process.execPath, [join(packageDir, 'vendor/video-engine.mjs'), 'render', project, '--timeout', '600']);
      let out = '';
      run.stdout.on('data', (d) => (out += d));
      run.stderr.on('data', (d) => (out += d));
      run.on('close', (status) => done({ status, out, video: join(project, 'output/project.mp4') }));
    });
  };
  const scene = 'src/scenes/hello.tsx';
  const start = 'makeScene2D(function* (view) {';

  it.concurrent('renders a scene project end to end without a person', async () => {
    const { status, out, video } = await render({ [scene]: (t) => t.replace(start, `${start}\n  console.error('a note from the scene');`) });
    expect(status, out).toBe(0);
    expect(out).toContain('✓ rendered output/project.mp4: 1.50 s, 45 frames');
    expect(existsSync(video)).toBe(true);
  }, 900_000);

  it.concurrent('waits for a frame that takes longer than 5 seconds', async () => {
    // ffmpeg opens the file only after about 5 s of video; the pause comes once the file holds nothing but its header.
    const { status, out } = await render({ [scene]: (t) => t.replace('  yield* waitFor(0.5);', '  yield* waitFor(6.5);\n  yield new Promise((r) => setTimeout(r, 8000));\n  yield* waitFor(0.5);') });
    expect(status, out).toBe(0);
    expect(out).toContain('8.03 s, 241 frames');
  }, 900_000);

  it.concurrent('fails at once with the error of a broken scene or a missing import', async () => {
    const [thrown, missing] = await Promise.all([
      render({ [scene]: (t) => t.replace(start, `${start}\n  throw new Error('broken scene');`) }),
      render({ [scene]: (t) => `import nope from './nope';\nconsole.log(nope);\n${t}` }),
    ]);
    expect(thrown.status, thrown.out).not.toBe(0);
    expect(thrown.out).toContain('the scene project failed: broken scene');
    expect(missing.status, missing.out).not.toBe(0);
    expect(missing.out).toMatch(/the scene project failed: .*Failed to resolve import "\.\/nope"/);
  }, 900_000);

  it.concurrent('fails when the video is shorter than the project', async () => {
    // ffmpeg ends the video with the shorter of picture and sound.
    const { status, out, video } = await render(
      {
        [scene]: (t) => t.replace('waitFor(0.5)', 'waitFor(8)'),
        'src/project.ts': (t) => t.replace('makeProject({', "makeProject({audio: '/short.wav', "),
        'src/project.meta': (t) => t.replace(/"includeAudio":\s*false/, '"includeAudio": true'),
      },
      { 'short.wav': wav(voice([0.5]), 16000, 16) },
    );
    expect(status, out).not.toBe(0);
    expect(out).toMatch(/output\/project\.mp4: the video is \d\.\d\d s \(\d+ frames\), the project is 9\.03 s \(271 frames\)/);
    expect(existsSync(video)).toBe(false);
  }, 900_000);

  it.concurrent('fails a video that is missing, unreadable or empty', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'cf-bad-'));
    // What ffmpeg writes before the first frame: a header and an empty data box.
    const header = Buffer.concat([Buffer.from([0, 0, 0, 32]), Buffer.from('ftypisom'), Buffer.from([0, 0, 2, 0]), Buffer.from('isomiso2avc1mp41'), Buffer.from([0, 0, 0, 8]), Buffer.from('free'), Buffer.from([0, 0, 0, 8]), Buffer.from('mdat')]);
    writeFileSync(join(dir, 'header.mp4'), header);
    writeFileSync(join(dir, 'zero.mp4'), '');
    writeFileSync(join(dir, 'sound.mp4'), wav(voice([0.5]), 16000, 16));
    const code = "import('/usr/local/lib/video-engine-container.mjs').then((m) => console.log(JSON.stringify(['none', 'header', 'zero', 'sound'].map((f) => m.videoProblem('/w/' + f + '.mp4', { frames: 30, fps: 30 })))))";
    const run = spawnSync('docker', e.engineRun(['-v', `${dir}:/w`, '--entrypoint', 'node'], ['-e', code]), { encoding: 'utf8' });
    expect(run.status, run.stderr).toBe(0);
    const [none, head, zero, sound] = JSON.parse(run.stdout);
    expect(none).toMatch(/without a video file/);
    expect(head).toMatch(/cannot be read/);
    expect(zero).toMatch(/cannot be read/);
    expect(sound).toMatch(/no frames/);
  }, 120_000);

  it('runs speech recognition in the container', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cf-asr-'));
    writeFileSync(join(dir, 'tone.wav'), wav(voice([1.5]), 16000, 16));
    const run = spawnSync(process.execPath, [join(packageDir, 'vendor/video-engine.mjs'), 'asr', join(dir, 'tone.wav'), join(dir, 'heard.txt')], { encoding: 'utf8' });
    expect(run.status, run.stderr + run.stdout).toBe(0);
    expect(existsSync(join(dir, 'heard.txt'))).toBe(true);
  }, 900_000);
});

// Runs the voice container's tail check on synthetic audio: set COLLETFRAME_DOCKER=1 and build the voice image.
const voiceImage = process.env.COLLETFRAME_DOCKER === '1' && spawnSync('docker', ['image', 'inspect', 'colletframe-video-voice'], { stdio: 'ignore' }).status === 0;
describe.runIf(voiceImage)('video voice: the tail after a line', () => {
  /** Tone bursts [start, end] in seconds, silence between them, at 24 kHz. */
  const bursts = (spans: [number, number][], seconds: number) =>
    Array.from({ length: Math.round(seconds * 24000) }, (_, i) => (spans.some(([a, b]) => i / 24000 >= a && i / 24000 < b) ? 0.5 * Math.sin((2 * Math.PI * 220 * i) / 24000) : 0));
  const cut = (samples: number[], end: number) => {
    const dir = mkdtempSync(join(tmpdir(), 'cf-tail-'));
    writeFileSync(join(dir, 'line.wav'), wav(samples, 24000, 16));
    const run = spawnSync('docker', e.voiceRun(['-v', `${dir}:/w`], ['tail', '/w/line.wav', String(end)]), { encoding: 'utf8' });
    expect(run.status, run.stderr).toBe(0);
    return JSON.parse(run.stdout.trim().split('\n').at(-1)!).cut;
  };

  it('finds sound the model ran on into after the last word, and cuts just after the line', () => {
    const at = cut(bursts([[0, 1.6], [2.1, 2.5]], 2.6), 1.6);
    expect(at).toBeGreaterThan(1.6);
    expect(at).toBeLessThan(1.8);
  }, 120_000);

  it('leaves a line that ends cleanly, and a short click after it, alone', () => {
    expect(cut(bursts([[0, 1.6]], 2.6), 1.6)).toBeNull();
    expect(cut(bursts([[0, 1.6], [2.2, 2.24]], 2.6), 1.6)).toBeNull();
  }, 120_000);
});
