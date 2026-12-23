# 字幕三語通 Trilingual Subtitle Assistant v1.2.0

> 名稱候選：**字幕三語通（推薦）**／字幕翻譯坊／三語字幕台 SubTri。現用工作名「字幕三語通」，採用前查商標／域名／社交帳號。圖示：三行字幕＋地球點，深灰藍影院感（`icon.svg`、`icons/`）。

## 繁體中文（香港）

繁體／簡體／英文三語字幕本機處理工具，單檔 `index.html` 離線可用，唔使安裝、唔上傳。

**一般模式三步**：① 匯入 SRT／VTT／ASS／TXT（拖放、揀檔、貼上、範例），或揀影片／音檔用自帶免費 Key 轉寫成字幕 → ② 揀輸出大卡（繁體／簡體／英文／繁＋英／簡＋英／繁＋簡）→ ③ 預覽修正、下載 SRT／VTT／ASS／TXT（附 Final Cut Pro／Premiere／DaVinci Resolve 匯入指引同 Resolve +1 小時偏移）。

**功能**
- 逐句編輯（時間、第一行、第二行譯文）、合併下一句、分割、刪除、加句
- 時間軸修正：整體偏移（毫秒）、倍速、排序＋修重疊、逐句改時間
- 繁簡轉換常用表＋香港用字詞彙（軟件／網絡／私隱等），本機即時，唔使網絡
- 雙語字幕合併：匯入第二份字幕按句序或最近時間對齊，上下雙行匯出
- 檢查：重疊、一行太長、閱讀太快（每秒字數）、顯示太短／太長、同下一句太貼、行數太多、空句，撳警告跳去嗰句；檢查設定檔（一般／長者・SEN・小朋友慢讀／廣播課程／直式短片）按觀眾調行長、閱讀速度、顯示時間同最小間距，記住選擇；「安全延長太短字幕」只用下一句前空位、唔造成重疊，先入歷史快照可還原
- 影片預覽同步：揀本機影片（唔上傳），播放高亮當前句，撳句跳播，字幕覆蓋預覽
- 樣式範本：YouTube／教會大字／電影／SEN 低刺激／兒童大字（ASS 匯出＋預覽字體）
- 影音轉字幕：影片／音檔用自帶免費 Key（Groq 優先，OpenAI 相容轉寫）生成字幕句，送出前確認上傳同額度；無 Key 引導申請免費 Key 或本地 Whisper 轉 SRT 再匯入，唔扮本機轉寫
- 講者分離（手動／半自動）：認 [講者1]／講者A：／Speaker 1:／ASS 講者欄，逐句改名、批量改名、匯出可包講者標籤；唔係 AI 聲紋辨識
- 內容摘要：本機抽取式摘要（關鍵詞／重點句／章節時間點）唔使 Key 唔上傳；可選 AI 摘要（本地 Agent 優先）
- 雙語雙欄編輯（闊屏左右、手機上下）；進階模式：批量檔處理（逐檔狀態＋全部下載）、詞彙表、歷史快照還原
- 三語介面（繁體預設／简体／English，即時切換記住選擇）、字體三檔、高對比、減少動畫、鍵盤與螢幕閱讀器（aria）、長者／SEN／小朋友模式
- 私隱：全部只存裝置，一鍵清除
- 冇廣告版、免費、任何人都可以用：唔賣廣告、冇廣告位、冇付費牆

**翻譯（誠實降級）**
- 無 Key：唔扮機器翻譯。繁簡本機轉換照用；英文手動填第二行。
- AI Key 最多 5 個，只存裝置（預設只存今次，勾選先記住），絕不上傳後端（無後端）。逐句翻譯保留時間軸，送出前確認，費用由用戶帳戶承擔。
- 免費優先：本地 Ollama／LM Studio（完全唔上傳）→ Groq／OpenRouter `:free` 免費額度唔綁卡 → 自訂 OpenAI 相容（付費可選，明示收費）。程式內有逐步申請引導同測試連線。

**限制**：繁簡表係常用字詞表，唔及 OpenCC 全詞庫，專有名詞請用詞彙表＋人工校對；ASS 複雜特效只保留基本樣式；影音轉寫要自帶 Key 上傳供應商（非本機），或本地工具轉 SRT 匯入；講者係手動整理唔係聲紋辨識；翻譯質素靠所選模型，重要內容請校對。

**測試**：`node tests/test_core.js`（119 項）、`python3 tests/browser_test.py`（三尺寸截圖＋流程）。

## 简体中文

繁体／简体／英文三语字幕本机处理工具，单档 `index.html` 离线可用，不用安装、不上传。

一般模式三步：① 导入 SRT／VTT／ASS／TXT，或选影片／音频用自带免费 Key 转写 → ② 选输出（繁体／简体／英文／双语）→ ③ 预览修正、下载。含讲者标签整理（手动／半自动，非声纹辨识）、本机摘要（关键词／重点句／章节）、双语双栏编辑、批量全部下载、剪辑软件导出指引。繁简转换在本机做；英文翻译手动填，或用自带 AI Key（最多 5 个，只存设备，免费优先：本地 Ollama／LM Studio → Groq／OpenRouter 免费额度 → 付费可选明示）。无 Key 不假装机器翻译。含时间轴偏移／倍速、合并分割、双语合并、重叠／行长／阅读速度检查、影片预览同步高亮、样式范本、批量、词汇表、历史、三语界面、长者／SEN／小朋友模式、一键清除本机资料。无广告版、免费、任何人都可用：不卖广告、无广告位、无付费墙。

## English

Local-first Traditional / Simplified / English subtitle tool. Single-file `index.html`, works offline, no install, no uploads.

Three steps: ① import SRT/VTT/ASS/TXT, or transcribe video/audio with your own free key → ② choose output (Traditional / Simplified / English / bilingual) → ③ preview, fix, download. Includes speaker-label tidying (manual/semi-automatic, not voice diarisation), local extractive summary (keywords/key lines/chapters), two-column bilingual editing, batch download-all, and editing-software export guidance (Final Cut Pro / Premiere / DaVinci Resolve). Traditional↔Simplified conversion runs locally; English is manual or via your own AI key (max 5, device-only, free first: local Ollama/LM Studio → Groq/OpenRouter free tiers → paid optional, clearly labelled). No key = no fake machine translation. Includes timeline offset/speed, merge/split, bilingual merge, audience check profiles (general / elder-SEN-child slow read / broadcast-course / vertical shorts: line length, reading speed, duration, minimum gap) with safe extend-short-cues (uses only the gap before the next cue, never overlaps, restorable), local video preview with synced highlighting, style templates, batch, glossary, history, trilingual UI, elder/SEN/child modes, one-click local data wipe. Ad-free and free for everyone: no ads, no ad slots, no paywall.

## License

MIT (see LICENSE). 只借鑑現有產品設計模式，不抄程式碼或品牌。
