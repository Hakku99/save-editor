"""运行: python -I test_renpy.py [存档.save ...]   需要 node。只读取给出的存档，修改在临时文件夹里做。
用 Python 自己的 pickle 解析器对比修改前后：除了改动的值，内容和引用关系都必须完全相同。存档里的类一律用空壳代替，不执行任何代码。"""
import collections, io, json, os, pickle, subprocess, sys, tempfile, types, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
JS = r"""
const fs=require("fs"),m={exports:{}},[,,html,src,dst]=process.argv;
new Function("module",/<script id="core">([\s\S]*?)<\/script>/.exec(fs.readFileSync(html,"utf8"))[1])(m);const C=m.exports;
(async()=>{const raw=new Uint8Array(fs.readFileSync(src)),d=await C.decode(raw);
if(!Buffer.from(await d.encode()).equals(Buffer.from(raw)))throw Error("未修改时必须原样返回");
const NEW={int:["-1","255","2147483648","-99999999999999999999"],float:["2.5"],str:["新值😀"],bool:[true]},n={},seen=new Set(),todo=[["",d.root]],log=[];
for(let i=0;i<todo.length&&i<20000;i++){const[p,v]=todo[i];if(seen.has(v))continue;seen.add(v);
 for(const[k,c,w]of C.kids(v)){if(c instanceof C.PLeaf){if(!NEW[c.type]||(n[c.type]|0)>=12||k.startsWith("（"))continue;
  const t=NEW[c.type][(n[c.type]|0)%NEW[c.type].length],old=String(c.val);n[c.type]=(n[c.type]|0)+1;const x=C.parseLeaf(c,t);w(x);log.push([c.type,old,String(x.val)]);}
 else if(c instanceof C.PObj)todo.push([p+"/"+k,c]);}}
const t0=Date.now(),out=await d.encode();fs.writeFileSync(dst,out);await C.decode(out);
console.log(JSON.stringify({label:d.label,note:!!d.note,log,ms:Date.now()-t0}));})().catch(e=>{console.error(e);process.exit(1)});
"""

class Stub:
    def __new__(cls, *a, **k):
        o = object.__new__(cls); o.parts = [("args", a, k)]; return o
    def __init__(self, *a, **k): pass
    def __setitem__(self, k, v): self.parts.append(("set", k, v))
    def append(self, v): self.parts.append(("add", v))
    def extend(self, v): self.parts += [("add", x) for x in v]
    add = append
    def __setstate__(self, s): self.parts.append(("state", s))

class Loader(pickle.Unpickler):
    made = {}
    def find_class(self, mod, name):
        return self.made.setdefault((mod, name), type(name, (Stub,), {"__module__": mod}))

def log_of(path):
    with zipfile.ZipFile(path) as z:
        assert z.testzip() is None
        return Loader(io.BytesIO(z.read("log")), encoding="utf-8", errors="surrogateescape").load(), {i: z.read(i) for i in z.namelist()}

def diff(a, b):
    """两张对象图同步遍历，返回不同的叶子；容器必须一一对应（引用关系一致）。"""
    out, fwd, back, todo = [], {}, {}, [(a, b)]
    while todo:
        x, y = todo.pop()
        assert type(x) is type(y), (type(x), type(y))
        if isinstance(x, (Stub, list, dict, set, tuple)):
            if x == () : assert y == (); continue
            if id(x) in fwd or id(y) in back:
                assert fwd.get(id(x)) == id(y) and back.get(id(y)) == id(x), "引用关系变了"
                continue
            fwd[id(x)], back[id(y)] = id(y), id(x)
            if isinstance(x, Stub): x, y = x.parts, y.parts
            if isinstance(x, dict): x, y = [i for p in x.items() for i in p], [i for p in y.items() for i in p]
            assert len(x) == len(y)
            if isinstance(x, set):
                if not any(isinstance(i, (Stub, tuple)) for i in x): assert x == y
                continue
            todo += zip(x, y)
        elif x != y and not (x != x and y != y): out.append((x, y))
    return out

def check(path):
    with tempfile.TemporaryDirectory() as t:
        js, dst = os.path.join(t, "e.js"), os.path.join(t, "out.save")
        open(js, "w", encoding="utf-8").write(JS)
        r = subprocess.run(["node", js, os.path.join(HERE, "index.html"), path, dst], capture_output=True, text=True, encoding="utf-8")
        assert r.returncode == 0, r.stderr
        info = json.loads(r.stdout)
        (a, fa), (b, fb) = log_of(path), log_of(dst)
        conv = {"int": int, "float": float, "str": str, "bool": lambda v: v == "true"}
        want = collections.Counter((k, conv[k](n)) for k, o, n in info["log"] if conv[k](o) != conv[k](n))
        got = collections.Counter((type(y).__name__, y) for x, y in diff(a, b))
        assert got == want, (got - want, want - got)
        assert "signatures" not in fb and {k: v for k, v in fa.items() if k not in ("log", "signatures")} == {k: v for k, v in fb.items() if k != "log"}
        print("通过", os.path.basename(path), info["label"], f"改了 {want.total()} 处，其余完全相同")

def synthetic(path, proto):
    mod = types.ModuleType("fakegame"); sys.modules["fakegame"] = mod
    class Item: pass
    class RList(list): pass
    for c in (Item, RList): c.__module__, c.__qualname__ = "fakegame", c.__name__; setattr(mod, c.__name__, c)
    i = Item(); i.name, i.price, i.me = "药水", 30, i
    s = "".join(["sha", "red"])  # 同一个字符串既当键又当值，改值不能连带改键
    bag = RList([i, i, 5]); bag.tag = s
    roots = {"store.money": 100, "store.rate": 0.5, "store.ok": False, "store.big": 2 ** 70, "store.neg": -300, "store.a": s, "store.b": s, "store." + s: {s: s, (1, 2): 3}, "store.bag": bag, "store.t": (1, "x", None)}
    log = Item(); log.log, log.bag = [], bag
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("json", "{}"); z.writestr("extra_info", "中文".encode()); z.writestr("renpy_version", "Ren'Py test"); z.writestr("log", pickle.dumps((roots, log), proto)); z.writestr("signatures", "signature x y")

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    with tempfile.TemporaryDirectory() as t:
        for proto in range(1, 6):
            f = os.path.join(t, f"protocol{proto}-LT1.save"); synthetic(f, proto); check(f)
    for f in sys.argv[1:]: check(f)
