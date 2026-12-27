/** The Logos Terminal. A closed, pure interpreter: it reads the game's virtual files and returns text. It cannot run anything on the host. */
import { CHAPTERS } from './content/campaign';
import { FILES, checksum, type VFile } from './content/files';
import { has, type GameState } from './game/engine';

export interface TermContext { state: GameState; cwd: string; journal: { title: string; body: string }[]; }
export interface TermResult { out: string[]; cwd: string; facts: string[]; open?: string; clear?: boolean; }

export function visibleFiles(state: GameState, journal: { title: string; body: string }[] = []): VFile[] {
  const own: VFile[] = journal.map((d) => ({ path: `/journal/${slug(d.title)}.txt`, kind: 'text', content: d.body }));
  return [...FILES.filter((f) => !f.show || f.show(state)), ...own];
}
const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled';

export function normalize(cwd: string, p: string): string {
  const parts: string[] = [];
  for (const seg of (p.startsWith('/') ? p : `${cwd}/${p}`).split('/')) {
    if (seg === '..') parts.pop();
    else if (seg && seg !== '.') parts.push(seg);
  }
  return '/' + parts.join('/');
}

export function listDir(files: VFile[], dir: string): { dirs: string[]; files: VFile[] } {
  const prefix = dir === '/' ? '/' : dir + '/';
  const dirs = new Set<string>();
  const here: VFile[] = [];
  for (const f of files) {
    if (!f.path.startsWith(prefix)) continue;
    const rest = f.path.slice(prefix.length);
    if (rest.includes('/')) dirs.add(rest.split('/')[0]);
    else here.push(f);
  }
  return { dirs: [...dirs].sort(), files: here };
}

const HELP = [
  'help                 this list', 'ls [dir] · cd <dir> · cat <file> · pwd', 'whoami · date · sysinfo · fortune · hint', 'ping <host> · traceroute <host>',
  'connect <host> · scan <node> · query <word>', 'verify <file>        check a log\'s checksums', 'filter <file>        separate the layers of a recording', 'decrypt <file> <key>', 'mount <name>         attach a restored interface',
  'open <app>           start a desktop application', 'clear',
];
const APPS = ['navigator', 'reader', 'mail', 'messenger', 'temple', 'encyclopedia', 'explorer', 'terminal', 'player', 'starmap', 'market', 'arcade', 'journal', 'chronicle', 'settings', 'weaver'];
const HOSTS: Record<string, number> = { commonwealth: 4, minhapi: 7, hyperborea: 49, 'agartha.deep': 700, saturn: 1290, bellweather: 11 };

export function run(line: string, ctx: TermContext): TermResult {
  const [cmd = '', ...args] = line.trim().split(/\s+/);
  const { state } = ctx;
  const files = visibleFiles(state, ctx.journal);
  const res: TermResult = { out: [], cwd: ctx.cwd, facts: [] };
  const say = (...s: string[]) => { res.out.push(...s); return res; };
  const file = (p: string) => files.find((f) => f.path === normalize(ctx.cwd, p));
  const arg = (args[0] ?? '').toLowerCase();

  switch (cmd.toLowerCase()) {
    case '': return res;
    case 'help': case 'man': return say(...HELP);
    case 'clear': res.clear = true; return res;
    case 'pwd': return say(ctx.cwd);
    case 'whoami': return say(`${state.citizen} — citizen of the Logos Commonwealth (chapter ${Math.min(state.chapter, CHAPTERS.length)})`);
    case 'date': return say('Era: After the Pleiadian Wars. Your own clock is on the taskbar.');
    case 'sysinfo': return say('MIN-HAPI OS · Logos Commonwealth Computing Authority', 'Shell: ledger-sh (virtual)', `Credits: ${state.credits}`, 'Telemetry: none');
    case 'echo': return say(args.join(' '));
    case 'fortune': return say(['A record copied three times is called safe.', 'Ask the crowned voice how it knows.', 'Even the Commonwealth is impermanent. Water the garden anyway.'][line.length % 3]);
    case 'ls': {
      const dir = normalize(ctx.cwd, args[0] ?? '.');
      const l = listDir(files, dir);
      if (!l.dirs.length && !l.files.length) return say(`ls: nothing at ${dir}`);
      return say(...l.dirs.map((d) => d + '/'), ...l.files.map((f) => f.path.split('/').pop()! + (f.lock ? '  [sealed]' : '')));
    }
    case 'cd': {
      const dir = normalize(ctx.cwd, args[0] ?? '/home');
      const l = listDir(files, dir);
      if (dir !== '/' && !l.dirs.length && !l.files.length) return say(`cd: no such directory: ${dir}`);
      res.cwd = dir; return res;
    }
    case 'cat': {
      const f = args[0] ? file(args[0]) : undefined;
      if (!f) return say('cat: no such file');
      if (f.lock && !has(state, f.lock.fact)) return say('cat: sealed. Try: decrypt <file> <key>');
      if (f.kind !== 'text') return say(`cat: ${f.kind} file. Open it in Commonwealth Explorer.`);
      return say(...f.content.split('\n'));
    }
    case 'ping': {
      if (!(arg in HOSTS)) return say(`ping: ${arg || '(none)'}: no such node`);
      if (arg === 'agartha.deep') res.facts.push('cmd:ping-deep');
      return say(`PING ${arg} (virtual)`, ...[0, 1, 2].map((i) => `reply ${i + 1}: ${HOSTS[arg] + i} ms`), arg === 'agartha.deep' ? 'The relay is awake. It will accept a connection.' : 'ok');
    }
    case 'traceroute': {
      if (!(arg in HOSTS)) return say('traceroute: unknown node');
      if (arg === 'bellweather') { res.facts.push('cmd:trace-bellweather'); return say('1  your-terminal', '2  relay.aurelion', '3  a wall painted to look like distance', '4  bellweather (inside the wall)', 'Read its records at logos://bellweather'); }
      return say('1  your-terminal', '2  relay.aurelion', arg === 'saturn' ? '3  * * * (sealed)' : `3  ${arg}`);
    }
    case 'filter': {
      const f = args[0] ? file(args[0]) ?? files.find((x) => x.path === `/net/${args[0]}`) : undefined;
      if (f?.path !== '/net/last-broadcast.sig') return say(f ? 'filter: nothing to separate' : 'filter <file>');
      res.facts.push('cmd:filter-broadcast');
      return say('layer 1: one voice, thin and hoarse, 11 seconds', 'layer 2: a pulse beneath it: ··· ··· (too regular to be static)', 'layer 2, translated: WE HEAR YOUR CROWN.', 'Sender: not shown by either layer.');
    }
    case 'connect': {
      if (arg !== 'agartha.deep') return say(arg ? `connect: ${arg} does not take connections` : 'connect <host>');
      if (!has(state, 'cmd:ping-deep')) return say('connect: no answer. Old relays expect a ping first.');
      res.facts.push('agartha-connected');
      return say('Connected. One held bundle. Read it at logos://agartha/relay');
    }
    case 'scan': {
      if (arg !== 'saturn') return say('scan <node>   (nodes: saturn)');
      if (!has(state, 'saturn-open')) return say('scan: the Saturnian node is sealed.');
      res.facts.push('cmd:scan-saturn');
      return say('Scanning...', 'faces reported: 6', 'interior ports: 1 (unlisted)', 'registry gap after entry 6: supervisory interface, removed');
    }
    case 'query': {
      const word = args.join(' ').toLowerCase();
      if (!word) return say('query <word>');
      const found = files.filter((f) => f.kind === 'text' && !f.lock && f.content.toLowerCase().includes(word));
      return say(...(found.length ? found.map((f) => f.path) : ['no records']));
    }
    case 'verify': {
      const f = args[0] ? file(args[0]) ?? files.find((x) => x.path === `/net/${args[0]}`) : undefined;
      if (!f) return say('verify <file>');
      const bad = f.content.split('\n').filter((l) => /^\d\d /.test(l)).filter((l) => {
        const [message, sum] = l.slice(3).split('|');
        return checksum(message) !== Number(sum);
      });
      if (!f.content.includes('|')) return say('verify: this file carries no checksums');
      if (bad.length) res.facts.push('solved:tamper');
      return say(...(bad.length ? ['CHECKSUM MISMATCH:', ...bad, 'The line was changed after it was summed. Who changed it is not shown.'] : ['all lines agree']));
    }
    case 'decrypt': {
      const f = args[0] ? file(args[0]) : undefined;
      if (!f?.lock) return say('decrypt <sealed file> <key>');
      if ((args[1] ?? '').toUpperCase() !== f.lock.key) return say('decrypt: the seal holds.');
      res.facts.push(f.lock.fact);
      return say(...f.content.split('\n'));
    }
    case 'mount': {
      if (arg !== 'seventh') return say('mount <name>');
      if (!has(state, 'ch11')) return say('mount: no interface of that name is registered.');
      res.facts.push('cmd:mount-seventh');
      return say('Registry entry 7 restored: independent supervision.', 'It commands nothing. It may ask.', 'When you are ready: logos://commonwealth/seventh');
    }
    case 'open': {
      if (!APPS.includes(arg)) return say(`open: applications: ${APPS.join(' ')}`);
      res.open = arg; return say(`Opening ${arg}...`);
    }
    case 'hint': return say('The Chronicle application shows your objectives and a hint for each.');
    case 'sudo': case 'rm': case 'bash': case 'sh': return say(`${cmd}: this shell exists only inside the game. Nothing on your computer can be changed from here.`);
    default: return say(`${cmd}: command not found. Type help.`);
  }
}
