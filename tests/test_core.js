// Node tests: extract core from index.html
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.match(/\/\*CORE_START\*\/([\s\S]*?)\/\*CORE_END\*\//)[1];
eval(core);
const C = globalThis.SubCore;
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log("FAIL:", name); } }
function eq(name, a, b) { ok(name + " (" + JSON.stringify(a) + " vs " + JSON.stringify(b) + ")", a === b); }

// time
eq("parseTime srt", C.parseTime("00:01:02,500"), 62500);
eq("parseTime vtt short", C.parseTime("01:02.500"), 62500);
eq("fmtTime", C.fmtTime(62500, ","), "00:01:02,500");
eq("fmtAss", C.fmtAss(62500), "0:01:02.50");

// parse SRT / VTT / ASS / TXT
const srt = "1\n00:00:01,000 --> 00:00:04,000\n你好世界\n\n2\n00:00:04,500 --> 00:00:08,000\n第二句\n雙行\n";
let r = C.parse("a.srt", srt);
eq("srt count", r.cues.length, 2); eq("srt text", r.cues[0].text, "你好世界"); eq("srt multiline", r.cues[1].text, "第二句\n雙行");
const vtt = "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nHello <b>world</b>\n";
r = C.parse("a.vtt", vtt); eq("vtt count", r.cues.length, 1); eq("vtt strip tags", r.cues[0].text, "Hello world");
const ass = "[Script Info]\nTitle: x\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\nDialogue: 0,0:00:01.00,0:00:04.00,Default,,0,0,0,,{\\pos(10,10)}你好\\N世界\n";
r = C.parse("a.ass", ass); eq("ass count", r.cues.length, 1); eq("ass text", r.cues[0].text, "你好\n世界"); eq("ass start", r.cues[0].start, 1000);
r = C.parse("a.txt", "第一行\n第二行\n"); eq("txt count", r.cues.length, 2); eq("txt auto timing", r.cues[1].start, 3500);
r = C.parse("a.txt", "[00:05] 有時間\n"); eq("txt timestamp", r.cues[0].start, 5000);
eq("detect vtt", C.detectFormat("", "WEBVTT\n\n"), "vtt");
eq("detect ass", C.detectFormat("", "[Events]"), "ass");

// export roundtrip
const cues = [{start:1000,end:4000,text:"你好",text2:"Hello"},{start:4500,end:8000,text:"世界",text2:"World"}];
let back = C.parse("x.srt", C.toSRT(cues, "single"));
eq("srt roundtrip count", back.cues.length, 2); eq("srt roundtrip time", back.cues[1].start, 4500); eq("srt roundtrip text", back.cues[0].text, "你好");
back = C.parse("x.vtt", C.toVTT(cues, "bilingual"));
eq("vtt bilingual", back.cues[0].text, "你好\nHello");
back = C.parse("x.ass", C.toASS(cues, "bilingual", "church"));
eq("ass roundtrip", back.cues[0].text, "你好\nHello"); eq("ass roundtrip time", back.cues[1].end, 8000);
ok("ass style church size", C.toASS(cues, "single", "church").includes(",34,"));
ok("txt export", C.toTXT(cues, "single").includes("[00:00:01] 你好"));
eq("export second only", C.parse("x.srt", C.toSRT(cues, "second")).cues[0].text, "Hello");

// transforms
eq("offset", C.offset(cues, 500)[0].start, 1500);
eq("offset clamp 0", C.offset(cues, -5000)[0].start, 0);
eq("scale", C.scale(cues, 2)[0].end, 8000);
let m = C.mergeNext(cues, 0); eq("merge count", m.length, 1); eq("merge end", m[0].end, 8000); eq("merge text2", m[0].text2, "Hello\nWorld");
let sp = C.splitCue([{start:0,end:4000,text:"你好世界朋友",text2:"Hello world friend"}], 0);
eq("split count", sp.length, 2); eq("split mid", sp[0].end, 2000); ok("split text", sp[0].text.length > 0 && sp[1].text.length > 0);
let fx = C.fixOverlaps([{start:0,end:5000,text:"a",text2:""},{start:4000,end:6000,text:"b",text2:""}]);
eq("fix overlap", fx[0].end, 4000);
let dual = C.mergeBilingual(cues, [{start:1100,end:4000,text:"Hello!",text2:""}], false);
eq("dual by order", dual[0].text2, "Hello!"); eq("dual missing blank", dual[1].text2, "");
dual = C.mergeBilingual(cues, [{start:4600,end:8000,text:"World!",text2:""}], true);
eq("dual by time", dual[1].text2, "World!");
let gl = C.applyGlossary(cues, "Hello=你好呀\nWorld=世界呀");
eq("glossary", gl[0].text2, "你好呀");

// 繁簡
eq("t2s basic", C.convert("繁體中文學習", "t2s"), "繁体中文学习");
eq("s2t basic", C.convert("繁体中文学习", "s2t"), "繁體中文學習");
eq("t2s phrase HK", C.convert("軟件同網絡", "t2s"), "软件同网络");
eq("s2t phrase HK", C.convert("软件和网络", "s2t"), "軟件和網絡");
eq("t2s church", C.convert("教會崇拜耶穌", "t2s"), "教会崇拜耶稣");
eq("convert keeps english", C.convert("Hello 世界", "t2s"), "Hello 世界");

// output modes
let out = C.applyOutput([{start:0,end:1000,text:"繁體",text2:"Trad"}], "hans");
eq("out hans", out.cues[0].text, "繁体"); eq("out hans mode", out.exportMode, "single");
out = C.applyOutput([{start:0,end:1000,text:"繁体",text2:""}], "hant-hans");
eq("out hant-hans line1", out.cues[0].text, "繁體"); eq("out hant-hans line2", out.cues[0].text2, "繁体");
out = C.applyOutput(cues, "en"); eq("out en mode", out.exportMode, "second");

// checks
let iss = C.check([{start:0,end:5000,text:"a",text2:""},{start:4000,end:6000,text:"b",text2:""}]);
ok("check overlap", iss.some(i => i.type === "overlap"));
iss = C.check([{start:0,end:3000,text:"x".repeat(50),text2:""}]);
ok("check longline", iss.some(i => i.type === "longline"));
iss = C.check([{start:0,end:1000,text:"呢句說話真係好長好長好長好長好長好長好長好長",text2:""}]);
ok("check fast cps", iss.some(i => i.type === "fast"));
iss = C.check([{start:0,end:300,text:"短",text2:""}]);
ok("check short", iss.some(i => i.type === "short"));
iss = C.check([{start:0,end:3000,text:"",text2:""}]);
ok("check empty", iss.some(i => i.type === "empty"));
iss = C.check(cues); eq("check clean", iss.length, 0);

// v1.1 speaker / transcription segments / summary
eq("speaker bracket", C.extractSpeaker("[講者1] 你好").speaker, "講者1");
eq("speaker bracket text", C.extractSpeaker("[講者1] 你好").text, "你好");
eq("speaker prefix", C.extractSpeaker("講者A：早晨").speaker, "講者A");
eq("speaker english", C.extractSpeaker("Speaker 2: Hello").speaker, "Speaker2");
eq("speaker none", C.extractSpeaker("普通一句").speaker, "");
r = C.parse("a.srt", "1\n00:00:01,000 --> 00:00:03,000\n[主持] 歡迎大家\n\n2\n00:00:03,500 --> 00:00:06,000\n講者2：多謝邀請\n");
eq("srt speaker parse", r.cues[0].speaker, "主持");
eq("srt speaker parse2", r.cues[1].speaker, "講者2");
eq("srt speaker text clean", r.cues[1].text, "多謝邀請");
const assSpk = "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\nDialogue: 0,0:00:01.00,0:00:04.00,Default,嘉賓,0,0,0,,你好\n";
eq("ass speaker name field", C.parse("a.ass", assSpk).cues[0].speaker, "嘉賓");
const spkCues = [{start:0,end:3000,text:"你好",text2:"Hello",speaker:"主持"},{start:3500,end:6000,text:"早晨",text2:"Morning",speaker:"嘉賓"}];
ok("export speaker srt", C.toSRT(spkCues,"single",{includeSpeaker:true}).includes("[主持] 你好"));
ok("export no speaker default", !C.toSRT(spkCues,"single").includes("[主持]"));
ok("export speaker ass name", C.toASS(spkCues,"single","youtube",{includeSpeaker:true}).includes("Default,主持,"));
ok("export speaker txt", C.toTXT(spkCues,"bilingual",{includeSpeaker:true}).includes("[嘉賓] 早晨"));
eq("rename speakers", C.renameSpeakers(spkCues,"主持=司儀\n嘉賓=講員")[1].speaker, "講員");
eq("offset keeps speaker", C.offset(spkCues,500)[0].speaker, "主持");
eq("scale keeps speaker", C.scale(spkCues,2)[1].speaker, "嘉賓");
eq("split keeps speaker", C.splitCue(spkCues,0)[1].speaker, "主持");
eq("merge keeps speaker", C.mergeNext(spkCues,0)[0].speaker, "主持");
eq("fixOverlaps keeps speaker", C.fixOverlaps(spkCues)[0].speaker, "主持");
eq("glossary keeps speaker", C.applyGlossary(spkCues,"Hello=你好呀")[0].speaker, "主持");
eq("applyOutput keeps speaker", C.applyOutput(spkCues,"hans").cues[1].speaker, "嘉賓");
eq("mergeBilingual keeps speaker", C.mergeBilingual(spkCues,[{start:0,end:1,text:"Hi",text2:""}],false)[0].speaker, "主持");
let seg = C.segmentsToCues([{start:0.5,end:2.25,text:" 你好世界 "},{start:3,end:3,text:"第二句"},{start:5,end:7,text:"  "}]);
eq("segments count filters empty", seg.length, 2);
eq("segments ms", seg[0].start, 500); eq("segments end ms", seg[0].end, 2250);
ok("segments end>start fixed", seg[1].end > seg[1].start);
eq("segments bad input", C.segmentsToCues(null).length, 0);
eq("segments speaker", C.segmentsToCues([{start:0,end:1,text:"[講者1] 喂"}])[0].speaker, "講者1");
const sumCues = [];
for (let i=0;i<16;i++) sumCues.push({start:i*4000,end:i*4000+3000,text:(i%2?"字幕翻譯好重要，字幕要校對":"歡迎收睇字幕教學，翻譯練習"),text2:"",speaker:i%2?"嘉賓":"主持"});
let sum = C.summarizeLocal(sumCues);
eq("summary cueCount", sum.cueCount, 16);
ok("summary keywords has 字幕", sum.keywords.some(k=>k.word==="字幕"));
ok("summary points 1..5", sum.points.length>=1 && sum.points.length<=5);
ok("summary chapters", sum.chapters.length>=1 && sum.chapters[0].start===0);
eq("summary speakers", sum.speakers["主持"], 8);
ok("formatSummary md", C.formatSummary(sum).includes("## 關鍵詞") && C.formatSummary(sum).includes("[00:00:00]"));
eq("summary empty safe", C.summarizeLocal([]).cueCount, 0);
ok("transcription endpoint in code", html.includes("/audio/transcriptions") && html.includes("whisper-large-v3-turbo"));
ok("dual column in code", html.includes("dualcol"));
ok("resolve offset in code", html.includes("3600000"));

// v1.2 check profiles + safe extend
ok("profiles exist", !!C.PROFILES.easy && C.PROFILES.easy.maxCps===12 && C.PROFILES.shorts.maxChars===24);
iss=C.check([{start:0,end:9000,text:"你好",text2:""}],{profile:"general"});
ok("check longdur", iss.some(i=>i.type==="longdur"));
iss=C.check([{start:0,end:2000,text:"你好",text2:""},{start:2050,end:4000,text:"世界",text2:""}]);
ok("check smallgap", iss.some(i=>i.type==="smallgap"&&i.gap===50));
iss=C.check([{start:0,end:3000,text:"一\n二\n三",text2:""}]);
ok("check manylines", iss.some(i=>i.type==="manylines"));
iss=C.check([{start:0,end:2000,text:"呢句字幕有好多好多字要慢慢睇先睇得晒呀真係要慢慢睇",text2:""}],{profile:"easy"});
ok("easy profile stricter cps", iss.some(i=>i.type==="fast"));
let ext=C.extendShort([{start:0,end:500,text:"你好世界歡迎收睇",text2:"",speaker:"主持"},{start:5000,end:8000,text:"下一句",text2:""}],{profile:"easy"});
eq("extend changed",ext.changed,1); ok("extend reaches easy min",ext.cues[0].end>=1800);
ok("extend keeps speaker",ext.cues[0].speaker==="主持");
ext=C.extendShort([{start:0,end:500,text:"好長好長好長好長好長好長好長好長",text2:""},{start:1000,end:4000,text:"下一句",text2:""}],{profile:"easy"});
ok("extend never overlaps",ext.cues[0].end<=1000-120);
ext=C.extendShort([{start:0,end:500,text:"短",text2:""}],{profile:"general"});
ok("extend last cue",ext.cues[0].end>=1000&&ext.changed===1);
ext=C.extendShort([{start:0,end:3000,text:"你好",text2:""}],{profile:"general"});
eq("extend none when fine",ext.changed,0);
ok("profile UI in code", html.includes("profileSel")&&html.includes("extendBtn"));

// i18n parity: extract keys per language block
function langKeys(lang) {
  const start = html.indexOf('"' + lang + '":{');
  const seg = html.slice(start, html.indexOf("\n}", start));
  return new Set([...seg.matchAll(/(?:^|[,{])\s*([a-zA-Z_][a-zA-Z0-9_]*):/g)].map(m => m[1]));
}
const kh = langKeys("zh-Hant"), ks = langKeys("zh-Hans"), ke = langKeys("en");
eq("i18n hant=hans count", kh.size, ks.size);
eq("i18n hant=en count", kh.size, ke.size);
ok("i18n keys >= 80", kh.size >= 80);
[...kh].forEach(k => { if (!ks.has(k) || !ke.has(k)) { fail++; console.log("FAIL i18n missing", k); } });
// every data-i18n key exists
const used = new Set([...html.matchAll(/data-i18n="([a-zA-Z]+)"/g)].map(m => m[1]));
[...used].forEach(k => { if (!kh.has(k)) { fail++; console.log("FAIL data-i18n not in table", k); } });
ok("data-i18n all defined", [...used].every(k => kh.has(k)));

// offline: no external resources
ok("no external http src/href", !/(src|href)="https?:\/\//.test(html));
ok("no CDN", !/cdn\.|googleapis|unpkg|jsdelivr/.test(html));
ok("single file size sane", html.length < 300000);
ok("aria present", (html.match(/aria-/g) || []).length >= 10);
ok("key cap 5 in code", html.includes("state.keys.length>=5"));
ok("local providers present", html.includes("11434") && html.includes("1234"));
ok("free-first order ollama before groq", html.indexOf("id:\"ollama\"") < html.indexOf("id:\"groq\""));
ok("ad-free: no ad slot/close/adsense in code", !/adSlot|adClose|adLabel|adsense|廣告（示範位）|广告（示范位）/.test(html));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
