// 运行: node test.js [游戏文件夹]   （只读取游戏文件，不会写入）
const assert = require("assert"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const mod = { exports: {} };
new Function("module", /<script id="core">([\s\S]*?)<\/script>/.exec(html)[1])(mod);
for (const [, s] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) new (require("vm").Script)(s); // 页面脚本不能有语法错误
{ // 中英文：界面用到的每句中文、核心抛出的每个固定错误都要有英文，占位符要一致；两段脚本不能重名
  const [core, ui] = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]); new (require("vm").Script)(core + ";" + ui.replace('"use strict";', ""));
  const names = [...(core + "\n" + ui).matchAll(/^(?:async )?function\*? (\w+)/gm)].map(m => m[1]); assert.deepStrictEqual(names.filter((n, i) => names.indexOf(n) !== i), [], "函数重名，后面的会悄悄盖掉前面的");
  const EN = new Function("return " + /const EN = (\{[\s\S]*?\n\});/.exec(ui)[1])(), han = /[\u3000-\u9fff\uff00-\uffef]/, lit = s => new Function("return " + s)();
  const used = [...ui.matchAll(/\bT\(("(?:[^"\\]|\\.)*")/g), ...ui.matchAll(/[?:] T?\(?("(?:[^"\\]|\\.)*")\)/g), ...core.matchAll(/new Error\(("(?:[^"\\]|\\.)*")\)/g)].map(m => lit(m[1])).concat([...html.matchAll(/data-t="([^"]+)"/g)].map(m => m[1])).filter(s => han.test(s));
  assert(used.length > 150); assert.deepStrictEqual([...new Set(used)].filter(s => !(s in EN)), [], "缺少英文");
  for (const [zh, en] of Object.entries(EN)) { const p = s => [...new Set(s.match(/\{\d\}/g))].sort(); assert.deepStrictEqual(p(en), p(zh), zh); assert(!han.test(en), en); }
  const bare = ui.replace(/const EN = \{[\s\S]*?\n\};/, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*/gm, "").replace(/\bT\("(?:[^"\\]|\\.)*"/g, "T("); // 剩下的中文只能是交给 T() 的对照表
  assert.deepStrictEqual([...bare.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map(m => m[1]).filter(s => han.test(s) && !(s in EN) && !["中文", "：", "，", "「", "」 "].includes(s)), [], "没有翻译的文字");
}
{ // 背景音乐：每小节一样长，和弦、分解和弦、低音、鼓都对得上，音名都合法
  const SONGS = new Function("return " + /const SONGS = (\{[\s\S]*?\n\});/.exec(html)[1])();
  for (const [k, s] of Object.entries(SONGS)) { const bars = s.tune.split("|").map(b => b.split(" ")), n = bars[0].length;
    assert(bars.every(b => b.length === n && b.every(c => /^([A-G]#?\d|-|\.)$/.test(c))), k); assert.strictEqual(s.chords.split(" ").length, bars.length, k); for (const p of [s.arp, s.bass, s.drum || s.arp]) assert.strictEqual(p.length, n, k); }
}
const C = mod.exports, eq = (a, b) => assert(Buffer.from(a).equals(Buffer.from(b)));

(async () => {
  // 整数边界，期望值来自 Ruby Marshal 规范
  for (const [n, hex] of [[0, "00"], [122, "7f"], [123, "017b"], [255, "01ff"], [256, "020001"], [-123, "80"], [-124, "ff84"], [-256, "ff00"], [-257, "fefffe"], [2 ** 30 - 1, "04ffffff3f"], [-(2 ** 30), "fc000000c0"]]) {
    const b = C.rubyDump([n]); assert.strictEqual(Buffer.from(b).toString("hex"), "040869" + hex, "int " + n); assert.strictEqual(C.rubyLoad(b)[0], n);
  }
  for (const n of [2n ** 30n, -(2n ** 40n), 2n ** 63n]) assert.strictEqual(C.rBig(C.rubyLoad(C.rubyDump([C.rInt(n)]))[0]), n);

  for (const s of ["a", "aaaaaaaa", "{\"金\":1}", JSON.stringify([...Array(3000).keys()]) + "漢字😀"]) assert.strictEqual(C.lzDecompress(C.lzCompress(s)), s);
  try { // 有官方 lz-string 时交叉验证
    const L = require(process.env.LZ || "lz-string"); let s = "";
    for (let i = 0; i < 400; i++) { s += String.fromCharCode(i % 7 ? 32 + (i * 31) % 90 : 0x4e00 + i); assert.strictEqual(C.lzCompress(s), L.compressToBase64(s)); assert.strictEqual(C.lzDecompress(L.compressToBase64(s)), s); }
    console.log("lz-string 交叉验证通过");
  } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; console.log("跳过 lz-string 交叉验证（未安装）"); }

  { // 存档头里的副本：原本一样的跟着内容改，原本就不一样的不动
    const node = (t, v) => Object.assign(new C.RNode(t), { v }), hash = o => node("{", Object.entries(o).map(([k, v]) => [new C.RSym(k), v]));
    const party = gold => Object.assign(new C.RNode("o"), { cls: new C.RSym("Game_Party"), iv: [[new C.RSym("@gold"), gold]] });
    const raw = C.rubyDump([hash({ party: party(5), old: party(1) }), hash({ party: party(5), old: party(2) })]);
    const d = await C.decode(raw); eq(await d.encode(), raw);
    C.set(d.root[1].v[0][1], "gold", 999); C.set(d.root[1].v[1][1], "gold", 888);
    const golds = async () => C.rubyLoad(await d.encode()).map(h => h.v.map(p => C.get(p[1], "gold")));
    assert.deepStrictEqual(await golds(), [[999, 1], [999, 888]]);
    C.set(d.root[1].v[0][1], "gold", 5); assert.deepStrictEqual(await golds(), [[5, 1], [5, 888]]); // 改过又改回去
  }

  // MV / MZ：两种外壳，改金钱、物品、等级、变量
  const save = { system: { _versionId: 7 }, party: { _gold: 5, _items: { 1: 2 }, _weapons: {}, _armors: {}, _actors: { "@c": 1, "@a": [1] } }, actors: { _data: { "@c": 2, "@a": [null, { _actorId: 1, _name: "勇者", _level: 1, _classId: 1, _exp: { 1: 0 }, _paramPlus: [0, 0], _skills: [] }] } }, variables: { _data: [0, 3] }, switches: { _data: [] } };
  const files = { "system.json": C.enc(JSON.stringify({ gameTitle: "测试", versionId: 7, currencyUnit: "G", variables: ["", "好感度"], switches: ["", "门"], terms: { params: ["生命"], basic: ["等级", "", "HP", "", "MP", "", "TP"] } })), "items.json": C.enc(JSON.stringify([null, { id: 1, name: "药水", description: "回复" }])), "classes.json": C.enc(JSON.stringify([null, { id: 1, name: "战士", expParams: [30, 20, 30, 30] }])) };
  const db = await C.buildNames(files, "");
  assert.deepStrictEqual([db.title, db.version, db.variables[1], db.items[1][0], db.classes[1][0]], ["测试", 7, "好感度", "药水", "战士"]);
  const js = JSON.stringify(save), forms = { MZ: C.enc(C.latin(zlib.deflateSync(js, { level: 1 }))), MV: C.enc(C.lzCompress(js)), gzip: zlib.gzipSync(js), base64: C.enc(Buffer.from(js).toString("base64")), utf16: Buffer.from("\ufeff" + js, "utf16le"), plain: C.enc(js) };
  for (const [k, b] of Object.entries(forms)) {
    const d = await C.decode(new Uint8Array(b)), m = C.model(d); assert(m, k + " 未识别"); assert.strictEqual(m.version, db.version);
    C.set(m.party, "gold", 999); C.putPair(m.bags.items, 1, 50); C.setAt(m.variables, 3, 8); assert(C.setLevel(m, m.actors[0], 10, db));
    const r = (await C.decode(await d.encode())).root;
    assert.deepStrictEqual([r.party._gold, r.party._items[1], r.variables._data, r.actors._data["@a"][1]._level, r.actors._data["@a"][1]._exp[1]], [999, 50, [0, 3, null, 8], 10, C.expFor([30, 20, 30, 30], 10)], k);
    assert.strictEqual(r.actors._data["@a"][1]._name, "勇者");
  }

  // JSON 里的 64 位数字、1.0、缩进、换行必须原样保留
  const t = '{\r\n    "id": 12345678901234567890,\r\n    "f": 1.0,\r\n    "coins": 7\r\n}\r\n', d = await C.decode(C.enc(t)); eq(await d.encode(), C.enc(t));
  d.root.coins = 8; eq(await d.encode(), C.enc(t.replace("7\r", "8\r")));
  const x = await C.decode(C.enc("[save]\ngold=5\n")); x.root = x.root.replace("5", "9"); eq(await x.encode(), C.enc("[save]\ngold=9\n"));
  await assert.rejects(C.decode(C.enc("SQLite format 3\0")), /SQLite/); await assert.rejects(C.decode(C.enc("GVAS....")), /虚幻/);
  await assert.rejects(C.decode(new Uint8Array([4, 8, 91, 50, 105])), /不完整/);
  // 刷新合并：我的修改 + 游戏的新进度都要保留
  const J = async o => (await C.decode(C.enc(JSON.stringify(o)))).root, clone = o => JSON.parse(JSON.stringify(o));
  const b0 = clone(save), mine = clone(save), g1 = clone(save);
  Object.assign(b0.party._items, { 4: 1 }); Object.assign(mine.party._items, { 1: 99, 9: 5 }); Object.assign(g1.party._items, { 4: 1, 6: 2 });
  mine.party._gold = 999; mine.variables._data = [0, 3, null, null, 7]; mine.actors._data["@a"][1]._skills = [5]; b0.actors._data["@a"][1]._skills = [2]; g1.actors._data["@a"][1]._skills = [2, 3];
  g1.party._gold = 60; g1.variables._data = [0, 4, 1]; g1.actors._data["@a"][1]._level = 8;
  const fr = await J(g1), res = C.mergeEdits(await J(b0), await J(mine), fr);
  assert.deepStrictEqual([fr.party._gold, fr.party._items, fr.variables._data, fr.actors._data["@a"][1]._skills, fr.actors._data["@a"][1]._level, res], [999, { 1: 99, 6: 2, 9: 5 }, [0, 4, 1, null, 7], [3, 5], 8, { done: 7, lost: 0 }]);
  assert.deepStrictEqual(C.mergeEdits(await J(b0), await J(b0), await J(g1)), { done: 0, lost: 0 });
  // 改动记录：改了能认出来，改回去就不算改动
  const o0 = clone(save); o0.actors._data["@a"][1]._skills = { "@c": 9, "@a": [2, 5] }; o0.actors._data["@a"][1]._name = "A";
  const B = await J(o0), M = await J(o0), act = M.actors._data["@a"][1], sk = act._skills["@a"], D = C.diffOf(B, M); assert.strictEqual(D.changed.size, 0);
  M.party._gold = 9; D.check(M.party, "_gold", 9); assert.deepStrictEqual([D.was(M.party, "_gold").v, D.changed.size], [5, 1]);
  M.party._gold = 5; D.check(M.party, "_gold", 5); delete M.party._items[1]; D.check(M.party._items, 1, undefined); assert(D.changed.get(M.party._items).has("1")); M.party._items[1] = 2; D.check(M.party._items, 1, 2); assert.strictEqual(D.changed.size, 0);
  sk.unshift(1); D.check(sk); assert.deepStrictEqual([D.was(sk, 1).v, D.was(sk, 5).v, D.changed.size], [false, true, 1]); sk.shift(); sk.reverse(); D.check(sk); assert.strictEqual(D.changed.size, 0);
  M.variables._data.push(null, 4); delete M.party._items[1]; const D2 = C.diffOf(B, M); assert.deepStrictEqual([[...D2.changed.get(M.variables._data)], [...D2.changed.get(M.party._items)], D2.changed.size], [["3"], ["1"], 2]);
  const F1 = await J(o0); sk.push(7); C.mergeEdits(B, M, F1); assert.deepStrictEqual([F1.actors._data["@a"][1]._skills["@a"], F1.party._items], [[2, 5, 7], {}]);
  { // 在游戏文件夹里找存档
    const cut = re => re.exec(html.replace(/\r\n/g, "\n"))[0];
    const { readFolder, isSave } = new Function(cut(/const DBFILES = .*/) + cut(/const SAVE = [\s\S]*?(?=const noSave)/) + "const from = f => f;" + cut(/const SKIP = [\s\S]*?(?=\/\* ---- 记住的文件夹)/) + "return { readFolder, isSave };")();
    for (const n of ["Save01.rvdata2", "file0.rmmzsave", "autosave.rvdata2", "quicksave2.rxdata", "Save_1.rvdata", "SaveFile3.rvdata2", "1-1-LT1.save", "auto-1-LT1.save"]) assert(isSave({ name: n }), n);
    for (const n of ["Actors.rvdata2", "System.rvdata2", "Map001.rvdata2", "global.rpgsave", "config.rpgsave", "persistent", "savedata.txt"]) assert(!isSave({ name: n }), n);
    const dir = (name, o) => ({ kind: "directory", name, getDirectoryHandle: async n => { if (!o[n] || o[n] === 1) throw new Error("NotFound"); return dir(n, o[n]); }, values: async function* () { if (o.bad) throw new Error("读不了"); for (const [k, v] of Object.entries(o)) yield v === 1 ? { kind: "file", name: k, getFile: async () => ({ name: k }) } : dir(k, v); } });
    const names = async (o, tick = () => {}) => (await readFolder(dir("game", o), tick)).map(f => f.name);
    assert.deepStrictEqual(await names({ Data: { "Actors.rvdata2": 1 }, "Save01.rvdata2": 1, old: { "Save02.rvdata2": 1 } }), ["Save01.rvdata2", "Actors.rvdata2"]); // 固定位置有存档就不往下翻
    assert.deepStrictEqual(await names({ Data: { "Actors.rvdata2": 1 }, UserData: { slot: { "Save01.rvdata2": 1, "Items.rvdata2": 1 } } }), ["Actors.rvdata2", "Save01.rvdata2"]); // 只有游戏数据时继续找存档，别的数据不混进来
    assert.deepStrictEqual(await names({ a: { Data: { "Actors.json": 1 } }, img: { "file1.rpgsave": 1 } }), ["Actors.json"]);
    assert.deepStrictEqual(await names({ Data: { "Actors.rvdata2": 1 }, locked: { bad: 1 } }), ["Actors.rvdata2"]); // 某个子文件夹读不了，名称数据还在
    await assert.rejects(names({ "x.txt": 1 }, () => { throw new Error("canceled"); }), /canceled/);
  }
  console.log("通用格式测试通过");

  // 真实游戏
  const dir = process.argv[2]; if (!dir) return;
  const pack = path.join(dir, "Game.rgss3a"), fh = fs.openSync(pack, "r");
  const file = { size: fs.statSync(pack).size, slice: (a, b) => ({ arrayBuffer: async () => { const o = Buffer.alloc(b - a), n = fs.readSync(fh, o, 0, b - a, a); return new Uint8Array(o.subarray(0, n)).slice().buffer; } }) };
  console.time("读取游戏数据"); const g = await C.buildNames(await C.readArchive(file), "游戏"); console.timeEnd("读取游戏数据");
  console.log(Object.fromEntries(["items", "weapons", "armors", "skills", "variables", "switches", "maps", "events"].map(k => [k, Object.keys(g[k]).length])), "名称数据", Math.round(JSON.stringify(g).length / 1024) + "KB");
  for (const f of fs.readdirSync(dir).filter(f => /^Save\d+\.rvdata2$/i.test(f))) {
    const raw = new Uint8Array(fs.readFileSync(path.join(dir, f))), s = await C.decode(raw), m = C.model(s); assert(s.exact, "必须逐字节无损"); eq(await s.encode(), raw);
    console.log(f, "版本匹配:", m.version === g.version, "金钱:", C.get(m.party, "gold"), "物品:", C.pairs(m.bags.items).map(([k, v]) => g.items[k][0] + "×" + v).join(" "));
    const n0 = C.get(m.party, "gold"); C.set(m.party, "gold", C.mkInt(true, "7654321")); C.putPair(m.bags.items, 5, 9); C.setAt(m.variables, 60, 3); assert(C.setLevel(m, m.actors[0], 20, g));
    const s2 = await C.decode(await s.encode()), m2 = C.model(s2); assert(s2.exact);
    assert.strictEqual(C.get(m2.party, "gold"), 7654321); assert.strictEqual(new Map(C.pairs(m2.bags.items)).get(5), 9); assert.strictEqual(C.list(m2.variables)[60], 3); assert.strictEqual(C.get(m2.actors[0], "level"), 20);
    const f3 = await C.decode(raw), m3 = C.model(f3); C.set(m3.party, "steps", 123456); C.putPair(m3.bags.items, 7, 3); // 假装游戏又存了一次
    const r3 = C.mergeEdits((await C.decode(raw)).root, s.root, f3.root), s3 = await C.decode(await f3.encode()), m4 = C.model(s3); assert(s3.exact);
    assert.deepStrictEqual([C.get(m4.party, "gold"), C.get(m4.party, "steps"), new Map(C.pairs(m4.bags.items)).get(5), new Map(C.pairs(m4.bags.items)).get(7), C.list(m4.variables)[60], C.get(m4.actors[0], "level"), r3.lost], [7654321, 123456, 9, 3, 3, 20, 0]);
    console.log("  修改测试通过（只在内存里，原存档未动，原金钱 " + n0 + "）");
  }
})().catch(e => { console.error("失败:", e); process.exit(1); });
