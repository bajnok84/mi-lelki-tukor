import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function recordPass(group, name, detail = '') {
  totalTests += 1;
  passedTests += 1;
  const suffix = detail ? ` (${detail})` : '';
  console.log(`[SIKERES] [${group}] ${name}${suffix}`);
}

function recordFail(group, name, err) {
  totalTests += 1;
  failedTests += 1;
  const msg = err instanceof Error ? err.message : String(err);
  console.error(`[HIBA] [${group}] ${name}: ${msg}`);
}

async function runTest(group, name, fn) {
  try {
    const detail = await fn();
    recordPass(group, name, typeof detail === 'string' ? detail : '');
  } catch (err) {
    recordFail(group, name, err);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Állítás sikertelen');
  }
}

function walkFiles(dir, predicate = () => true) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, predicate));
    } else if (entry.isFile() && predicate(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

function relPath(absPath) {
  return path.relative(ROOT_DIR, absPath).replace(/\\/g, '/');
}

function collectKeysRecursive(obj, prefix = '') {
  const keys = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return keys;
  }
  for (const k of Object.keys(obj).sort()) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    const val = obj[k];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      keys.push(...collectKeysRecursive(val, nextKey));
    } else {
      keys.push(nextKey);
    }
  }
  return keys;
}

// ============================================================================
// 1. CSOPORT — SZINTAXIS, MANIFEST ÉS TAB-MENTESSÉG
// ============================================================================
async function runGroup1() {
  const group = '1. csoport — Szintaxis & Manifest';

  await runTest(group, 'JS/MJS fájlok szintaxis-ellenőrzése (node --check)', () => {
    const jsFiles = [
      ...walkFiles(path.join(ROOT_DIR, 'public'), (f) => f.endsWith('.js')),
      ...walkFiles(path.join(ROOT_DIR, 'tests'), (f) => f.endsWith('.mjs'))
    ];
    assert(jsFiles.length > 0, 'Nem található ellenőrizhető .js/.mjs fájl.');
    for (const file of jsFiles) {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    }
    return `${jsFiles.length} fájl rendben`;
  });

  await runTest(group, 'backend/LelkiTukor_Backend.gs szintaxis-ellenőrzése', () => {
    const gsPath = path.join(ROOT_DIR, 'backend', 'LelkiTukor_Backend.gs');
    assert(fs.existsSync(gsPath), 'Hiányzik: backend/LelkiTukor_Backend.gs');
    const src = fs.readFileSync(gsPath, 'utf8');
    new vm.Script(src, { filename: 'LelkiTukor_Backend.gs' });
    return 'vm.Script szintaxis rendben';
  });

  await runTest(group, 'public/index.html <title> és beágyazott <script> ellenőrzése', () => {
    const htmlPath = path.join(ROOT_DIR, 'public', 'index.html');
    assert(fs.existsSync(htmlPath), 'Hiányzik: public/index.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert(
      html.includes('<title>MI - a lelki tükör</title>'),
      'Hiányzik a pontos <title>MI - a lelki tükör</title> elem.'
    );
    const scriptRegex = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
    let match;
    let checked = 0;
    while ((match = scriptRegex.exec(html)) !== null) {
      const attrs = match[1] || '';
      const body = match[2] || '';
      if (!body.trim()) continue;
      if (/type\s*=\s*["']application\/(ld\+json|json)["']/i.test(attrs)) continue;
      if (/type\s*=\s*["']module["']/i.test(attrs)) {
        execFileSync(process.execPath, ['--input-type=module', '--check'], {
          input: body,
          stdio: 'pipe'
        });
      } else {
        new vm.Script(body, { filename: 'index.html#inline-script' });
      }
      checked += 1;
    }
    return `${checked} beágyazott script ellenőrizve`;
  });

  await runTest(group, 'public/manifest.webmanifest JSON-validálás', () => {
    const manifestPath = path.join(ROOT_DIR, 'public', 'manifest.webmanifest');
    assert(fs.existsSync(manifestPath), 'Hiányzik: public/manifest.webmanifest');
    const raw = fs.readFileSync(manifestPath, 'utf8');
    assert(!raw.includes('\t'), 'A manifest.webmanifest TAB karaktert tartalmaz.');
    const parsed = JSON.parse(raw);
    assert(parsed.name === 'MI - a lelki tükör', `Hibás name: ${parsed.name}`);
    assert(parsed.short_name === 'MI', `Hibás short_name: ${parsed.short_name}`);
    assert(parsed.display === 'standalone', `Hibás display: ${parsed.display}`);
    return 'manifest.webmanifest érvényes';
  });

  await runTest(group, '.yml, .json, .webmanifest fájlok TAB-mentessége és rule-tests.tsv 5-oszlopos szerkezete', () => {
    const noTabFiles = walkFiles(ROOT_DIR, (f) => {
      const lower = f.toLowerCase();
      return lower.endsWith('.yml') || lower.endsWith('.yaml') || lower.endsWith('.json') || lower.endsWith('.webmanifest');
    });
    for (const file of noTabFiles) {
      const content = fs.readFileSync(file, 'utf8');
      assert(!content.includes('\t'), `TAB karakter található itt: ${relPath(file)}`);
    }

    const tsvPath = path.join(ROOT_DIR, 'rule-tests.tsv');
    assert(fs.existsSync(tsvPath), 'Hiányzik: rule-tests.tsv');
    const lines = fs.readFileSync(tsvPath, 'utf8').split(/\r?\n/).filter((l) => l.length > 0);
    assert(lines.length >= 2, 'A rule-tests.tsv nem tartalmaz elegendő sort.');
    for (let i = 0; i < lines.length; i += 1) {
      const cols = lines[i].split('\t');
      assert(cols.length === 5, `A rule-tests.tsv ${i + 1}. sora nem 5 oszlopos (${cols.length}).`);
      if (i > 0) {
        assert(cols[4] === 'SIKERES', `A rule-tests.tsv ${i + 1}. sorában angol/hibás státusz van: ${cols[4]}`);
      }
    }
    const hasMandatoryRow = lines.some((l) => l.startsWith('product_core_adapters_play_web_billing_dual_helper_0pii\t'));
    assert(hasMandatoryRow, 'Hiányzik a kötelező regressziós sor a rule-tests.tsv-ből.');

    const licensePath = path.join(ROOT_DIR, 'LICENSE');
    assert(fs.existsSync(licensePath), 'Hiányzik a repó gyökeréből a LICENSE fájl.');
    const licenseText = fs.readFileSync(licensePath, 'utf8');
    assert(licenseText.includes('MIT License'), 'A LICENSE fájl nem MIT licencet tartalmaz.');

    return `${noTabFiles.length} YAML/JSON/manifest TAB-mentes, ${lines.length} magyar TSV sor + MIT LICENSE rendben`;
  });
}

// ============================================================================
// 2. CSOPORT — 0-PII, TITOK, RT-19 & LEMON SQUEEZY SZKENNER
// ============================================================================
async function runGroup2() {
  const group = '2. csoport — 0-PII, Titok & RT-19 szkenner';

  await runTest(group, 'Teljes repó átvizsgálása tiltott titkokra, PII-re és tiltott csomagokra', () => {
    // Összefűzött minták az ön-találat elkerüléséhez
    const secretAndPiiLiterals = [
      { label: 'Google API kulcs', needle: 'AIza' + 'Sy' },
      { label: 'OpenRouter kulcs', needle: 'sk-or-' + 'v1-' },
      { label: 'GitHub PAT', needle: 'github_' + 'pat_' },
      { label: 'Groq kulcs', needle: 'gsk' + '_' },
      { label: 'Személyes email', needle: '@gmail' + '.com' }
    ];
    const rt19Literals = [
      { label: 'RT-19 tiltott csomag (1)', needle: 'generative-' + 'ai-js' },
      { label: 'RT-19 tiltott csomag (2)', needle: 'gemma-' + 'cookbook' },
      { label: 'RT-19 tiltott csomag (3)', needle: 'gemini-' + 'cli' },
      { label: 'Tiltott fizetési SDK', needle: 'lemon' + 'squeezy' }
    ];

    const allFiles = walkFiles(ROOT_DIR, (f) => {
      const ext = path.extname(f).toLowerCase();
      return [
        '.js', '.mjs', '.gs', '.html', '.css', '.json',
        '.webmanifest', '.yml', '.yaml', '.md', '.tsv', '.txt'
      ].includes(ext);
    });

    assert(allFiles.length > 0, 'Nem található átvizsgálható fájl.');
    for (const file of allFiles) {
      const rel = relPath(file);
      const contentLower = fs.readFileSync(file, 'utf8').toLowerCase();
      for (const item of secretAndPiiLiterals) {
        assert(
          !contentLower.includes(item.needle.toLowerCase()),
          `Tiltott minta (${item.label}) található itt: ${rel}`
        );
      }
      if (rel !== 'AGENTS.md') {
        for (const item of rt19Literals) {
          assert(
            !contentLower.includes(item.needle.toLowerCase()),
            `Tiltott minta (${item.label}) található itt: ${rel}`
          );
        }
      }
    }
    return `${allFiles.length} fájl tiszta`;
  });
}

// ============================================================================
// 3. CSOPORT — ANTI-SABLON & TERMÉK-SZERZŐDÉS ELLENŐRZŐ
// ============================================================================
async function runGroup3() {
  const group = '3. csoport — Anti-sablon & Termék-szerződés';

  await runTest(group, 'Anti-sablon ellenőrzés (0 db középpontos meta-lánc és 0 db gombvégi nyíl)', () => {
    const uiFiles = walkFiles(path.join(ROOT_DIR, 'public'), (f) =>
      f.endsWith('.html') || f.endsWith('.css') || f.endsWith('.js')
    );
    assert(uiFiles.length > 0, 'Nincsenek fájlok a public/ mappában.');
    for (const file of uiFiles) {
      const content = fs.readFileSync(file, 'utf8');
      assert(!content.includes('\u00b7'), `Tiltott középpontos elválasztó található itt: ${relPath(file)}`);
      assert(!content.includes('\u2192'), `Tiltott gombvégi nyíl található itt: ${relPath(file)}`);
    }
    return `${uiFiles.length} UI fájl tiszta`;
  });

  await runTest(group, '4-állapotú AI jelző, #setup= replaceState, visibilitychange és 30 mp segítő módok jelenléte', () => {
    const publicFiles = walkFiles(path.join(ROOT_DIR, 'public'), (f) =>
      f.endsWith('.html') || f.endsWith('.js')
    );
    const joined = publicFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    assert(joined.includes('apiKeyCount') && joined.includes('failoverReady'), 'Hiányzik az apiKeyCount / failoverReady kezelés.');
    assert(joined.includes('history.replaceState'), 'Hiányzik a history.replaceState a #setup= törléshez.');
    assert(joined.includes('visibilitychange'), 'Hiányzik a visibilitychange trezor-zár esemény.');
    assert(joined.includes('lelassulas') && joined.includes('kimondas'), 'Hiányzik a kettős 30 mp-es segítő mód.');
    return 'Minden kötelező UI/biztonsági horog jelen van';
  });

  await runTest(group, 'Billing adapterek és 0-P2W jogosultsági kapu ellenőrzése', async () => {
    const mod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/core/entitlement.js')).href);
    const {
      PlayBillingAdapter,
      WebBillingAdapter,
      createEntitlementManager,
      BASE_FREE_FEATURES,
      BILLING_METHODS
    } = mod;

    const play = new PlayBillingAdapter({ win: null });
    const stripe = new WebBillingAdapter({ provider: 'stripe_hu' });
    const paddle = new WebBillingAdapter({ provider: 'paddle_mor' });

    for (const adapter of [play, stripe, paddle]) {
      for (const m of BILLING_METHODS) {
        assert(typeof adapter[m] === 'function', `Hiányzó Billing metódus: ${adapter.provider}.${m}`);
      }
    }

    let rejected = false;
    try {
      new WebBillingAdapter({ provider: 'lemon' + 'squeezy' });
    } catch {
      rejected = true;
    }
    assert(rejected, 'A WebBillingAdapter nem utasította vissza a tiltott szolgáltatót.');

    const mgr = createEntitlementManager({ monetizationMode: 'freemium', initialTier: 'free' });
    for (const feat of BASE_FREE_FEATURES) {
      assert(mgr.canAccess(feat) === true, `0-P2W sérült: ${feat} tiltva freemium módban.`);
    }
    return 'PlayBilling + Stripe/Paddle + 0-P2W rendben';
  });

  await runTest(group, 'Backend adapterek (GasAdapter, CloudAdapter, LocalMirrorEngine) 9 metódusának ellenőrzése', async () => {
    const mod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/adapters/backendAdapter.js')).href);
    const { GasAdapter, CloudAdapter, LocalMirrorEngine, ADAPTER_METHODS } = mod;
    assert(Array.isArray(ADAPTER_METHODS) && ADAPTER_METHODS.length === 9, 'ADAPTER_METHODS hossza nem 9.');

    const instances = [
      new GasAdapter({ url: '', secret: '' }),
      new CloudAdapter({ baseUrl: '', bearerToken: '' }),
      new LocalMirrorEngine()
    ];

    for (const inst of instances) {
      for (const method of ADAPTER_METHODS) {
        assert(typeof inst[method] === 'function', `Hiányzó adapter metódus: ${inst.mode || inst.constructor.name}.${method}`);
      }
    }
    return 'Mind a 3 adapter implementálja a 9 metódust';
  });

  await runTest(group, 'hu.js és en.js kulcs-konzisztencia + 4 AI státusz + 3 nyitómondat', async () => {
    const huMod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/i18n/hu.js')).href);
    const enMod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/i18n/en.js')).href);
    const huKeys = collectKeysRecursive(huMod.hu);
    const enKeys = collectKeysRecursive(enMod.en);

    assert(huKeys.length > 0, 'Üres hu.js szótár.');
    assert(
      huKeys.length === enKeys.length && huKeys.every((k, i) => k === enKeys[i]),
      `Eltérés a hu.js (${huKeys.length}) és en.js (${enKeys.length}) kulcskészlete között.`
    );

    const aiStatus = huMod.hu?.aiStatus || {};
    assert(
      typeof aiStatus.dualReady === 'string' && aiStatus.dualReady.includes('2 kulcs') &&
      typeof aiStatus.singleKey === 'string' && aiStatus.singleKey.includes('1 kulcs') &&
      typeof aiStatus.onlineNoKey === 'string' && aiStatus.onlineNoKey.includes('helyi tükör-motor') &&
      typeof aiStatus.offlineLocal === 'string' && aiStatus.offlineLocal.includes('Helyi tükör-motor'),
      'A hu.js nem tartalmazza a várt 4-állapotú AI státusz szövegeket.'
    );
    const openers = huMod.hu?.helper?.kimondas?.openers;
    assert(Array.isArray(openers) && openers.length === 3, 'A hu.js nem tartalmazza a 3 nyitómondatot.');
    return `${huKeys.length} kulcs 100%-ban egyezik`;
  });

  await runTest(group, 'CORE_PACKS 4 free szoba + 1 pro előnézet ellenőrzése', async () => {
    const mod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/packs/roomsRegistry.js')).href);
    const { CORE_PACKS, validatePack } = mod;
    assert(Array.isArray(CORE_PACKS) && CORE_PACKS.length === 5, 'CORE_PACKS pontosan 5 csomagot kell tartalmazzon.');
    const freePacks = CORE_PACKS.filter((p) => p.tier === 'free');
    const proPacks = CORE_PACKS.filter((p) => p.tier === 'pro');
    assert(freePacks.length === 4, `Free csomagok száma nem 4: ${freePacks.length}`);
    assert(proPacks.length === 1 && proPacks[0].id === 'post_conflict_restart', 'Hiányzik a post_conflict_restart Pro előnézeti csomag.');
    for (const pack of CORE_PACKS) {
      const res = validatePack(pack);
      assert(res.ok, `Érvénytelen csomag (${pack.id}): ${res.errors.join(', ')}`);
    }
    return '4 free + 1 pro csomag érvényes';
  });
}

// ============================================================================
// 4. CSOPORT — BACKEND & RT-20 EDGE-CASE LOGIKAI FÜSTTESZT
// ============================================================================
function createGasSandbox({ apiKeys = ['key-slot-1', 'key-slot-2'], secret = 'test-secret-01', fetchHandler, tryLockResult = true } = {}) {
  const props = new Map();
  props.set('APP_ROOM_SECRET', secret);
  props.set('DATA_FILE_ID', 'mock-data-file-1');
  if (apiKeys[0]) props.set('GEMINI_API_KEY', apiKeys[0]);
  if (apiKeys[1]) props.set('GEMINI_API_KEY_2', apiKeys[1]);

  const cacheMap = new Map();
  const stats = { cachePutCalls: 0 };
  const driveFiles = new Map();
  const driveFilesById = new Map();

  function makeDriveFile(name, initialContent = '', id = `file-${driveFiles.size + 1}`) {
    let content = initialContent;
    let trashed = false;
    const fileObj = {
      getId: () => id,
      getName: () => name,
      setContent: (next) => { content = String(next); },
      getBlob: () => ({ getDataAsString: () => content }),
      isTrashed: () => trashed,
      setTrashed: (flag) => { trashed = Boolean(flag); },
      getParents: () => {
        let done = false;
        return {
          hasNext: () => !done,
          next: () => {
            done = true;
            return sandbox.DriveApp.getRootFolder();
          }
        };
      }
    };
    driveFiles.set(name, fileObj);
    driveFilesById.set(id, fileObj);
    return fileObj;
  }

  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Logger: { log: () => {} },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (props.has(k) ? props.get(k) : null),
        setProperty: (k, v) => { props.set(k, String(v)); },
        getProperties: () => Object.fromEntries(props.entries())
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => (cacheMap.has(k) ? cacheMap.get(k) : null),
        put: (k, v) => {
          stats.cachePutCalls += 1;
          cacheMap.set(k, String(v));
        },
        remove: (k) => { cacheMap.delete(k); }
      })
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => tryLockResult,
        waitLock: () => {},
        releaseLock: () => {}
      })
    },
    DriveApp: {
      getFileById: (id) => driveFilesById.get(id) || null,
      getFilesByName: (name) => {
        const found = driveFiles.has(name) ? [driveFiles.get(name)] : [];
        let idx = 0;
        return {
          hasNext: () => idx < found.length,
          next: () => found[idx++]
        };
      },
      createFile: (name, content) => makeDriveFile(name, content),
      getRootFolder: () => ({
        getFilesByName: (name) => sandbox.DriveApp.getFilesByName(name),
        createFile: (name, content) => makeDriveFile(name, content)
      })
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (text) => {
        let out = String(text);
        return {
          setMimeType: () => ({
            getContent: () => out
          }),
          getContent: () => out
        };
      }
    },
    UrlFetchApp: {
      fetch: (url, params) => {
        if (typeof fetchHandler === 'function') {
          return fetchHandler(url, params);
        }
        return {
          getResponseCode: () => 200,
          getContentText: () => JSON.stringify({
            candidates: [{
              content: {
                parts: [{
                  text: JSON.stringify({
                    reflection: 'Empatikus tükör válasz.',
                    gentleQuestion: 'Mi lenne most a legkisebb biztonságos lépés?',
                    sharedLetter: 'Közös Híd levél vádaskodás nélkül.',
                    weeklySteps: ['1. lépés', '2. lépés', '3. lépés']
                  })
                }]
              }
            }]
          })
        };
      }
    },
    Utilities: {
      getUuid: () => '00000000-0000-4000-8000-000000000001',
      sleep: () => {}
    }
  };

  makeDriveFile('mi_lelki_tukor_store.json', '', 'mock-data-file-1');
  const gsPath = path.join(ROOT_DIR, 'backend', 'LelkiTukor_Backend.gs');
  const src = fs.readFileSync(gsPath, 'utf8');
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: 'LelkiTukor_Backend.gs' });
  return { sandbox, driveFiles, stats };
}

function invokeDoPost(sandbox, bodyObjOrString) {
  const contents = typeof bodyObjOrString === 'string'
    ? bodyObjOrString
    : JSON.stringify(bodyObjOrString);
  const res = sandbox.doPost({ postData: { contents } });
  const raw = res && typeof res.getContent === 'function' ? res.getContent() : String(res);
  return JSON.parse(raw);
}

async function runGroup4() {
  const group = '4. csoport — Backend & RT-20 Edge-Case';

  await runTest(group, 'GAS doGet -> 405, >300KB -> 413, hibás secret -> 401, replay -> 403', () => {
    const { sandbox } = createGasSandbox();

    const getRes = JSON.parse(sandbox.doGet({}).getContent());
    assert(getRes.ok === false && getRes.status === 405, `doGet nem 405-öt adott: ${JSON.stringify(getRes)}`);

    const oversized = 'x'.repeat(310 * 1024);
    const bigRes = invokeDoPost(sandbox, oversized);
    assert(bigRes.ok === false && bigRes.status === 413, `>300KB nem 413-at adott: ${JSON.stringify(bigRes)}`);

    const badSecretRes = invokeDoPost(sandbox, {
      ts: Date.now(),
      nonce: 'nonce-1',
      secret: 'wrong-secret',
      action: 'ping',
      payload: {}
    });
    assert(badSecretRes.ok === false && badSecretRes.status === 401, `Hibás secret nem 401-et adott: ${JSON.stringify(badSecretRes)}`);

    const staleRes = invokeDoPost(sandbox, {
      ts: Date.now() - 120000,
      nonce: 'nonce-stale',
      secret: 'test-secret-01',
      action: 'ping',
      payload: {}
    });
    assert(staleRes.ok === false && staleRes.status === 403, `Lejárt ts nem 403-at adott: ${JSON.stringify(staleRes)}`);

    const replayBody = {
      ts: Date.now(),
      nonce: 'nonce-replay-1',
      secret: 'test-secret-01',
      action: 'ping',
      payload: {}
    };
    const first = invokeDoPost(sandbox, replayBody);
    assert(first.ok === true, `Első érvényes ping sikertelen: ${JSON.stringify(first)}`);
    const second = invokeDoPost(sandbox, replayBody);
    assert(second.ok === false && second.status === 403, `Dupla nonce nem 403-at adott: ${JSON.stringify(second)}`);

    return 'doGet(405), 300KB(413), secret(401), replay(403) rendben';
  });

  await runTest(group, 'GAS ping és 429 esetén automatikus 2. kulcsra váltás (keySlot: 2)', () => {
    let callCount = 0;
    const { sandbox } = createGasSandbox({
      fetchHandler: () => {
        callCount += 1;
        if (callCount === 1) {
          return {
            getResponseCode: () => 429,
            getContentText: () => JSON.stringify({ error: { message: 'RESOURCE_EXHAUSTED' } })
          };
        }
        return {
          getResponseCode: () => 200,
          getContentText: () => JSON.stringify({
            candidates: [{
              content: {
                parts: [{
                  text: JSON.stringify({
                    reflection: 'Második kulcsról érkező válasz.',
                    gentleQuestion: 'Mit érzel most?'
                  })
                }]
              }
            }]
          })
        };
      }
    });

    const pingRes = invokeDoPost(sandbox, {
      ts: Date.now(),
      nonce: 'nonce-ping-1',
      secret: 'test-secret-01',
      action: 'ping',
      payload: {}
    });
    assert(
      pingRes.ok === true &&
      pingRes.version === '3.0' &&
      pingRes.aiReady === true &&
      pingRes.apiKeyCount === 2 &&
      pingRes.failoverReady === true &&
      typeof pingRes.model === 'string' &&
      typeof pingRes.bridgeCount === 'number' &&
      typeof pingRes.serverTime === 'string',
      `Hibás ping séma: ${JSON.stringify(pingRes)}`
    );

    const stepRes = invokeDoPost(sandbox, {
      ts: Date.now(),
      nonce: 'nonce-aistep-1',
      secret: 'test-secret-01',
      action: 'aiStep',
      payload: { roomId: 'deep_mirror', stepIndex: 1, answer: 'Feszült vagyok.' }
    });
    assert(stepRes.ok === true && stepRes.keySlot === 2, `429 után nem keySlot 2 válaszolt: ${JSON.stringify(stepRes)}`);
    return 'ping + 429 failover -> keySlot: 2 rendben';
  });

  await runTest(group, 'GAS LockService sorrend: tryLock=false -> 503 a strict_replay_guard ELŐTT', () => {
    const { sandbox, stats } = createGasSandbox({ tryLockResult: false });
    const lockFailRes = invokeDoPost(sandbox, {
      ts: Date.now(),
      nonce: 'nonce-lock-check',
      secret: 'test-secret-01',
      action: 'ping',
      payload: {}
    });
    assert(lockFailRes.ok === false && lockFailRes.status === 503, `tryLock=false nem 503-at adott: ${JSON.stringify(lockFailRes)}`);
    assert(stats.cachePutCalls === 0, `A CacheService.put (${stats.cachePutCalls}x) lefutott a Lock sikertelensége előtt!`);
    return 'Lock megelőzi a strict_replay_guard-ot (503, 0 cachePut)';
  });

  await runTest(group, 'GAS bridgeSubmit: mutációbiztos Közös Híd + rawInputs és .bak azonnali tisztítása', () => {
    const { sandbox, driveFiles } = createGasSandbox();
    const answersA = ['NYERS_TITOK_A1', 'NYERS_TITOK_A2', 'NYERS_TITOK_A3', 'NYERS_TITOK_A4', 'NYERS_TITOK_A5'];
    const answersB = ['NYERS_TITOK_B1', 'NYERS_TITOK_B2', 'NYERS_TITOK_B3', 'NYERS_TITOK_B4', 'NYERS_TITOK_B5'];

    const resA = invokeDoPost(sandbox, {
      ts: Date.now(),
      nonce: 'nonce-bridge-a',
      secret: 'test-secret-01',
      action: 'bridgeSubmit',
      payload: { bridgeId: 'bridge-test-1', profileId: 'partner_a', answers: answersA }
    });
    assert(resA.ok === true, `partner_a bridgeSubmit sikertelen: ${JSON.stringify(resA)}`);

    const resB = invokeDoPost(sandbox, {
      ts: Date.now(),
      nonce: 'nonce-bridge-b',
      secret: 'test-secret-01',
      action: 'bridgeSubmit',
      payload: { bridgeId: 'bridge-test-1', profileId: 'partner_b', answers: answersB }
    });
    assert(resB.ok === true && resB.rawInputsDestroyed === true, `partner_b bridgeSubmit vagy rawInputsDestroyed hibás: ${JSON.stringify(resB)}`);
    const sharedLetter = resB.sharedLetter || resB.bridge?.sharedLetter;
    assert(typeof sharedLetter === 'string' && sharedLetter.length > 0, 'Nem készült el a Közös Híd levél.');
    const steps = resB.weeklySteps || resB.bridge?.weeklySteps;
    assert(Array.isArray(steps) && steps.length === 3, 'Nem készült el a 3 db 7 napos lépés.');

    const mainFile = driveFiles.get('mi_lelki_tukor_store.json');
    assert(mainFile, 'Hiányzik a fő Drive tároló fájl.');
    const storeText = mainFile.getBlob().getDataAsString();
    assert(!storeText.includes('NYERS_TITOK_'), 'Nyers válasz maradt a fő Drive tárolóban!');
    const parsedStore = JSON.parse(storeText);
    const bridgeObj = parsedStore?.bridges?.['bridge-test-1'];
    assert(bridgeObj && bridgeObj.rawInputs, 'Hiányzik a bridge-test-1 objektum a Drive tárolóból.');
    assert(
      bridgeObj.rawInputs.partner_a === null && bridgeObj.rawInputs.partner_b === null,
      `A bridge.rawInputs nem nullázódott: ${JSON.stringify(bridgeObj.rawInputs)}`
    );

    const bakFiles = [...driveFiles.entries()].filter(([name]) => name.endsWith('.bak'));
    assert(bakFiles.length > 0, 'Nem jött létre .bak biztonsági mentés a Drive-ban.');
    for (const [bakName, bakFile] of bakFiles) {
      const bakText = bakFile.getBlob().getDataAsString();
      assert(!bakText.includes('NYERS_TITOK_'), `Adatszivárgás: nyers válasz maradt a .bak fájlban (${bakName})!`);
    }

    return 'Közös Híd + 3 lépés + fő tároló & .bak 0 NYERS_TITOK_';
  });

  await runTest(group, 'Szerződés-teszt: app.js <-> backendAdapter.js <-> LelkiTukor_Backend.gs', async () => {
    const appPath = path.join(ROOT_DIR, 'public/src/ui/app.js');
    assert(fs.existsSync(appPath), 'Hiányzik: public/src/ui/app.js');
    const appSrc = fs.readFileSync(appPath, 'utf8');

    assert(
      appSrc.includes('vaultPush') && appSrc.includes('profileId') && appSrc.includes('pkg') && appSrc.includes('encryptVault'),
      'app.js vaultPush nem használja a Zero-Trust profileId + pkg (encryptVault) szerződést.'
    );
    assert(
      !(/vaultPush\s*\(\s*\{[^}]*sessions\s*:/s.test(appSrc)),
      'P0-1 hiba: az app.js nyílt szövegű sessions mezőt küld vaultPush-ban!'
    );
    assert(appSrc.includes('userText'), 'app.js aiStep nem küldi a userText kulcsot.');
    assert(
      appSrc.includes('bridgeSubmit') && /if\s*\(\s*!res\s*\|\|\s*!res\.ok\s*\)|res\?\.\s*ok/.test(appSrc),
      'app.js bridgeSubmit nem ellenőrzi a res.ok választ.'
    );
    assert(
      appSrc.includes('bridges') && appSrc.includes('sharedLetter') && appSrc.includes('weeklySteps'),
      'app.js bridgeList nem a bridges / sharedLetter / weeklySteps mezőket olvassa.'
    );

    const { LocalMirrorEngine } = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/adapters/backendAdapter.js')).href);
    const engine = new LocalMirrorEngine();

    const pushRes = await engine.vaultPush({ profileId: 'partner_a', pkg: { v: 1, alg: 'AES-GCM', ct: 'abc', iv: 'def' } });
    assert(pushRes.ok === true, 'LocalMirrorEngine.vaultPush sikertelen.');
    const pullRes = await engine.vaultPull({ profileId: 'partner_a' });
    assert(pullRes.ok === true && pullRes.pkg?.ct === 'abc', 'LocalMirrorEngine.vaultPull nem adta vissza a pkg-t.');

    const stepRes = await engine.aiStep({ roomId: 'deep_mirror', stepIndex: 1, userText: 'Most feszült vagyok.', lang: 'hu' });
    assert(stepRes.ok === true && typeof stepRes.reflection === 'string' && stepRes.reflection.length > 0, 'LocalMirrorEngine.aiStep sikertelen.');

    const bA = await engine.bridgeSubmit({ bridgeId: 'local-b1', profileId: 'partner_a', answers: ['a1', 'a2', 'a3', 'a4', 'a5'], lang: 'hu' });
    const bB = await engine.bridgeSubmit({ bridgeId: 'local-b1', profileId: 'partner_b', answers: ['b1', 'b2', 'b3', 'b4', 'b5'], lang: 'hu' });
    assert(bA.ok === true && bB.ok === true && bB.rawInputsDestroyed === true, 'LocalMirrorEngine.bridgeSubmit sikertelen.');

    const listRes = await engine.bridgeList({});
    assert(
      listRes.ok === true &&
      Array.isArray(listRes.bridges) &&
      listRes.bridges.length === 1 &&
      typeof listRes.bridges[0].sharedLetter === 'string' &&
      Array.isArray(listRes.bridges[0].weeklySteps) &&
      listRes.bridges[0].weeklySteps.length === 3 &&
      !('rawInputs' in listRes.bridges[0]),
      `LocalMirrorEngine.bridgeList hibás szerződés: ${JSON.stringify(listRes)}`
    );

    assert(
      /mode\s*===\s*['"]local['"]/.test(appSrc) && appSrc.includes('offlineLocal'),
      'app.js resolveAiStatusText nem kezeli a mode === \'local\' -> offlineLocal leképezést.'
    );

    const fetchCalls = [];
    const { sandbox: letterSandbox } = createGasSandbox({
      fetchHandler: (url, params) => {
        fetchCalls.push({ url, payload: String(params?.payload || '') });
        return {
          getResponseCode: () => 200,
          getContentText: () => JSON.stringify({
            candidates: [{
              content: {
                parts: [{
                  text: JSON.stringify({
                    letter: 'EMK zárólevél.',
                    patternMap: {
                      surface: 'Felszín',
                      hiddenNeed: 'Igény',
                      oldPattern: 'Minta',
                      firstStep: 'Első lépés'
                    }
                  })
                }]
              }
            }]
          })
        };
      }
    });
    const letterRes = invokeDoPost(letterSandbox, {
      ts: Date.now(),
      nonce: 'nonce-ailetter-answers-1',
      secret: 'test-secret-01',
      action: 'aiLetter',
      payload: {
        roomId: 'deep_mirror',
        answers: [
          { prompt: 'K1', answer: 'TESZT_VALASZ_AILETTER_1' },
          'TESZT_VALASZ_AILETTER_2'
        ],
        lang: 'hu'
      }
    });
    assert(letterRes.ok === true, `GAS aiLetter sikertelen: ${JSON.stringify(letterRes)}`);
    assert(fetchCalls.length >= 1, 'GAS aiLetter nem hívta meg az UrlFetchApp.fetch-et.');
    const combinedFetchPayload = fetchCalls.map((c) => c.payload).join('\n');
    assert(
      combinedFetchPayload.includes('TESZT_VALASZ_AILETTER_1') &&
      combinedFetchPayload.includes('TESZT_VALASZ_AILETTER_2'),
      'A GAS aiLetter Gemini kérés törzse nem tartalmazza a payload.answers szövegeit!'
    );

    return 'app.js + LocalMirrorEngine + GAS (aiLetter answers + local status) 100%-ban összhangban';
  });

  await runTest(group, 'RT-20: renderMoodTrendSvg([], 1 pont, before/after vs scoreBefore/scoreAfter) -> 0 NaN és eltérő SVG', async () => {
    const chartsPath = path.join(ROOT_DIR, 'public/src/ui/svgCharts.js');
    assert(fs.existsSync(chartsPath), 'Hiányzik: public/src/ui/svgCharts.js');
    const mod = await import(pathToFileURL(chartsPath).href);
    const { renderMoodTrendSvg } = mod;
    assert(typeof renderMoodTrendSvg === 'function', 'Hiányzik a renderMoodTrendSvg export.');

    const svg0 = renderMoodTrendSvg([]);
    const svgA = renderMoodTrendSvg([{ before: 8, after: 3 }]);
    const svgB = renderMoodTrendSvg([{ scoreBefore: 2, scoreAfter: 9 }]);
    for (const [label, out] of [['0 pont', svg0], ['before/after', svgA], ['scoreBefore/scoreAfter', svgB]]) {
      assert(typeof out === 'string' && out.includes('<svg'), `${label}: nem érvényes <svg kimenet.`);
      assert(!/NaN/i.test(out), `${label}: NaN található az SVG-ben.`);
    }
    assert(svgA !== svgB, 'A két eltérő hangulati pontszámra azonos SVG készült (hamis/tartalék rajzolás)!');
    return '0 pont + eltérő before/after és scoreBefore/scoreAfter koordináták 0 NaN-nal';
  });

  await runTest(group, 'RT-20: normalizeHelperMode és decryptVault sérült csomag / PIN körút', async () => {
    const cryptoMod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/core/crypto.js')).href);
    const { encryptVault, decryptVault } = cryptoMod;

    let normalizeHelperMode = cryptoMod.normalizeHelperMode;
    if (typeof normalizeHelperMode !== 'function') {
      const uiHelperCandidates = walkFiles(path.join(ROOT_DIR, 'public/src'), (f) => f.endsWith('.js'));
      for (const file of uiHelperCandidates) {
        const m = await import(pathToFileURL(file).href);
        if (typeof m.normalizeHelperMode === 'function') {
          normalizeHelperMode = m.normalizeHelperMode;
          break;
        }
      }
    }
    assert(typeof normalizeHelperMode === 'function', 'Hiányzik az exportált normalizeHelperMode(mode, role) függvény.');
    assert(
      normalizeHelperMode('ervenytelen_mod', 'partner_a') === 'lelassulas',
      'partner_a alapértelmezett fallback nem lelassulas.'
    );
    assert(
      normalizeHelperMode('invalid', 'partner_b') === 'kimondas',
      'partner_b alapértelmezett fallback nem kimondas.'
    );

    const brokenRes = await decryptVault(
      { v: 1, alg: 'AES-GCM', salt: '!!!', iv: '!!!', ct: 'broken' },
      '1234'
    );
    assert(brokenRes && brokenRes.ok === false, 'Sérült csomagra decryptVault nem { ok: false } értékkel tért vissza.');

    const pkg = await encryptVault({ test: 'zero-trust' }, '2468');
    const goodRes = await decryptVault(pkg, '2468');
    assert(goodRes.ok === true && goodRes.data?.test === 'zero-trust', 'Helyes PIN-es visszafejtés sikertelen.');
    const wrongPinRes = await decryptVault(pkg, '9999');
    assert(wrongPinRes.ok === false, 'Hibás PIN-re nem { ok: false } érkezett.');

    return 'normalizeHelperMode + AES-GCM körút rendben';
  });

  await runTest(group, 'Játékos Önfejlesztés: 4 modern skin, kvízek, 16 mezős SVG társasjáték, célok és tudástár', async () => {
    const gameMod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/packs/gameEngine.js')).href);
    const boardMod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/ui/gameBoardSvg.js')).href);
    const cryptoMod = await import(pathToFileURL(path.join(ROOT_DIR, 'public/src/core/crypto.js')).href);

    // 4 modern skin sablon + biztonságos fallback + CSS szabályok
    assert(gameMod.SKIN_TEMPLATES.length === 4, `Pontosan 4 skin sablon kell, kapott: ${gameMod.SKIN_TEMPLATES.length}`);
    assert(gameMod.normalizeTemplateId('bento') === 'bento', 'bento sablon normalizálása hibás.');
    assert(gameMod.normalizeTemplateId('ismeretlen') === 'editorial', 'Ismeretlen sablon fallback nem editorial.');

    const css = fs.readFileSync(path.join(ROOT_DIR, 'public/src/ui/styles.css'), 'utf8');
    for (const tpl of ['playful', 'bento', 'zen']) {
      assert(css.includes(`data-template="${tpl}"`), `Hiányzik a data-template="${tpl}" CSS skin!`);
    }

    // #setup= template körút
    const setupHash = cryptoMod.encodeSetupFragment({ nameA: 'A', nameB: 'B', template: 'playful', lang: 'hu' });
    const decSetup = cryptoMod.decodeSetupFragment(setupHash);
    assert(decSetup.ok && decSetup.data?.template === 'playful', '#setup= template átadás sikertelen.');

    // Kvíz (6 db), páros kihíváspakli (12 db), társasjáték (16 mező), egyéni célok és tudástár (10 db)
    let gs = gameMod.createInitialGameState();
    assert(gameMod.QUIZ_PACKS.length === 6, `6 önismereti/páros kvíz csomag szükséges, kapott: ${gameMod.QUIZ_PACKS.length}`);
    assert(gameMod.COUPLE_CHALLENGES.length === 12, `12 páros kihíváskártya szükséges, kapott: ${gameMod.COUPLE_CHALLENGES.length}`);
    assert(gameMod.BOARD_TILES.length === 16, '16 mezős társasjáték-tábla szükséges.');
    assert(gameMod.KNOWLEDGE_CARDS.length === 10, `10 tudáskártya szükséges, kapott: ${gameMod.KNOWLEDGE_CARDS.length}`);

    const qRes = gameMod.applyQuizCompletion(gs, 'partner_b', 'trust_repair', [0, 1, 2, 0]);
    assert(qRes.scored.ok && qRes.scored.awardedXp > 0, 'Kvíz pontozás sikertelen.');
    assert(qRes.newlyCompletedGoal === 'goal_first_quiz', 'Az első kvíz cél nem teljesült automatikusan.');
    gs = qRes.state;

    // Társasjáték dobás (partner_a + partner_b) és körbónusz (+50 XP)
    const roll1 = gameMod.applyBoardRoll(gs, 'partner_a', () => 0.5); // 4-es dobás
    assert(roll1.roll === 4 && roll1.newPos === 4, `Hibás dobás/pozíció: ${roll1.roll}/${roll1.newPos}`);
    const doneTurn = gameMod.completePendingBoardTile(roll1.state);
    assert(doneTurn.awardedXp > 0 && doneTurn.newlyCompletedGoal === 'goal_board_turn', 'Társasjáték kör jóváírás sikertelen.');
    gs = doneTurn.state;

    // Lap-bónusz ellenőrzés (14. mezőről +5 dobás -> 3. mező + lapCompleted)
    gs.board.posB = 14;
    const lapRoll = gameMod.applyBoardRoll(gs, 'partner_b', () => 0.7); // 5-ös dobás
    assert(lapRoll.lapCompleted === true && lapRoll.state.board.laps === 1, 'Körbónusz nem aktiválódott.');
    gs = gameMod.completePendingBoardTile(lapRoll.state).state;

    // 12 kártyás Páros Kihívás-pakli húzás + teljesítés
    const chDraw = gameMod.drawNextCoupleChallenge(gs, () => 0.25);
    assert(chDraw.challenge && chDraw.challenge.id !== 'ch_1', 'Új páros kihíváskártya húzása sikertelen.');
    const chDone = gameMod.completeActiveCoupleChallenge(chDraw.state, 'partner_a');
    assert(chDone.awardedXp > 0 && chDone.state.completedChallenges.includes(chDraw.challenge.id), 'Páros kihívás jóváírása sikertelen.');
    gs = chDone.state;

    // Saját közös cél hozzáadása, teljesítése és törlése
    const cgAdd = gameMod.addCustomGoal(gs, 'partner_b', 'Pénteki közös főzés', 35);
    assert(cgAdd.ok && cgAdd.goal && cgAdd.goal.xp === 35, 'Saját cél létrehozása sikertelen.');
    const cgDone = gameMod.completeCustomGoal(cgAdd.state, 'partner_a', cgAdd.goal.id);
    assert(cgDone.completed && cgDone.awardedXp === 35, 'Saját cél teljesítése sikertelen.');
    const cgDel = gameMod.deleteCustomGoal(cgDone.state, cgAdd.goal.id);
    assert(cgDel.deleted && cgDel.state.customGoals.length === 0, 'Saját cél törlése sikertelen.');
    gs = cgDel.state;

    // Tudáskártya + manuális cél + közös páros XP
    const knowRes = gameMod.markKnowledgeCardRead(gs, 'partner_a', 'k_active_listening');
    assert(knowRes.newlyRead && knowRes.awardedXp > 0, 'Tudáskártya olvasás XP sikertelen.');
    gs = knowRes.state;
    const goalRes = gameMod.completeGoal(gs, 'partner_b', 'goal_partner_appreciation');
    assert(goalRes.completed && goalRes.awardedXp === 20, 'Manuális cél teljesítése sikertelen.');
    gs = goalRes.state;

    const sharedXp = gameMod.getSharedCoupleXp(gs);
    assert(sharedXp >= 200, `Túl alacsony közös XP: ${sharedXp}`);
    assert(gameMod.getLevelProgress(sharedXp).level >= 3, 'Szintlépés nem történt meg.');

    // SVG társasjáték-tábla és dobókocka renderelés (0 NaN, XSS escape)
    const boardSvg = boardMod.renderCoupleBoardSvg({
      posA: 4,
      posB: 4,
      activeProfile: 'partner_b',
      nameA: '<A>',
      nameB: 'B',
      tiles: gameMod.BOARD_TILES
    });
    assert(boardSvg.includes('<svg') && !/NaN/i.test(boardSvg), 'Érvénytelen társasjáték SVG.');
    assert(!boardSvg.includes('<A>'), 'XSS escape hiányzik a társasjáték SVG-ből.');
    const diceSvg = boardMod.renderDiceSvg(5);
    assert(diceSvg.includes('<svg') && (diceSvg.match(/<circle /g) || []).length === 5, 'Érvénytelen dobókocka SVG.');

    return `4 skin + 6 kvíz + 12 kihívás + 16 mezős SVG tábla & kocka + saját célok + 10 tudáskártya rendben (sharedXp: ${sharedXp})`;
  });
}

// ============================================================================
// CI YAML & SHA-PIN ELLENŐRZÉS
// ============================================================================
async function runCiCheck() {
  const group = 'CI YAML & SHA-pin';

  await runTest(group, '.github/workflows/mi-product-ci.yml KAIP_KILL_SWITCH + permissions + concurrency + 40-char SHA-pin', () => {
    const ciPath = path.join(ROOT_DIR, '.github/workflows/mi-product-ci.yml');
    assert(fs.existsSync(ciPath), 'Hiányzik: .github/workflows/mi-product-ci.yml');
    const raw = fs.readFileSync(ciPath, 'utf8');
    assert(!raw.includes('\t'), 'A CI YAML TAB karaktert tartalmaz.');
    assert(raw.includes('KAIP_KILL_SWITCH'), 'Hiányzik a Fail-Closed KAIP_KILL_SWITCH őr.');
    assert(/permissions:\s*(\{\s*contents:\s*read\s*\}|\r?\n\s+contents:\s*read)/.test(raw), 'Hiányzik a permissions: contents: read.');
    assert(raw.includes('concurrency:') && raw.includes('cancel-in-progress: true'), 'Hiányzik a concurrency szabály.');

    const usesMatches = [...raw.matchAll(/uses:\s*([^\s#]+)/g)];
    assert(usesMatches.length >= 2, 'Túl kevés uses: sor található a CI-ben.');
    for (const m of usesMatches) {
      const target = m[1];
      assert(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+@[0-9a-f]{40}$/.test(target), `Nem 40 karakteres SHA-pin: ${target}`);
    }
    return `${usesMatches.length} Action 40 karakteres SHA-pinre rögzítve`;
  });
}

// ============================================================================
// FŐ FUTTATÓ
// ============================================================================
async function main() {
  console.log('=== MI - a lelki tükör v3.0 — Füst- és RT-20 Ellenőrző ===');
  await runGroup1();
  await runGroup2();
  await runGroup3();
  await runGroup4();
  await runCiCheck();

  console.log('-----------------------------------------------------------');
  console.log(`ÖSSZEGZÉS: ${passedTests}/${totalTests} SIKERES, ${failedTests} HIBA`);
  if (failedTests > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`[HIBA] Váratlan futtatási hiba: ${err?.stack || err}`);
  process.exit(1);
});
