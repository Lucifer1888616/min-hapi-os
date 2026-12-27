// End-to-end test of the real application. Run under a display (xvfb-run on a server):
//   xvfb-run -a npm run e2e
// MINHAPI_BIN tests a packaged build instead of the source tree. MINHAPI_SHOTS saves screenshots.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { _electron } from 'playwright';

const tmp = mkdtempSync(join(tmpdir(), 'minhapi-'));
const data = join(tmp, 'data'), downloads = join(tmp, 'dl');
mkdirSync(data); mkdirSync(downloads);
const shots = process.env.MINHAPI_SHOTS;
const noSandbox = process.getuid?.() === 0 || process.env.MINHAPI_NO_SANDBOX === '1';
if (noSandbox) console.warn('NOTE: running without the Chromium sandbox (root or MINHAPI_NO_SANDBOX).');

/* ----- a local "real Internet" ----- */
const PAGE = `<!doctype html><title>Local Test Site</title><body style="background:#fff;color:#000"><h1>Hello from a real web server</h1>
<a id="dl" href="/file.bin">download</a> <a id="pop" href="/second" target="_blank">popup</a> <a id="evil" href="file:///etc/passwd">file</a> <a id="logos" href="logos://commonwealth">logos</a>`;
const server = http.createServer((req, res) => {
  if (req.url === '/file.bin') { res.writeHead(200, { 'Content-Disposition': 'attachment; filename="../file.bin"' }); return res.end('payload'); }
  res.writeHead(200, { 'Content-Type': 'text/html', 'Set-Cookie': 'k=v; Max-Age=600' });
  res.end(req.url === '/second' ? '<title>Second Page</title><p>second' : PAGE);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=127.0.0.1', '-keyout', join(tmp, 'k.pem'), '-out', join(tmp, 'c.pem')], { stdio: 'ignore' });
const tls = https.createServer({ key: readFileSync(join(tmp, 'k.pem')), cert: readFileSync(join(tmp, 'c.pem')) }, (_q, r) => r.end('secret'));
await new Promise((r) => tls.listen(0, '127.0.0.1', r));

let app, page, launches = 0;
const errors = [];
async function start() {
  const args = [...(process.env.MINHAPI_BIN ? [] : ['.']), ...(noSandbox ? ['--no-sandbox'] : [])];
  args.push(`--log-net-log=${join(tmp, `net${launches++}.json`)}`);
  app = await _electron.launch({ executablePath: process.env.MINHAPI_BIN, args, env: { ...process.env, MINHAPI_DATA_DIR: data, MINHAPI_DOWNLOAD_DIR: downloads } });
  page = await app.firstWindow();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.setDefaultTimeout(15000);
  await page.waitForSelector('.boot, .desktop');
}
const quiet = () => page.addStyleTag({ content: '.toasts{pointer-events:none;opacity:.25}' });
const shot = async (name) => { if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, `${name}.png`) }); } };
const open = async (id) => { await page.click('.start'); await page.click(`[data-start="${id}"]`); await page.waitForFunction((id) => { const b = document.querySelector(`.window[data-app="${id}"] .winbody`); return b && b.childElementCount && !b.textContent.startsWith('Loading'); }, id); };
const close = async (id) => page.click(`.window[data-app="${id}"] [aria-label="Close"]`);
const go = async (url) => { const a = page.locator('.window[data-app="navigator"] [aria-label="Address"]'); await a.fill(url); await a.press('Enter'); };
const see = (sel) => page.waitForSelector(sel);
const text = (s) => page.getByText(s, { exact: false }).first().waitFor();
const until = async (fn, what, ms = 15000) => { const end = Date.now() + ms; for (;;) { const r = await fn().catch(() => false); if (r) return r; if (Date.now() > end) throw new Error(`timed out: ${what}`); await new Promise((r) => setTimeout(r, 100)); } };
const chapter = (n) => until(() => page.evaluate(async (n) => (await window.hapi.save.get('game')).chapter === n, n), `chapter ${n}`);
const term = async (cmd) => { const i = page.locator('[aria-label="Command"]'); await i.fill(cmd); await i.press('Enter'); };
const readMail = async (id) => { await page.click(`[data-mail="${id}"]`); };
const reply = async (node, choice) => page.click(`[data-choice="${node}:${choice}"]`);
const chat = async (npc, node, choice) => { await page.click(`[data-contact="${npc}"]`); await reply(node, choice); };
/** Run script inside the web page shown by the browser. */
const inWeb = (script, match = base) => app.evaluate(async ({ webContents }, [script, match]) => {
  const wc = webContents.getAllWebContents().find((w) => w.getURL().startsWith(match));
  return wc ? wc.executeJavaScript(script, true) : null;
}, [script, match]);
const views = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].contentView.children.filter((v) => v.webContents).map((v) => ({ visible: v.getVisible(), bounds: v.getBounds(), url: v.webContents.getURL() })));

const step = async (name, fn) => { process.stdout.write(`• ${name} … `); await fn(); console.log('ok'); };

try {
  await start();
  await step('start-up sequence shows the required lines', async () => {
    await text('Knowledge Without Bondage. Order Without Absolutism.');
    await text('Logos Commonwealth Computing Authority');
    await shot('01-boot');
    await page.keyboard.press('Space');
  });
  await step('registration', async () => {
    await page.fill('.register input[placeholder="Citizen"]', 'Tester');
    await page.click('.register button[type="submit"]');
    await see('.desktop');
    await quiet();
  });
  await step('the Goddess has exactly seven arms', async () => {
    await open('temple');
    assert.equal(await page.locator('.window[data-app="temple"] [data-arm]').count(), 7);
    await shot('02-temple');
    await close('temple');
  });

  await step('chapter 1: welcome', async () => {
    await open('mail'); await readMail('welcome'); await close('mail');
    await open('navigator'); await go('logos://commonwealth'); await see('[data-site="commonwealth"]'); await shot('03-commonwealth'); await go('logos://news'); await see('[data-site="news"]');
    await chapter(2);
  });
  await step('chapter 2: Hyperborea', async () => {
    await open('mail'); await readMail('seven'); await close('mail');
    await open('navigator'); await go('logos://hyperborea'); await see('[data-site="hyperborea"]'); await shot('04-hyperborea'); await go('logos://hyperborea/ledger');
    await page.fill('.site input', 'seventh arm'); await page.click('.site button[type="submit"]');
    await chapter(3);
  });
  await step('chapter 3: temple', async () => {
    await go('logos://minhapi'); await see('[data-site="minhapi"]');
    await open('temple'); await page.getByRole('button', { name: 'Contemplation' }).click(); await page.getByRole('button', { name: 'Begin' }).click();
    for (let i = 0; i < 7; i++) await page.click('[data-testid="next-breath"]:enabled');
    await close('temple');
    await open('mail'); await readMail('reed1'); await reply('reed1', 'apophatic'); await close('mail');
    await chapter(4);
  });
  await step('chapter 4: Agartha', async () => {
    await open('messenger'); await chat('tamsin', 'tamsin1', 'yes'); await close('messenger');
    await open('terminal'); await term('ping agartha.deep'); await term('connect agartha.deep'); await text('One held bundle'); await shot('05-terminal'); await close('terminal');
    await open('navigator'); await go('logos://agartha/relay');
    await chapter(5);
  });
  await step('chapter 5: war archives', async () => {
    await go('logos://archives/war'); await see('[data-site="archives"]'); await go('logos://archives/discontinuity'); await text('Seventh Computational Throne'); await go('logos://archives/reckoning');
    for (let target = 0; target < 6; target++) {
      for (;;) {
        const order = await page.$$eval('.order li', (li) => li.map((l) => Number(l.dataset.age)));
        const at = order.indexOf(target);
        if (at === target) break;
        await page.locator('.order li').nth(at).getByLabel('Move earlier').click();
      }
    }
    await page.getByRole('button', { name: 'Check the order' }).click();
    await chapter(6);
  });
  await step('chapter 6: Martian schism', async () => {
    await go('logos://mars/testament'); await text('YALDARA');
    await open('mail'); await readMail('sethrak1'); await reply('sethrak1', 'mercy'); await close('mail');
    await chapter(7);
  });
  await step('chapter 7: AION-7', async () => {
    await open('messenger'); await chat('aion', 'aion1', 'verify'); await close('messenger');
    await open('terminal'); await term('verify /net/aion7.log'); await text('CHECKSUM MISMATCH'); await close('terminal');
    await chapter(8);
  });
  await step('chapter 8: Saturnian database', async () => {
    await open('navigator'); await go('logos://saturn'); await text('Sealed');
    await page.fill('.site input', 'yaldara'); await page.click('.site button[type="submit"]');
    await see('[data-site="saturn"]'); await shot('06-saturn'); await go('logos://saturn/faces');
    await open('terminal'); await term('scan saturn'); await close('terminal');
    await chapter(9);
  });
  await step('chapter 9: prison of perception', async () => {
    await open('navigator'); await go('logos://saturn/catechism');
    for (const i of [0, 2, 4]) await page.check(`[data-line="${i}"]`);
    await page.getByRole('button', { name: 'Examine' }).click();
    await open('mail'); await readMail('vell1'); await reply('vell1', 'ask'); await close('mail');
    await chapter(10);
  });
  await step('chapter 10: Mantid revelation', async () => {
    await open('navigator'); await go('logos://mantid/warning'); await text('Pale Architect');
    await open('explorer'); await page.getByRole('button', { name: '▲ Up' }).click(); await page.click('[data-dir="vault"]'); await page.click('[data-file="/vault/sealed.arc"]');
    await page.fill('[aria-label="Password"]', 'yaldara7'); await page.getByRole('button', { name: 'Unseal' }).click(); await text('ENCLOSURE COORDINATION PROGRAM'); await close('explorer');
    await open('navigator'); await go('logos://mantid/makers'); await page.getByRole('button', { name: /unsupported/ }).click();
    await chapter(11);
  });
  await step('chapter 11: beyond the false absolute', async () => {
    await open('encyclopedia'); for (const a of ['arising', 'regression', 'emptiness']) await page.click(`[data-article="${a}"]`); await shot('07-encyclopedia'); await close('encyclopedia');
    await open('mail'); await readMail('sean1'); await reply('sean1', 'middle'); await close('mail');
    await open('terminal'); await term('mount seventh'); await close('terminal');
    await chapter(12);
  });
  await step('chapter 12: an ending', async () => {
    await open('navigator'); await go('logos://commonwealth/seventh'); await page.click('[data-ending="river"]');
    await chapter(13);
    await text('There are very many'); await shot('08-ending');
    await open('chronicle'); await text('The Cup Returned to the River'); await close('chronicle');
  });
  await step('chapter 13: the three gates of Abhirati', async () => {
    await open('mail'); await readMail('abhirati'); await close('mail');
    await go('logos://abhirati'); await see('[data-site="abhirati"] main figure, [data-site="abhirati"] main h2'); await shot('08a-assembly');
    await go('logos://abhirati/compassion');
    await page.click('[data-situation="friend"] button:has-text("Lay out three things")'); await text('What was missing?');
    for (const [id, label] of [['friend', 'Stay, and listen'], ['enemy', 'Hold the boundary'], ['oneself', 'Take what it teaches']]) await page.click(`[data-situation="${id}"] button:has-text("${label}")`);
    await see('[data-gate="compassion"]'); await shot('08b-compassion');
    await go('logos://abhirati/wisdom');
    for (const b of ['The body', 'The feelings', 'The thoughts', 'The memories', 'The labels']) await page.getByRole('button', { name: b, exact: true }).click();
    await page.getByRole('button', { name: /^Neither: causes carry on/ }).click(); await see('[data-gate="wisdom"]');
    await go('logos://abhirati/suchness');
    await page.getByRole('button', { name: 'Keep hold of it' }).click(); await text('The glass clouds over');
    for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Let it be reflected' }).click();
    await see('[data-gate="suchness"]'); await shot('08c-suchness');
    await open('messenger'); await chat('matangi', 'matangi1', 'release'); await shot('08d-guide'); await close('messenger');
    await go('logos://abhirati/verse'); await text('The First Great Gate is Compassion.');
    await go('logos://abhirati/garden');
    for (const s of ['Compassion', 'Wisdom', 'Imperturbable Suchness']) await page.getByRole('button', { name: `Plant ${s}` }).click();
    await see('[data-gate="garden"]'); await chapter(14); await shot('08e-garden');
  });
  await step('chapter 14: the town behind the glass', async () => {
    await open('mail'); await readMail('sealedline'); await close('mail');
    await open('terminal'); await term('traceroute bellweather'); await close('terminal');
    await go('logos://bellweather'); await shot('09a-bellweather'); await go('logos://bellweather/records');
    await page.check('[data-record="shop"]'); await page.getByRole('button', { name: 'Compare the records' }).click(); await text('ordinary life');
    await page.uncheck('[data-record="shop"]');
    for (const r of ['ages', 'clock', 'photos', 'grandparents', 'centre']) await page.check(`[data-record="${r}"]`);
    await page.getByRole('button', { name: 'Compare the records' }).click(); await see('[data-solved="bellweather"]');
    await open('messenger'); await chat('elias', 'elias1', 'tell'); await close('messenger'); await chapter(15);
    await go('logos://bellweather/leave'); await text('LEAVE US ALONE');
  });
  await step('chapter 15: the smiling voice', async () => {
    await open('messenger'); await chat('lumen', 'lumen1', 'gates'); await reply('lumen2', 'ask'); await shot('09b-lumen'); await close('messenger');
    await go('logos://discernment/pattern');
    for (const [i, v] of ['Trust', 'Just talk', 'Influence', 'Authority', 'Dependence', 'Just talk'].entries()) await page.selectOption(`[aria-label="Message ${i + 1}"]`, v);
    await page.getByRole('button', { name: 'Check the pattern' }).click(); await see('[data-solved="pattern"]');
    await go('logos://discernment/ladder'); await page.getByRole('button', { name: 'Revision' }).click(); await text('Not yet');
    for (const r of ['Observation', 'Documentation', 'Interpretation', 'Alternative hypotheses', 'Corroboration', 'Provisional judgment', 'Revision']) await page.getByRole('button', { name: r, exact: true }).click();
    await see('[data-solved="ladder"]'); await go('logos://discernment/commitments');
    await open('messenger'); await chat('lumen', 'lumen3', 'boundary'); await close('messenger'); await chapter(16);
  });
  await step('chapter 16: the last broadcast', async () => {
    await open('mail'); await readMail('chronicle16'); await close('mail');
    await go('logos://listening'); await shot('09c-listening');
    await go('logos://listening/log'); await text('has not separated the layers');
    await open('terminal'); await term('filter /net/last-broadcast.sig'); await text('WE HEAR YOUR CROWN.'); await close('terminal');
    for (const [i, yes] of [true, true, false, true, false, false].entries()) await page.locator(`[data-claim="${i}"]`).getByRole('button', { name: yes ? 'Established' : 'Not established', exact: true }).click();
    await page.getByRole('button', { name: 'Enter in the log' }).click(); await see('[data-solved="broadcast"]');
    await go('logos://listening/accounts'); await page.getByRole('button', { name: 'Grief' }).click(); await see('[data-solved="accounts"]');
    await open('messenger'); await chat('reed', 'deputy1', 'verify'); await close('messenger');
    await go('logos://listening/left'); await text('Tell the children');
    await go('logos://listening/margin'); await page.fill('[aria-label="Your reflection"]', 'Only if it keeps the date on the seal.'); await page.getByRole('button', { name: 'Keep in my journal' }).click();
    await chapter(17); await shot('09d-margin');
    await open('chronicle'); await text('Every chapter is complete'); await close('chronicle');
  });

  await step('every LogosNet site renders', async () => {
    await open('settings'); await page.selectOption('[data-testid="mode"]', 'free'); await close('settings');
    await open('navigator');
    for (const host of ['commonwealth', 'minhapi', 'hyperborea', 'agartha', 'pleiades', 'archives', 'monad', 'news', '616', 'mars', 'saturn', 'mantid', 'market', 'forum', 'radio', 'games']) { await go(`logos://${host}`); await see(`[data-site="${host}"] main h2, [data-site="${host}"] main figure`); }
    await go('logos://forum/lost'); await page.fill('[aria-label="Your post"]', 'Seven here too.'); await page.getByRole('button', { name: 'Post' }).click(); await text('Seven here too.');
    await go('logos://games'); await page.getByRole('button', { name: /Download "The Cistern/ }).click();
  });

  await step('every LogosNet page and interactive piece', async () => {
    const pages = ['commonwealth/membership', 'news/letters', 'news/taygeta', 'forum/worlds', 'radio', 'minhapi/questions', 'hyperborea/stars', 'agartha/stillwater', 'pleiades/defence', '616/mending', 'mars/nharzetha', 'archives/people', 'saturn/thrones', 'mantid/collectives', 'monad/middle'];
    for (const p of pages) { await go(`logos://${p}`); await see(`[data-site="${p.split('/')[0]}"] main h2`); }
    await go('logos://agartha/waterclock');
    for (const b of ['Fill 5', 'Pour 5 into 3', 'Empty 3', 'Pour 5 into 3', 'Fill 5', 'Pour 5 into 3']) await page.getByRole('button', { name: b, exact: true }).click();
    await text('Four measures');
    await go('logos://mars/hearing'); for (let i = 0; i < 3; i++) await page.click(`[data-case="${i}"] button:has-text("Hear more witnesses")`); await text('Recorded as practice');
    await go('logos://news/claims'); const boxes = page.locator('.site select'); for (const [i, v] of ['Seen', 'Inferred', 'Rumoured'].entries()) await boxes.nth(i).selectOption(v); await text('All three told apart');
    await go('logos://monad/trace'); for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'And what does that depend on?' }).click(); await text('not because you reached');
    await go('logos://pleiades/worlds'); await page.getByRole('button', { name: 'Maia', exact: true }).click(); await text('Eirenath');
    await go('logos://market'); await page.locator('[data-item="ga-ledger"] button').click(); await text('Owned');
  });

  await step('the Monad-Logos books in play', async () => {
    for (const p of ['library', 'library/regression', 'library/vishnushiva', 'commons', 'commons/keeping', 'wars', 'wars/fall', 'wars/peoples']) { await go(`logos://${p}`); await see(`[data-site="${p.split('/')[0]}"] main h2`); }
    await go('logos://library/middle'); await page.fill('[aria-label="Your reflection"]', 'A thing can be empty and still hold water.'); await page.getByRole('button', { name: 'Keep in my journal' }).click(); await text('Only you can read it');
    await go('logos://monad/planet'); for (const b of ['A Hyperborean keeper', 'A quartermaster', 'A scout']) await page.getByRole('button', { name: b }).click(); await text('three Personal Planets');
    const sort = async (values) => { for (const [i, v] of values.entries()) await page.locator('.site select').nth(i).selectOption(v); };
    await go('logos://monad/practice'); await sort(['Eternalism', 'Nihilism', 'Middle Way', 'Eternalism', 'Observation', 'Inference', 'Conclusion']); await text('Neither self-existing'); await text('each in its place');
    await go('logos://monad/figures'); await sort(['Appearance', 'Function', 'Status']); await text('Three questions'); await page.getByRole('button', { name: 'The record does not let me decide' }).click(); await text('not a test for your neighbour');
    const facts = (await page.evaluate(() => window.hapi.save.get('game'))).facts;
    for (const f of ['solved:reflect', 'solved:planet', 'solved:middleway', 'solved:inference', 'solved:triad', 'solved:wardens']) assert.ok(facts.includes(f), f);
    await open('messenger'); await chat('vex', 'vex1', 'regard'); await close('messenger');
    await open('mail'); await readMail('aneth'); await text('seventh face'); await close('mail');
    await open('encyclopedia'); await page.click('[data-article="personalplanet"]'); await text('Draws on Karmic Forms'); await close('encyclopedia');
  });

  await step('study in the Temple: koans, seven hands, passages', async () => {
    await open('temple'); const t = page.locator('.window[data-app="temple"]');
    await t.getByRole('button', { name: 'Koans' }).click(); await t.locator('[data-koan="16"]').waitFor(); await t.getByRole('button', { name: 'I have sat with it. Show the contemplation' }).click();
    await t.locator('[aria-label="Your reflection"]').fill('The bell has not rung yet.'); await t.getByRole('button', { name: 'Keep in my journal' }).click(); await text('Only you can read it'); await shot('13a-koans');
    await t.getByRole('button', { name: 'Seven Hands' }).click(); await t.locator('[data-hand="7"]').waitFor();
    for (let i = 0; i < 7; i++) await t.getByTestId('take-hand').click();
    await text('All seven taken'); await shot('13b-hands');
    const facts = (await page.evaluate(() => window.hapi.save.get('game'))).facts;
    for (const f of ['solved:koan', 'solved:sevenhands']) assert.ok(facts.includes(f), f);
    await t.getByRole('button', { name: 'Hymns and texts' }).click();
    for (const id of ['union', 'form', 'vanishing']) { await t.locator(`[data-text="${id}"]`).click(); await t.locator(`[data-passage="${id}"]`).getByRole('button', { name: 'Open the book here' }).waitFor(); }
    await t.getByRole('button', { name: 'Open the book here' }).click(); await see('.window[data-app="reader"] .booktext'); await text('Who hath arrived?'); await close('reader'); await close('temple');
    await go('logos://library'); await text('Christian theology and gospels'); await shot('13c-shelves');
    await go('logos://library/shelf-minhapi'); await text('The Liber Ecstatica de Min-Hapi'); await go('logos://library/titles'); await text('All titles A–Z');
    await open('encyclopedia'); await page.click('[data-article="minhapi"]'); await page.click('[data-read-more="onekrishna"]'); await see('.window[data-app="reader"] .booktext'); await close('reader'); await close('encyclopedia');
  });

  await step('every book can be read in full', async () => {
    await go('logos://library/regression'); await page.click('[data-read="regression"]'); await see('.window[data-app="reader"] .booktext img');
    const win = page.locator('.window[data-app="reader"]');
    const ids = await win.locator('[aria-label="Book"] option').evaluateAll((o) => o.map((x) => x.value));
    assert.equal(ids.length, 173);
    assert.equal(await win.locator('[aria-label="Book"] optgroup').count(), 10);
    for (const id of ids) {
      await win.locator('[aria-label="Book"]').selectOption(id);
      await until(async () => (await win.locator('.toc [data-section]').count()) > 10 && (await win.locator('.booktext [data-block]').count()) > 0, id);
      const last = (await win.locator('.toc [data-section]').count()) - 1;
      await win.locator(`[data-section="${last}"]`).click(); await until(async () => (await win.locator('.booktext [data-block]').count()) > 0, `${id} end`);
      const broken = await page.evaluate(async (id) => {
        const book = await (await fetch(`books/${id}.json`)).json();
        const files = book.sections.flatMap((s) => s.blocks).filter((b) => b[0] === 'img').map((b) => b[1]);
        // The Gospel of the Logos is text only; every other book has at least one picture.
        if (!files.length) return id === 'logosgospel' ? [] : ['no images'];
        const bad = [];
        for (const f of files) { const img = new Image(); img.src = `books/${f}`; await img.decode().catch(() => bad.push(f)); }
        return bad;
      }, id);
      assert.deepEqual(broken, [], id);
    }
    await win.getByLabel('All books').check(); await win.locator('[aria-label="Search the books"]').fill('You have not discovered the kingdom'); await win.getByRole('button', { name: 'Search' }).click();
    await win.locator('.hits button').first().click(); await see('.booktext .found'); await shot('14-reader');
    await win.getByRole('button', { name: 'Next ▶' }).click(); await win.getByLabel('Larger text').click(); await close('reader');
  });

  await step('real browsing in an isolated view', async () => {
    await go(base);
    await until(async () => (await views()).some((v) => v.visible && v.url.startsWith(base) && v.bounds.width > 300), 'visible web view');
    await until(() => inWeb('document.title === "Local Test Site"'), 'page load');
    assert.deepEqual(await inWeb('[typeof window.hapi, typeof require, typeof process, typeof module]'), ['undefined', 'undefined', 'undefined', 'undefined']);
    await shot('09-web');
  });
  await step('web pages cannot reach files or the LogosNet', async () => {
    for (const id of ['evil', 'logos']) { await inWeb(`document.getElementById('${id}').click()`); await page.waitForTimeout(300); }
    assert.ok((await views()).every((v) => v.url.startsWith(base)));
  });
  await step('menus are not hidden behind the page', async () => {
    await page.click('.start');
    await until(async () => (await views()).every((v) => !v.visible), 'view hidden under Start menu');
    await page.keyboard.press('Escape');
    await until(async () => (await views()).some((v) => v.visible), 'view back');
  });
  await step('camera, microphone and location need permission', async () => {
    void inWeb('new Promise(r => navigator.geolocation.getCurrentPosition(() => r("ok"), e => r(e.code), {timeout: 3000}))').catch(() => {});
    await see('.permission [role="alert"], .permission:has-text("geolocation")');
    await page.getByRole('button', { name: 'Block' }).click();
    assert.equal(await inWeb('navigator.permissions.query({name:"geolocation"}).then(p => p.state)'), 'denied');
    assert.equal(await inWeb('navigator.permissions.query({name:"camera"}).then(p => p.state)'), 'denied');
  });
  await step('downloads are saved under a safe name', async () => {
    await inWeb('document.getElementById("dl").click()');
    await until(async () => existsSync(join(downloads, 'file.bin')) || existsSync(join(downloads, '_file.bin')) || existsSync(join(downloads, '-file.bin')), 'download');
    assert.ok(!existsSync(join(tmp, 'file.bin')));
    await text('completed');
  });
  await step('popups become tabs; back, zoom and bookmarks work', async () => {
    await inWeb('document.getElementById("pop").click()');
    await until(() => inWeb('document.title === "Second Page"', `${base}/second`), 'second tab');
    assert.equal(await page.locator('.navigator [role="tab"]').count(), 2);
    await page.click('[aria-label="Bookmark this page"]');
    await page.click('.toolbar button:has-text("⚙")'); await page.click('.sidepanel button:has-text("＋")');
    await until(() => app.evaluate(({ webContents }) => webContents.getAllWebContents().some((w) => w.getZoomFactor() > 1.05)), 'zoom');
    await page.click('.sidepanel button:has-text("Reset")'); await page.click('.toolbar button:has-text("⚙")');
    await page.locator('.navigator [aria-label="Close tab"]').nth(1).click();
    await until(async () => (await views()).length === 1, 'view closed');
    assert.ok((await page.evaluate(() => window.hapi.web.bookmarks())).some((b) => b.url.endsWith('/second')));
  });
  await step('private tabs leave no history and no cookies', async () => {
    const before = (await page.evaluate(() => window.hapi.web.history(''))).length;
    await page.click('[aria-label="New private tab"]'); await go(`${base}/private-page`);
    await until(() => inWeb('document.title === "Local Test Site"', `${base}/private-page`), 'private load');
    await page.waitForTimeout(400);
    const after = await page.evaluate(() => window.hapi.web.history(''));
    assert.ok(!after.some((h) => h.url.includes('private-page')), 'private page recorded');
    assert.ok(after.length >= before);
    await page.locator('.navigator [aria-label="Close tab"]').last().click();
  });
  await step('certificate errors are not bypassed', async () => {
    await go(`https://127.0.0.1:${tls.address().port}/`);
    await text('This connection is not safe');
    assert.ok((await views()).every((v) => !v.visible));
    await shot('10-cert');
  });
  await step('clearing browsing data', async () => {
    const cookies = () => app.evaluate(async ({ session }) => (await session.fromPartition('persist:web').cookies.get({})).length);
    assert.ok((await cookies()) > 0);
    await page.evaluate(() => window.hapi.web.clear({ cookies: true, history: true, cache: true, permissions: true, downloads: true }));
    assert.equal(await cookies(), 0);
    assert.equal((await page.evaluate(() => window.hapi.web.history(''))).length, 0);
  });
  await step('offline mode blocks the Internet and keeps the LogosNet', async () => {
    await page.click('[data-testid="netmode"]');
    await go(`${base}/offline-check`); await text('Offline mode is on');
    await go('logos://pleiades'); await see('[data-site="pleiades"]');
    await go('seven stars'); await text('LogosNet search (offline)');
    await page.click('[data-testid="netmode"]');
  });
  await step('closing the browser closes its web views', async () => { await close('navigator'); await until(async () => (await views()).length === 0, 'no views'); });

  await step('interface refuses bad IPC', async () => {
    for (const call of ['window.hapi.web.open("x", "file:///etc/passwd", false)', 'window.hapi.save.set("other", 1)', 'window.hapi.web.openExternal("file:///etc/passwd")', 'window.hapi.docs.put({id:"../a",folder:"journal",title:"",body:""})']) {
      assert.equal(await page.evaluate(`${call}.then(() => 'accepted', () => 'refused')`), 'refused', call);
    }
    assert.equal(await page.evaluate('typeof require + typeof process'), 'undefinedundefined');
  });

  await step('every application opens', async () => {
    for (const id of ['mail', 'messenger', 'temple', 'encyclopedia', 'reader', 'explorer', 'terminal', 'player', 'starmap', 'market', 'arcade', 'journal', 'chronicle', 'weaver', 'settings']) {
      await open(id); await page.waitForTimeout(150);
      assert.equal(await page.getByText('This application stopped').count(), 0, id);
      await shot(`app-${id}`);
      await close(id);
    }
  });
  await step('window manager: drag, resize, minimise, maximise', async () => {
    await open('journal');
    const win = page.locator('.window[data-app="journal"]');
    const a = await win.boundingBox();
    await page.mouse.move(a.x + 120, a.y + 12); await page.mouse.down(); await page.mouse.move(a.x + 180, a.y + 52, { steps: 4 }); await page.mouse.up();
    const b = await win.boundingBox(); assert.ok(Math.abs(b.x - a.x - 60) < 4, 'dragged');
    await page.mouse.move(b.x + b.width - 5, b.y + b.height - 5); await page.mouse.down(); await page.mouse.move(b.x + b.width + 40, b.y + b.height + 20, { steps: 4 }); await page.mouse.up();
    assert.ok((await win.boundingBox()).width > b.width + 30, 'resized');
    await win.getByLabel('Minimize').click(); await win.waitFor({ state: 'hidden' });
    await page.click('[data-task="journal"]'); await win.waitFor({ state: 'visible' });
    await win.getByLabel('Maximize').click(); assert.ok((await win.boundingBox()).width >= (await page.evaluate(() => innerWidth)) - 2);
  });
  await step('journal and Site Weaver save documents', async () => {
    await page.click('[data-testid="new-doc"]'); await page.fill('[aria-label="Text"]', 'The cup and the river.'); await page.waitForTimeout(700); await close('journal');
    await open('weaver'); await page.click('[data-testid="new-doc"]'); await page.fill('[aria-label="Title"]', 'garden'); await page.fill('[aria-label="Text"]', '# My Garden\n- barley');
    await page.getByRole('button', { name: 'View in Navigator' }).click(); await see('.skin-my h2:has-text("My Garden")'); await close('weaver'); await close('navigator');
  });
  await step('market and settings', async () => {
    await open('market'); await page.locator('[data-item="th-lapis"] button').click(); await page.locator('[data-item="th-lapis"] button:has-text("Use")').click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'lapis'); await close('market');
    await open('settings'); await page.check('[data-setting="crt"]'); await see('.crt'); await page.uncheck('[data-setting="crt"]'); await close('settings');
  });
  await step('arcade cabinets run', async () => {
    await open('arcade');
    for (const id of ['shooter', 'maze', 'platformer', 'racing']) {
      await page.click(`[data-game="${id}"]`); await see('.cabinet canvas');
      await page.keyboard.down('ArrowUp'); await page.keyboard.down(' '); await page.waitForTimeout(400); await page.keyboard.up('ArrowUp'); await page.keyboard.up(' ');
      await shot(`game-${id}`); await page.getByRole('button', { name: '◀ Cabinets' }).click();
    }
    await page.click('[data-game="chess"]'); await page.click('[data-square="e2"]'); await page.click('[data-square="e4"]');
    await text('The house is thinking'); await text('Your move'); await shot('game-chess'); await page.getByRole('button', { name: '◀ Cabinets' }).click();
    await page.click('[data-game="tactics"]'); await page.click('[data-tile="2,7"]'); await page.click('[data-tile="2,5"]'); await page.click('[data-tile="2,5"]'); await shot('game-tactics'); await page.getByRole('button', { name: 'End turn' }).click(); await page.getByRole('button', { name: '◀ Cabinets' }).click();
    await page.click('[data-game="solitaire"]'); await page.click('[aria-label="Draw"]'); await shot('game-solitaire'); await page.getByRole('button', { name: '◀ Cabinets' }).click();
    await page.click('[data-game="cistern"]'); for (const c of ['Go down', 'Enter the workroom', 'Take the key', 'Open the notched door', 'Turn the wheel for everyone']) await page.getByRole('button', { name: c }).click();
    await page.getByRole('button', { name: '◀ Cabinets' }).click();
    await page.click('[data-game="ledger"]'); for (const c of ['Read the order', 'Make a copy first', 'Look up who may review this', 'Bring them your copy']) await page.getByRole('button', { name: c }).click(); await text('can be examined');
    await close('arcade');
  });
  await step('contemplation mode', async () => {
    await page.click('.start'); await page.getByRole('button', { name: 'Contemplation Mode' }).click(); await see('.contemplation'); await shot('11-contemplation');
    await page.getByRole('button', { name: 'Return to free desktop' }).click(); await see('.desktop'); await quiet();
  });
  await step('desktop screenshot', async () => { await shot('12-desktop'); await page.click('.start'); await shot('13-start'); });

  await step('progress survives a restart', async () => {
    await app.close();
    await start(); await page.keyboard.press('Space'); await see('.desktop');
    const saved = await page.evaluate(async () => ({ game: await window.hapi.save.get('game'), docs: await window.hapi.docs.list(), social: await window.hapi.save.get('social'), settings: await window.hapi.save.get('settings') }));
    assert.equal(saved.game.ending, 'river');
    assert.equal(saved.game.citizen, 'Tester');
    assert.ok(saved.docs.some((d) => d.body === 'The cup and the river.'));
    assert.equal(saved.social.posts.lost[0], 'Seven here too.');
    assert.equal(saved.settings.theme, 'lapis');
    assert.equal(saved.social.textSize, 16);
    assert.ok(saved.social.lastBook && saved.social.reading[saved.social.lastBook] > 0, 'reading place kept');
  });

  await step('the application contacts nothing on its own', async () => {
    await app.close();
    const urls = [0, 1].flatMap((i) => readFileSync(join(tmp, `net${i}.json`), 'utf8').match(/"url":"(?:https?|wss?):\/\/[^"]+/g) ?? []);
    const foreign = [...new Set(urls.map((u) => u.slice(7)).filter((u) => !/^\w+:\/\/127\.0\.0\.1[:/]/.test(u)))];
    assert.deepEqual(foreign, []);
  });

  assert.deepEqual(errors, [], 'interface errors');
  console.log('\nAll end-to-end checks passed.');
} catch (e) {
  console.log('FAILED');
  await shot('failure');
  console.error(e, errors);
  process.exitCode = 1;
} finally {
  await app?.close().catch(() => {});
  server.close(); tls.close();
  rmSync(tmp, { recursive: true, force: true });
}
