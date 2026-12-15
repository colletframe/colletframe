import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { checkWorkflow, initWorkspace, installedSkills, type Release } from '@colletframe/core';
import { claudeCodeDriver } from '@colletframe/driver-claude-code';
import { copilotDriver } from '@colletframe/driver-copilot';
import { cursorDriver } from '@colletframe/driver-cursor';
import { loadSkills } from '@colletframe/skills';
import { featureWorkflow } from '@colletframe/workflow-feature';
import { packageDir, videoWorkflow, voiceWorkflow } from '../src/index.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
let e: any;
beforeAll(async () => {
  e = await import(pathToFileURL(join(packageDir, 'vendor/video-engine.mjs')).href);
});
const video = videoWorkflow();
const voice = voiceWorkflow();
const release: Release = { version: '0.0.0', skills: loadSkills(), workflows: [featureWorkflow(), video, voice], migrations: [], drivers: [claudeCodeDriver, cursorDriver, copilotDriver] };
const temp = () => mkdtempSync(join(tmpdir(), 'cf-voice-'));
const config = (workflows: string[]) => ({ configVersion: 1, agents: ['claude-code'], workflows, channel: 'beta' as const, updates: { check: false } });

/** A mono 16-bit WAV: `seconds` of a tone at `level` with pauses of `noise` level, at `rate` Hz. */
function wav(path: string, { rate = 44100, seconds = 12, level = 0.3, noise = 0.0001 } = {}) {
  const n = Math.round(rate * seconds);
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i += 1) {
    const speaking = Math.floor(i / (rate * 0.5)) % 4 !== 3;
    const x = speaking ? level * Math.sin((2 * Math.PI * 220 * i) / rate) : noise * Math.sin(i * 1.7);
    data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x * 32768))), i * 2);
  }
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([head, data]));
}

describe('voice workflow: shipped with video', () => {
  it('comes with video from the same package and is never installed on its own', () => {
    expect(video.brings).toEqual(['voice']);
    expect(voice).toMatchObject({ name: 'voice', package: '@colletframe/workflow-video', partOf: 'video' });
    expect(voice.stages.map((s) => s.skill)).toEqual(['voice.source', 'voice.clean', 'voice.clone', 'voice.pronunciation', 'voice.settings', 'voice.approve']);
    expect(checkWorkflow(release, voice)).toEqual([]);
    expect(installedSkills(release, config(['video'])).map((s) => s.id)).toEqual(expect.arrayContaining(voice.skills.map((s) => s.id)));
    const root = temp();
    initWorkspace(root, release, { agents: ['claude-code'], channel: 'beta', workflows: ['video'] });
    expect(existsSync(join(root, '.colletframe/workflows/voice.json'))).toBe(true);
    expect(existsSync(join(root, '.claude/skills/colletframe-voice-source/SKILL.md'))).toBe(true);
    expect(() => initWorkspace(temp(), release, { agents: ['claude-code'], channel: 'beta', workflows: ['voice'] })).toThrow(/comes with "video"/);
  });

  it('is offered by the voice choice of video onboarding when the person picks their own voice', () => {
    const choice = readFileSync(join(packageDir, 'skills/video.voice-choice/SKILL.md'), 'utf8');
    expect(choice).toContain('voice.source');
    expect(choice).toMatch(/used only after the person approved it by ear/);
  });
});

describe('voice workflow: a bad reference is refused at the source step', () => {
  it('names the reason: a low sample rate, too short, clipped, too quiet or noisy', () => {
    const dir = temp();
    const check = (name: string, options: Parameters<typeof wav>[1]) => {
      wav(join(dir, name), options);
      const { samples, rate } = e.readWav(readFileSync(join(dir, name)));
      return e.referenceProblems(e.inspectWav(samples, rate));
    };
    expect(check('good.wav', {})).toEqual([]);
    expect(check('bluetooth.wav', { rate: 16000 })).toEqual([expect.stringMatching(/^sample rate 16000 Hz, below 32000: .*not a Bluetooth headset/)]);
    expect(check('short.wav', { seconds: 4 })).toEqual(['only 4 s: record at least 10 s of speech']);
    expect(check('clipped.wav', { level: 1.5 })).toEqual([expect.stringMatching(/clipped samples: lower the input gain/)]);
    expect(check('quiet.wav', { level: 0.01 })).toEqual([expect.stringMatching(/too quiet/)]);
    expect(check('noisy.wav', { noise: 0.02 })).toEqual([expect.stringMatching(/^noise floor at .* record in a quieter room/)]);
  });
});

describe('voice workflow: stage checks', () => {
  /** A workspace with colletframe.voice.json in .gitignore and a profile folder outside it. */
  function setup() {
    const root = temp();
    const profile = temp();
    writeFileSync(join(root, '.gitignore'), 'colletframe.targets.json\ncolletframe.voice.json\n');
    writeFileSync(join(root, 'colletframe.voice.json'), JSON.stringify({ voiceVersion: 1, profile: 'default', draft: profile }));
    return { root, profile };
  }
  const json = (path: string, value: unknown) => writeFileSync(path, JSON.stringify(value));

  it('walks a draft profile from the source recording to the approval by ear', () => {
    const { root, profile } = setup();
    expect(e.voiceCheck(root, 'voice.source')).toEqual([expect.stringMatching(/profile.json is missing/)]);
    json(join(profile, 'profile.json'), { voiceVersion: 1, name: 'Narrator', lang: 'en', source: { kind: 'recorded', rights: 'own voice' } });
    wav(join(profile, 'source.wav'));
    expect(e.voiceCheck(root, 'voice.source')).toEqual([]);
    expect(e.voiceCheck(root, 'voice.clean')).toEqual([`reference.wav: ${join(profile, 'reference.wav')} does not exist`]);
    wav(join(profile, 'reference.wav'));
    mkdirSync(join(profile, 'test'));
    json(join(profile, 'test/similarity.json'), { similarity: 0.62 });
    expect(e.voiceCheck(root, 'voice.clone')).toEqual(['similarity 0.62 to the reference, below 0.75: clean the reference again or record a better one']);
    json(join(profile, 'test/similarity.json'), { similarity: 0.86 });
    json(join(profile, 'pronunciation.json'), { ColletFrame: 'Collet Frame' });
    expect(e.voiceCheck(root, 'voice.pronunciation')).toEqual([]);
    expect(e.voiceCheck(root, 'voice.settings')).toEqual([
      'profile.json: "exaggeration" must be a number from 0 to 2',
      'profile.json: "cfgWeight" must be a number from 0 to 1',
      'profile.json: "temperature" must be a number from 0.05 to 2',
      'voice.md, the conventions of this voice, is missing',
    ]);
    const settled = { voiceVersion: 1, name: 'Narrator', lang: 'en', source: { kind: 'recorded', rights: 'own voice' }, exaggeration: 0.3, cfgWeight: 0.4, temperature: 0.6 };
    json(join(profile, 'profile.json'), settled);
    writeFileSync(join(profile, 'voice.md'), '# Narrator\n\nCalm, short sentences.\n');
    expect(e.voiceCheck(root, 'voice.settings')).toEqual([]);
    expect(e.voiceCheck(root, 'voice.approve')).toEqual(['colletframe.voice.json does not name the approved profile']);
    json(join(root, 'colletframe.voice.json'), { voiceVersion: 1, profile, draft: profile });
    expect(e.voiceCheck(root, 'voice.approve')).toEqual([
      'profile.json: "approved" must record who approved the voice by ear and when',
      'colletframe.voice.json still has a "draft"',
    ]);
    json(join(profile, 'profile.json'), { ...settled, approved: { by: 'Artur', date: '2026-12-15' } });
    json(join(root, 'colletframe.voice.json'), { voiceVersion: 1, profile });
    expect(e.voiceCheck(root, 'voice.approve')).toEqual([]);
    expect(e.voiceProfile(root)).toBe(profile);
  });

  it('keeps voice recordings out of the workspace and git, and refuses a source without the right to it', () => {
    const { root } = setup();
    const inside = join(root, 'voices/me');
    mkdirSync(inside, { recursive: true });
    json(join(inside, 'profile.json'), { name: 'Me', lang: 'en', source: { kind: 'given' } });
    wav(join(inside, 'source.wav'));
    json(join(root, 'colletframe.voice.json'), { voiceVersion: 1, profile: 'default', draft: inside });
    writeFileSync(join(root, '.gitignore'), 'colletframe.targets.json\n');
    expect(e.voiceCheck(root, 'voice.source')).toEqual([
      `the profile ${inside} is inside the workspace: voice recordings never enter the workspace or git; keep it in a personal folder`,
      '.gitignore does not list colletframe.voice.json',
      'profile.json: "source.rights" must say whose voice it is and that the person may use it',
    ]);
  });

  it('voices videos only with an approved profile: a draft is used only by the voice workflow', () => {
    const runtime = readFileSync(join(packageDir, 'vendor/video-voice.py'), 'utf8');
    expect(runtime).toContain('if not settings.get("approved") and os.environ.get("VOICE_DRAFT") != "1":');
    const engine = readFileSync(join(packageDir, 'vendor/video-engine.mjs'), 'utf8');
    expect(engine.match(/draft: true/g)?.length).toBe(2);
    const { root } = setup();
    expect(e.voiceProfile(root)).toBe('default');
  });
});
