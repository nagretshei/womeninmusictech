/* Women in Music Tech — 資料檔
 * 新增人物：在 PEOPLE 加一筆（hall 決定放哪個展廳），肖像放 web/assets/portraits/<id>.jpg
 * （用 tools/make_portraits.py 產生），exhibit 指定 3D 展品種類（見 objects.js），
 * 小皮講過就填 video（YouTube ID）。時間軸與知識地圖會自動長出來。
 * 史實皆已對照英文維基百科（2026-12 查證）。
 */
var WIMT = window.WIMT = window.WIMT || {};

WIMT.HALLS = [
  { id: "science", color: 0x3c5f73, accent: "#7fc8d6",
    en: "Sound as Science", zh: "聲音的科學",
    subEn: "Mathematics, physics and engineering beneath every sound we hear",
    subZh: "我們聽到的每個聲音底下，都有數學、物理與工程" },
  { id: "pioneers", color: 0x74405a, accent: "#f0a3b8",
    en: "The Electric Pioneers", zh: "電子聲音的先驅",
    subEn: "Antennas, circuits, tape and drones — before synthesizers were common",
    subZh: "天線、電路、磁帶與長音：在合成器普及之前" },
  { id: "future", color: 0x4d4682, accent: "#c6b5ff",
    en: "Synthesizers, Code & the Ear", zh: "合成器、程式與耳朵",
    subEn: "From the Moog to AI voices — and the ear itself as an instrument",
    subZh: "從 Moog 合成器到 AI 歌聲，還有把耳朵本身當成樂器" },
];

WIMT.PEOPLE = [
  /* ───────── Hall I: Sound as Science ───────── */
  { id: "germain", hall: "science", exhibit: "chladni",
    name: "Sophie Germain", zh: "蘇菲·熱爾曼", years: "1776–1831",
    roleEn: "Mathematician & physicist", roleZh: "數學家、物理學家",
    wikiEn: "Sophie_Germain", wikiZh: "索菲·熱爾曼",
    bioEn: "Largely self-taught and barred from university because she was a woman, Germain took on the Paris Academy's challenge to explain Ernst Chladni's vibrating plates — the sand patterns that appear when a metal plate sings. On her third attempt, in 1816, she became the first woman to win a prize from the Academy, laying a foundation of elasticity theory.",
    bioZh: "因為是女性而無法進大學，熱爾曼幾乎全靠自學。巴黎科學院懸賞解釋「克拉尼圖形」：金屬板發聲時，上面的沙子會排出美麗的圖案。她投稿三次，1816 年成為第一位獲得巴黎科學院獎項的女性，奠定了彈性理論的基礎。",
    events: [
      { y: 1816, lane: "sci", en: "First woman to win a prize from the Paris Academy of Sciences, for her theory of vibrating elastic plates (Chladni figures)", zh: "以振動彈性板理論（克拉尼圖形）成為第一位獲巴黎科學院獎的女性" } ],
    exhibitEn: "Chladni plate — click to change the vibration mode and watch the sand move to the silent lines.",
    exhibitZh: "克拉尼板：點一下換一個振動模態，看沙子跑到不振動的節線上。",
    portrait: "germain" },

  { id: "lovelace", hall: "science", exhibit: "engine",
    name: "Ada Lovelace", zh: "艾達·勒芙蕾絲", years: "1815–1852",
    roleEn: "Mathematician & writer", roleZh: "數學家、作家",
    wikiEn: "Ada_Lovelace", wikiZh: "愛達·勒芙蕾絲",
    bioEn: "In her 1843 notes on Charles Babbage's Analytical Engine, Lovelace saw that a machine could manipulate symbols, not just numbers — and imagined that it \"might compose elaborate and scientific pieces of music of any degree of complexity or extent.\" Her notes include what is often called the first published computer program, an algorithm for Bernoulli numbers.",
    bioZh: "1843 年，勒芙蕾絲在替巴貝奇「分析機」寫的筆記裡指出：機器能處理的不只是數字，而是任何符號。她想像這台機器「也許能創作出任何複雜程度與長度的精緻音樂」。筆記中計算白努利數的演算法，常被稱為史上第一個發表的電腦程式。",
    events: [
      { y: 1843, lane: "sci", en: "Notes on the Analytical Engine: machines could one day compose music", zh: "分析機筆記：預言機器有一天能作曲" } ],
    exhibitEn: "Engine of notes — plays a melody computed from Bernoulli numbers, the sequence in her famous Note G.",
    exhibitZh: "音符機：用她筆記 G 裡的白努利數算出一段旋律。",
    portrait: "lovelace" },

  { id: "lamarr", hall: "science", exhibit: "hopping",
    name: "Hedy Lamarr", zh: "海蒂·拉瑪", years: "1914–2000",
    roleEn: "Actress & inventor", roleZh: "演員、發明家",
    wikiEn: "Hedy_Lamarr", wikiZh: "海蒂·拉瑪",
    bioEn: "Hollywood star Hedy Lamarr and composer George Antheil patented a \"Secret Communication System\" in 1942: radio signals that hop between 88 frequencies — the number of keys on a piano — synchronised like two player-piano rolls. Frequency hopping later became part of the spread-spectrum family behind Bluetooth and Wi-Fi. She was inducted into the National Inventors Hall of Fame in 2014.",
    bioZh: "好萊塢明星海蒂·拉瑪與作曲家安塞爾（George Antheil）在 1942 年取得「秘密通訊系統」專利：無線電訊號在 88 個頻率之間跳來跳去，88 正是鋼琴的鍵數，兩端像兩台自動鋼琴的紙卷一樣同步。跳頻後來成為展頻技術的一員，今天的藍牙、Wi-Fi 都是這個家族。2014 年她入選美國國家發明家名人堂。",
    events: [
      { y: 1942, lane: "sci", en: "Frequency-hopping patent with George Antheil (US 2,292,387)", zh: "與安塞爾取得跳頻專利（美國專利 2,292,387）" },
      { y: 2014, lane: "sci", en: "Inducted into the National Inventors Hall of Fame", zh: "入選美國國家發明家名人堂" } ],
    exhibitEn: "Hopping piano rolls — a melody hidden by jumping across 88 keys; only a receiver that knows the sequence can follow it.",
    exhibitZh: "跳頻紙卷：旋律在 88 個鍵之間亂跳，只有知道跳法的接收端才聽得出來。",
    portrait: "lamarr" },

  { id: "lochbaum", hall: "science", exhibit: "tract",
    name: "Carol Lochbaum", zh: "卡蘿·洛赫鮑姆", years: "",
    roleEn: "Bell Labs researcher", roleZh: "貝爾實驗室研究員",
    wikiEn: "https://ccrma.stanford.edu/~jos/pasp/Singing_Kelly_Lochbaum_Vocal_Tract.html", wikiZh: "",
    wikiNoteEn: "She has no Wikipedia page of her own — the link goes to a page about the model that carries her name (Julius O. Smith, CCRMA).",
    wikiNoteZh: "她沒有自己的維基百科條目，連結指向介紹以她命名的模型的頁面（CCRMA，Julius O. Smith）。",
    bioEn: "With John L. Kelly Jr., Carol Lochbaum modelled the human vocal tract as a chain of tubes through which sound waves travel and reflect — the Kelly-Lochbaum model (1962), an early ancestor of physical-modelling synthesis. In 1961 their vocal synthesis, with accompaniment by Max Mathews, made a computer sing \"Daisy Bell\" — the song later echoed by HAL in 2001: A Space Odyssey. Almost nothing about her life has been documented.",
    bioZh: "洛赫鮑姆與凱利（John L. Kelly Jr.）把人的聲道想成一節一節的管子，聲波在裡面前進、反射：這就是 1962 年的 Kelly-Lochbaum 聲道模型，物理建模合成的始祖之一。1961 年，他們的語音合成加上馬修斯（Max Mathews）的伴奏，讓電腦唱出〈Daisy Bell〉，後來《2001 太空漫遊》裡的 HAL 也唱了這首歌。關於她本人的生平，幾乎沒有任何紀錄。",
    events: [
      { y: 1961, lane: "music", en: "A computer sings \"Daisy Bell\" (with Kelly and Max Mathews)", zh: "電腦唱出〈Daisy Bell〉（與凱利、馬修斯合作）" },
      { y: 1962, lane: "sci", en: "Kelly-Lochbaum vocal tract model", zh: "Kelly-Lochbaum 聲道模型" } ],
    exhibitEn: "Singing tube — eight tube sections reshape themselves into vowels to sing the opening of \"Daisy Bell\" (1892, public domain).",
    exhibitZh: "會唱歌的管子：八節管子變換粗細形成母音，唱出〈Daisy Bell〉開頭（1892 年，公眾領域）。",
    portrait: null },

  { id: "daubechies", hall: "science", exhibit: "wavelet",
    name: "Ingrid Daubechies", zh: "英格麗·多貝西", years: "1954–",
    roleEn: "Mathematician & physicist", roleZh: "數學家、物理學家",
    wikiEn: "Ingrid_Daubechies", wikiZh: "英格丽德·多贝希",
    bioEn: "While at Bell Labs, Daubechies published compactly supported orthonormal wavelets in 1988 — small waves that let a signal be taken apart into layers of detail and rebuilt perfectly. A wavelet from this family is used in the JPEG 2000 standard, and wavelets are everyday tools in audio analysis. She was the first woman president of the International Mathematical Union (2011–2014) and the first woman to receive the Wolf Prize in Mathematics (2023).",
    bioZh: "多貝西在貝爾實驗室時，於 1988 年發表了「緊支撐正交小波」：用一組小小的波，把訊號拆成一層一層的細節，還能完美組回去。這個家族的小波用在 JPEG 2000 標準中，也是聲音分析的日常工具。她是國際數學聯盟第一位女性主席（2011–2014），也是第一位獲得沃爾夫數學獎的女性（2023）。",
    events: [
      { y: 1988, lane: "sci", en: "Daubechies wavelets", zh: "發表多貝西小波" },
      { y: 2023, lane: "sci", en: "First woman to receive the Wolf Prize in Mathematics", zh: "第一位獲沃爾夫數學獎的女性" } ],
    exhibitEn: "Wavelet sculpture — hear a sound rebuilt layer by layer, from the coarsest level to the finest detail.",
    exhibitZh: "小波雕塑：聽一個聲音從最粗的層次開始，一層一層加上細節。",
    portrait: "daubechies" },

  { id: "chew", hall: "science", exhibit: "spiral",
    name: "Elaine Chew", zh: "Elaine Chew", years: "",
    roleEn: "Operations researcher & pianist", roleZh: "作業研究學者、鋼琴家",
    wikiEn: "Elaine_Chew", wikiZh: "",
    bioEn: "In her 2000 MIT doctoral thesis, Elaine Chew proposed the Spiral Array: a 3D model in which pitches, chords and keys sit on nested spirals, so that the \"centre of gravity\" of what you hear points to its key. Its real-time algorithms power the MuSA.RT visualiser. She has held posts at IRCAM (CNRS) and Queen Mary University of London and is now a professor of engineering at King's College London, where her work extends to music and the heart.",
    bioZh: "Elaine Chew 在 2000 年的 MIT 博士論文中提出「螺旋陣列」：把音、和弦、調放在一層層的螺旋上，聽到的聲音的「重心」就指向它的調性。這個模型的即時演算法用在視覺化軟體 MuSA.RT。她曾任職 IRCAM（法國國家科學研究中心）與倫敦瑪麗皇后大學，現為倫敦國王學院工程學教授，研究延伸到音樂與心臟。",
    events: [
      { y: 2000, lane: "sci", en: "The Spiral Array model of tonality", zh: "提出調性的螺旋陣列模型" } ],
    exhibitEn: "Spiral of fifths — a chord progression lights up its path on the spiral.",
    exhibitZh: "五度螺旋：一段和弦進行在螺旋上亮出它走過的路。",
    portrait: null },

  /* ───────── Hall II: The Electric Pioneers ───────── */
  { id: "rockmore", hall: "pioneers", exhibit: "theremin", podcastEp: 22, appleEn: "https://podcasts.apple.com/us/podcast/playing-without-touching-clara-rockmore-queen-of/id6810035668?i=1000791383086", appleZh: "https://podcasts.apple.com/us/podcast/%E4%B8%8D%E7%94%A8%E7%A2%B0%E5%B0%B1%E8%83%BD%E6%BC%94%E5%A5%8F-%E7%89%B9%E9%9B%B7%E9%96%80%E7%90%B4%E5%A5%B3%E7%8E%8B%E5%85%8B%E6%8B%89%E6%8B%89-%E7%BE%85%E5%85%8B%E6%91%A9%E7%88%BEclara-rockmore/id6810018279?i=1000791382796",
    name: "Clara Rockmore", zh: "克拉拉·羅克摩爾", years: "1911–1998",
    roleEn: "Theremin virtuoso", roleZh: "特雷門琴演奏家",
    wikiEn: "Clara_Rockmore", wikiZh: "克莱拉·洛克摩尔", video: "llMWP6zcBl0",
    bioEn: "A violin prodigy born in Vilnius, Rockmore turned to the theremin — played without being touched — when tendinitis ended her violin career. She worked with Léon Theremin himself, who built her a custom instrument with a range extended by 1.5 octaves, and developed an aerial fingering technique that made fast, clean classical playing possible. Her 1977 album The Art of the Theremin was produced by Bob and Shirleigh Moog.",
    bioZh: "生於維爾紐斯的小提琴神童，因肌腱炎放下小提琴，轉向「不用碰就能演奏」的特雷門琴。她與發明者特雷門本人合作，特雷門為她改造的琴音域多了一個半八度；她也發展出一套空中指法，讓特雷門琴能乾淨地演奏快速的古典樂句。1977 年的專輯《The Art of the Theremin》由羅伯特與雪莉·穆格夫婦製作。",
    events: [
      { y: 1977, lane: "music", en: "The Art of the Theremin, produced by Bob & Shirleigh Moog", zh: "專輯《The Art of the Theremin》，穆格夫婦製作" } ],
    exhibitEn: "Theremin — press and hold on it, then move left and right to play without touching.",
    exhibitZh: "特雷門琴：按住它，左右移動就能「隔空」演奏。",
    portrait: "rockmore" },

  { id: "barron", hall: "pioneers", exhibit: "circuit", podcastEp: 24, appleEn: "https://podcasts.apple.com/us/podcast/the-first-all-electronic-film-score-bebe-and-louis/id6810035668?i=1000791383105", appleZh: "https://podcasts.apple.com/us/podcast/%E7%AC%AC%E4%B8%80%E9%83%A8%E5%85%A8%E9%9B%BB%E5%AD%90%E9%85%8D%E6%A8%82%E9%9B%BB%E5%BD%B1-%E7%A6%81%E5%BF%8C%E6%98%9F%E7%90%83-%E8%83%8C%E5%BE%8C%E7%9A%84%E5%B7%B4%E5%80%AB%E5%A4%AB%E5%A9%A6bebe-louis-barron/id6810018279?i=1000791382730",
    name: "Bebe Barron", zh: "貝比·巴倫", years: "1925–2008",
    roleEn: "Composer & electronic music pioneer", roleZh: "作曲家、電子音樂先驅",
    wikiEn: "Bebe_Barron", wikiZh: "", video: "Qb26jk5i4Zs",
    bioEn: "With her husband Louis, Bebe Barron ran one of the first electronic music studios in New York, recorded the sounds for John Cage's Williams Mix, and built circuits inspired by cybernetics that were driven until they \"lived\" and died. Their score for Forbidden Planet (1956) was the first entirely electronic score for a commercial film, credited as \"electronic tonalities.\" Bebe was a founding member and the first Secretary of SEAMUS (1985–1987).",
    bioZh: "貝比與丈夫路易斯在紐約經營最早的電子音樂工作室之一，替約翰·凱吉的《Williams Mix》錄製聲音，並受控制論啟發，自己焊電路、讓電路過載到「活起來」再燒毀。1956 年電影《禁忌星球》的配樂，是第一部全電子配樂的商業電影，片頭只能寫成「electronic tonalities（電子音色）」。貝比也是美國電子原音音樂學會 SEAMUS 的創始會員與首任秘書（1985–1987）。",
    events: [
      { y: 1956, lane: "music", en: "Forbidden Planet — the first all-electronic score for a commercial film (with Louis Barron)", zh: "《禁忌星球》：第一部全電子配樂商業電影（與路易斯·巴倫）" },
      { y: 1985, lane: "music", en: "First Secretary of SEAMUS", zh: "擔任 SEAMUS 首任秘書" } ],
    exhibitEn: "Living circuit — a chaotic oscillator that never plays the same thing twice.",
    exhibitZh: "活的電路：一個混沌振盪器，每次發出的聲音都不一樣。",
    portrait: null },

  { id: "oram", hall: "pioneers", exhibit: "oramics", podcastEp: 8, appleEn: "https://podcasts.apple.com/us/podcast/she-drew-sound-onto-film-oramics-inventor-daphne-oram/id6810035668?i=1000788955848", appleZh: "https://podcasts.apple.com/us/podcast/%E7%94%A8%E7%95%AB%E7%9A%84%E7%95%AB%E5%87%BA%E4%B8%80%E9%A6%96%E6%AD%8C-oramics%E7%99%BC%E6%98%8E%E4%BA%BA%E6%88%B4%E8%8A%AC-%E5%A5%A7%E8%98%AD%E5%A7%86/id6810018279?i=1000788956198",
    name: "Daphne Oram", zh: "戴芬·奧蘭姆", years: "1925–2003",
    roleEn: "Composer & inventor", roleZh: "作曲家、發明家",
    wikiEn: "Daphne_Oram", wikiZh: "", video: "lDhnLAkBEok",
    bioEn: "Oram co-founded the BBC Radiophonic Workshop in 1958, then left the BBC in 1959 to set up her own studio at Tower Folly in Kent — the first woman to independently set up and direct a personal electronic music studio. There, with engineer Graham Wrench, she built Oramics: drawings on 35mm film strips are read by light and turned into sound. The machine is now in the Science Museum, London.",
    bioZh: "奧蘭姆在 1958 年共同創辦 BBC 廣播音效工作坊（Radiophonic Workshop），1959 年離開 BBC，在肯特郡的 Tower Folly 自建工作室，是第一位獨立建立並主持個人電子音樂工作室的女性。她和工程師 Graham Wrench 打造了 Oramics：在 35 毫米膠捲上作畫，機器用光讀取線條，變成聲音。這台機器現在收藏在倫敦科學博物館。",
    events: [
      { y: 1958, lane: "music", en: "Co-founds the BBC Radiophonic Workshop", zh: "共同創辦 BBC 廣播音效工作坊" },
      { y: 1959, lane: "sci", en: "Leaves the BBC; begins Oramics, drawn sound on film", zh: "離開 BBC，開始研發把畫變成聲音的 Oramics" } ],
    exhibitEn: "Oramics machine — the hand-drawn curves on the film strips become pitch and loudness.",
    exhibitZh: "Oramics 機器：膠捲上手繪的曲線變成音高與音量。",
    portrait: "oram", portraitNoteEn: "Silhouette by a Wikimedia Commons contributor", portraitNoteZh: "剪影由維基共享資源的貢獻者繪製" },

  { id: "derbyshire", hall: "pioneers", exhibit: "tape", podcastEp: 7, appleEn: "https://podcasts.apple.com/us/podcast/before-synthesizers-she-cut-a-tv-theme-with/id6810035668?i=1000788761966", appleZh: "https://podcasts.apple.com/us/podcast/%E5%90%88%E6%88%90%E5%99%A8%E7%99%BC%E6%98%8E%E5%89%8D-%E5%A5%B9%E7%94%A8%E5%89%AA%E5%88%80%E5%92%8C%E8%86%A0%E5%B8%B6%E5%81%9A%E9%9B%BB%E8%A6%96%E4%B8%BB%E9%A1%8C%E6%9B%B2-%E7%84%A1%E5%90%8D%E8%8B%B1%E9%9B%8Cdelia-derbyshire/id6810018279?i=1000788762210",
    name: "Delia Derbyshire", zh: "黛莉亞·德比夏", years: "1937–2001",
    roleEn: "Composer & electronic musician", roleZh: "作曲家、電子音樂家",
    wikiEn: "Delia_Derbyshire", wikiZh: "", video: "_EBBre6AFj0",
    bioEn: "At the BBC Radiophonic Workshop, Derbyshire realised Ron Grainer's Doctor Who theme in 1963 by recording single plucked strings, white noise and oscillator tones on tape, then cutting, re-speeding and splicing them by hand. Workshop staff had to remain anonymous, and she was not credited on screen until the show's 50th anniversary special. She was later called \"the unsung heroine of British electronic music.\"",
    bioZh: "在 BBC 廣播音效工作坊，德比夏於 1963 年把作曲家 Ron Grainer 的旋律變成《超時空奇俠》（Doctor Who）主題曲：錄下撥弦、白噪音與振盪器音，再把磁帶一段段剪開、變速、手工拼接。工作坊員工必須匿名，她的名字直到影集 50 週年特輯才出現在螢幕上。後人稱她為「英國電子音樂的無名英雌」。",
    events: [
      { y: 1963, lane: "music", en: "Realises the Doctor Who theme from tape splices", zh: "用磁帶剪接做出《超時空奇俠》主題曲" },
      { y: 1968, lane: "music", en: "White Noise, An Electric Storm (with Brian Hodgson and David Vorhaus)", zh: "與 Hodgson、Vorhaus 組成 White Noise，發行《An Electric Storm》" } ],
    exhibitEn: "Tape machine — one plucked note, re-recorded at different tape speeds, becomes a whole bass line.",
    exhibitZh: "磁帶機：一個撥弦音，用不同的帶速播放，就變成一整段低音線。",
    portrait: null },

  { id: "oliveros", hall: "pioneers", exhibit: "cistern", podcastEp: 6, appleEn: "https://podcasts.apple.com/us/podcast/the-woman-who-turned-careful-listening-into/id6810035668?i=1000788589414", appleZh: "https://podcasts.apple.com/us/podcast/%E5%8F%AA%E6%98%AF%E5%BE%88%E8%AA%8D%E7%9C%9F%E8%81%BD-%E5%A5%B9%E7%99%BC%E6%98%8E%E4%BA%86%E4%B8%80%E6%95%B4%E5%A5%97%E5%93%B2%E5%AD%B8-%E6%B7%B1%E5%BA%A6%E8%81%86%E8%81%BD%E7%99%BC%E6%98%8E%E8%80%85-pauline-oliveros/id6810018279?i=1000788589354",
    name: "Pauline Oliveros", zh: "寶琳·奧利維洛斯", years: "1932–2016",
    roleEn: "Composer & accordionist", roleZh: "作曲家、手風琴家",
    wikiEn: "Pauline_Oliveros", wikiZh: "", video: "4fR0ijP8QCM",
    bioEn: "A founding member and later director of the San Francisco Tape Music Center, Oliveros designed the Expanded Instrument System for live electronic processing. In 1988, after descending 14 feet into an underground cistern with an enormous reverberation, she and fellow musicians recorded the album that gave her practice its name: Deep Listening — a way of listening to everything, all the time.",
    bioZh: "奧利維洛斯是舊金山磁帶音樂中心的創始成員，後來擔任主任，也設計了即時電子處理的「擴展樂器系統」。1988 年，她下到地底一座殘響極長的蓄水池裡錄音，這張專輯的名字後來成了她整套實踐的名字：深度聆聽（Deep Listening），隨時隨地，聽見一切。",
    events: [
      { y: 1962, lane: "music", en: "San Francisco Tape Music Center (with Ramón Sender and Morton Subotnick)", zh: "舊金山磁帶音樂中心（與 Sender、Subotnick）" },
      { y: 1988, lane: "music", en: "Deep Listening, recorded in an underground cistern", zh: "在地下蓄水池錄下《Deep Listening》" } ],
    exhibitEn: "The cistern — an accordion chord sent into a very long reverberation. Listen until it is gone.",
    exhibitZh: "蓄水池：一個手風琴和弦送進超長的殘響，聽到它完全消失為止。",
    portrait: "oliveros" },

  { id: "radigue", hall: "pioneers", exhibit: "arp", podcastEp: 27, appleEn: "https://podcasts.apple.com/us/podcast/music-for-slow-listening-drone-pioneer-%C3%A9liane-radigue/id6810035668?i=1000792318207", appleZh: "https://podcasts.apple.com/us/podcast/%E6%85%A2%E6%85%A2%E8%81%BD%E7%9A%84%E9%9B%BB%E5%AD%90%E9%9F%B3%E6%A8%82-%E5%97%A1%E9%B3%B4%E5%A5%B3%E7%8E%8B%E4%BC%8A%E8%8E%89%E5%AE%89-%E5%93%88%E8%BF%AA%E6%A0%BC%C3%A9liane-radigue/id6810018279?i=1000792317990",
    name: "Éliane Radigue", zh: "伊莉安·哈迪格", years: "1932–2026",
    roleEn: "Composer", roleZh: "作曲家",
    wikiEn: "Éliane_Radigue", wikiZh: "", video: "xqTgu-sFcso",
    bioEn: "A student of Pierre Schaeffer and assistant to Pierre Henry, Radigue moved away from musique concrète into feedback and long tape loops, and then into slowly evolving drones on the ARP 2500 synthesizer, which she used almost exclusively for 25 years. Her three-hour Trilogie de la Mort is often called her masterpiece. From the 2000s she turned to acoustic instruments, notably the Naldjorlak cycle (from 2005). She died in Paris in February 2026, aged 94.",
    bioZh: "哈迪格曾是舍費爾（Pierre Schaeffer）的學生、亨利（Pierre Henry）的助理，後來從具象音樂走向回授與長磁帶迴圈，再走向在 ARP 2500 合成器上緩慢變化的長音，一用就是 25 年。三小時的《死亡三部曲》常被視為她的代表作。2000 年代起她轉向原聲樂器創作，代表作有《Naldjorlak》系列（2005 起）。2026 年 2 月於巴黎辭世，享年 94 歲。",
    events: [
      { y: 1974, lane: "music", en: "Adnos I — the beginning of 25 years with the ARP 2500", zh: "《Adnos I》：開始與 ARP 2500 合成器的 25 年" },
      { y: 1998, lane: "music", en: "Trilogie de la Mort released", zh: "《死亡三部曲》發行" },
      { y: 2005, lane: "music", en: "Naldjorlak premieres — her turn to acoustic instruments", zh: "《Naldjorlak》首演，轉向原聲樂器" } ],
    exhibitEn: "ARP drone — two tones a hair apart, beating slowly. Stay for a while.",
    exhibitZh: "ARP 長音：兩個頻率只差一點點的音，慢慢拍動。停留一會兒吧。",
    portrait: "radigue" },

  /* ───────── Hall III: Synthesizers, Code & the Ear ───────── */
  { id: "carlos", hall: "future", exhibit: "moog", podcastEp: 31, appleEn: "https://podcasts.apple.com/us/podcast/bach-on-a-synthesizer-wendy-carlos-and-switched-on-bach/id6810035668?i=1000792741160", appleZh: "https://podcasts.apple.com/us/podcast/%E7%94%A8%E5%90%88%E6%88%90%E5%99%A8%E6%BC%94%E5%A5%8F%E5%B7%B4%E5%93%88-%E9%9B%BB%E6%B0%A3%E5%8C%96%E7%9A%84%E5%B7%B4%E5%93%88-%E6%BA%AB%E8%92%82-%E5%8D%A1%E6%B4%9B%E6%96%AFwendy-carlos/id6810018279?i=1000792742882",
    name: "Wendy Carlos", zh: "溫蒂·卡洛斯", years: "1939–",
    roleEn: "Composer & electronic musician", roleZh: "作曲家、電子音樂家",
    wikiEn: "Wendy_Carlos", wikiZh: "温蒂·卡洛斯", video: "x5-Y6MkKVvY",
    bioEn: "Switched-On Bach (1968), Bach performed on a Moog synthesizer, won three Grammy Awards in 1970 and brought the synthesizer to a mass audience. Carlos went on to score A Clockwork Orange (1971), The Shining (1980) and Tron (1982), and devised the alpha, beta and gamma microtonal scales for Beauty in the Beast (1986). In 1979 she raised public awareness of transgender issues by speaking openly about her life.",
    bioZh: "1968 年的《電氣化的巴哈》（Switched-On Bach）用 Moog 合成器演奏巴哈，在 1970 年拿下三座葛萊美獎，讓合成器走進大眾。卡洛斯後來為《發條橘子》（1971）、《鬼店》（1980）、《電子世界爭霸戰》（1982）配樂，並在專輯《Beauty in the Beast》（1986）中自創 alpha、beta、gamma 等微分音音階。1979 年她公開談論自己的人生，讓更多人認識跨性別議題。",
    events: [
      { y: 1968, lane: "music", en: "Switched-On Bach — three Grammys in 1970", zh: "《電氣化的巴哈》，1970 年獲三座葛萊美" },
      { y: 1971, lane: "music", en: "A Clockwork Orange score, with vocoder", zh: "《發條橘子》配樂，使用聲碼器" },
      { y: 1986, lane: "sci", en: "Alpha, beta and gamma scales (Beauty in the Beast)", zh: "自創 alpha、beta、gamma 音階（《Beauty in the Beast》）" } ],
    exhibitEn: "Moog modular — the opening of Bach's Prelude in C (public domain), on a sawtooth and a sweeping filter.",
    exhibitZh: "Moog 模組合成器：用鋸齒波加上掃動的濾波器，彈巴哈 C 大調前奏曲開頭（公眾領域）。",
    portrait: "carlos" },

  { id: "ciani", hall: "future", exhibit: "buchla", podcastEp: 15, appleEn: "https://podcasts.apple.com/us/podcast/who-designed-that-coca-cola-pop-synthesizer-pioneer/id6810035668?i=1000790427705", appleZh: "https://podcasts.apple.com/us/podcast/%E5%8F%AF%E5%8F%A3%E5%8F%AF%E6%A8%82%E9%82%A3%E8%81%B2-%E5%95%B5-%E6%98%AF%E5%A5%B9%E5%81%9A%E7%9A%84-%E8%A2%AB%E8%91%9B%E8%90%8A%E7%BE%8E%E6%8F%90%E5%90%8D%E4%BA%94%E6%AC%A1%E7%9A%84%E5%90%88%E6%88%90%E5%99%A8%E5%85%88%E9%A9%85%E8%98%87%E7%8F%8A%E5%A6%AE-%E5%A5%87%E4%BA%9E%E5%B0%BC/id6810018279?i=1000790429051",
    name: "Suzanne Ciani", zh: "蘇珊妮·奇亞尼", years: "1946–",
    roleEn: "Composer & sound designer", roleZh: "作曲家、聲音設計師",
    wikiEn: "Suzanne_Ciani", wikiZh: "", video: "A9_iCA9VHUs",
    bioEn: "A master of the keyboard-less Buchla synthesizer, Ciani founded Ciani/Musica in 1978 and designed sounds for commercials — most famously the sound of a Coca-Cola bottle being opened and poured. Her score for The Incredible Shrinking Woman (1981) made her the first solo female composer of a Hollywood film. Seven Waves (1982) opened a long career that brought five Grammy nominations; in 2017 she became the first woman to receive the Moog Innovation Award.",
    bioZh: "奇亞尼是沒有鍵盤的 Buchla 合成器高手，1978 年創立 Ciani/Musica，為廣告設計聲音，最有名的是可口可樂開瓶、倒進杯子的那一聲。她替《縮小女人》（1981）配樂，成為第一位獨自為好萊塢電影配樂的女性作曲家。1982 年的《Seven Waves》開啟漫長的創作生涯，五度入圍葛萊美；2017 年成為第一位獲得 Moog 創新獎的女性。",
    events: [
      { y: 1978, lane: "music", en: "Founds Ciani/Musica; the Coca-Cola \"pop and pour\"", zh: "創立 Ciani/Musica；可口可樂「開瓶倒汽水」聲" },
      { y: 1981, lane: "music", en: "First solo female composer of a Hollywood film score", zh: "第一位獨自為好萊塢電影配樂的女性" },
      { y: 2017, lane: "music", en: "First woman to receive the Moog Innovation Award", zh: "第一位獲 Moog 創新獎的女性" } ],
    exhibitEn: "Buchla patch — a pop, then bubbles, built from noise and sine blips (inspired by her famous sound; not the original recording).",
    exhibitZh: "Buchla 接線：一聲「啵」，然後是氣泡，用噪音和正弦波做成（向她的名作致敬，不是原始錄音）。",
    portrait: "ciani" },

  { id: "spiegel", hall: "future", exhibit: "record", podcastEp: 18, appleEn: "https://podcasts.apple.com/us/podcast/her-music-flew-into-space-computer-composer-laurie-spiegel/id6810035668?i=1000790873679", appleZh: "https://podcasts.apple.com/us/podcast/%E8%A2%AB%E9%80%81%E4%B8%8A%E5%A4%AA%E7%A9%BA%E7%9A%84%E9%9B%BB%E8%85%A6%E4%BD%9C%E6%9B%B2%E5%AE%B6%E8%98%BF%E8%8E%89-%E5%8F%B2%E5%8C%B9%E6%A0%BC-laurie-spiegel/id6810018279?i=1000790873764",
    name: "Laurie Spiegel", zh: "蘿莉·史匹格", years: "1945–",
    roleEn: "Composer & software engineer", roleZh: "作曲家、軟體工程師",
    wikiEn: "Laurie_Spiegel", wikiZh: "", video: "_2Aj_xUkh9Q",
    bioEn: "At Bell Labs Spiegel composed with the GROOVE computer system (1973–1978). Her realisation of Kepler's Harmonices Mundi travels beyond the solar system on the Voyager Golden Record (1977). The Expanding Universe (1980) collects her Bell Labs music, and her software Music Mouse (1986) — an \"intelligent instrument\" played with a computer mouse — let anyone improvise inside a harmony.",
    bioZh: "史匹格在貝爾實驗室用 GROOVE 電腦系統作曲（1973–1978）。她根據克卜勒《世界的和諧》做的音樂，收錄在航海家號金唱片（1977），正飛向太陽系之外。1980 年的《The Expanding Universe》收錄她在貝爾實驗室的作品；1986 年的軟體 Music Mouse 是一種用滑鼠演奏的「智慧樂器」，讓任何人都能在和聲裡即興。",
    events: [
      { y: 1973, lane: "sci", en: "Begins composing with GROOVE at Bell Labs", zh: "在貝爾實驗室開始用 GROOVE 系統作曲" },
      { y: 1977, lane: "music", en: "Kepler's Harmony of the Worlds on the Voyager Golden Record", zh: "《克卜勒的世界和諧》收錄於航海家號金唱片" },
      { y: 1986, lane: "sci", en: "Music Mouse, an intelligent instrument", zh: "智慧樂器軟體 Music Mouse" } ],
    exhibitEn: "Golden record — a Music Mouse–style improvisation: two voices moving together inside one harmony.",
    exhibitZh: "金唱片：Music Mouse 風格的即興，兩個聲部在同一個和聲裡一起移動。",
    portrait: "spiegel" },

  { id: "amacher", hall: "future", exhibit: "speakers", podcastEp: 90, appleEn: "https://podcasts.apple.com/us/podcast/two-high-tones-one-extra-low-note-difference-tones/id6810035668?i=1000805373492", appleZh: "https://podcasts.apple.com/us/podcast/%E5%85%A9%E5%80%8B%E9%AB%98%E9%9F%B3-%E8%80%B3%E6%9C%B5%E5%8D%BB%E5%A4%9A%E8%81%BD%E5%88%B0%E4%B8%80%E5%80%8B%E4%BD%8E%E9%9F%B3-%E5%B7%AE%E9%9F%B3%E8%88%87%E5%A1%94%E6%9B%BF%E5%B0%BC%E7%9A%84%E7%AC%AC%E4%B8%89%E5%80%8B%E9%9F%B3/id6810018279?i=1000805374085",
    name: "Maryanne Amacher", zh: "瑪麗安·阿馬赫", years: "1938–2009",
    roleEn: "Composer & installation artist", roleZh: "作曲家、裝置藝術家",
    wikiEn: "Maryanne_Amacher", wikiZh: "", video: "np7dDXwr2ek",
    bioEn: "Amacher composed with sounds that the ears themselves produce: auditory distortion products (combination tones and otoacoustic emissions). Played loudly enough, two high tones make a third, lower tone appear inside your head. She called it \"third ear music\" — the subtitle of her album Sound Characters (Making the Third Ear) (1999).",
    bioZh: "阿馬赫用「耳朵自己發出的聲音」作曲：聽覺失真產物，也就是組合音與耳聲傳射。兩個高音夠大聲時，你的腦袋裡會多出第三個較低的音。她稱之為「第三隻耳朵的音樂」，也是她專輯《Sound Characters (Making the Third Ear)》（1999）的副標題。",
    events: [
      { y: 1999, lane: "music", en: "Sound Characters (Making the Third Ear)", zh: "專輯《Sound Characters (Making the Third Ear)》" } ],
    exhibitEn: "Two speakers — two high tones; listen for the low third tone your ears make. (Keep the volume moderate.)",
    exhibitZh: "兩支喇叭：兩個高音，仔細聽你耳朵自己做出的低音（音量請適中）。",
    portrait: "amacher" },

  { id: "herndon", hall: "future", exhibit: "voice", podcastEp: 62, appleEn: "https://podcasts.apple.com/us/podcast/songs-the-singer-never-sang-ai-singing-synthesis-and/id6810035668?i=1000799936421", appleZh: "https://podcasts.apple.com/us/podcast/%E6%AD%8C%E6%89%8B%E6%B2%92%E5%94%B1%E9%81%8E%E7%9A%84%E6%AD%8C-%E6%80%8E%E9%BA%BC%E5%86%92%E5%87%BA%E4%BE%86%E7%9A%84-ai-%E6%AD%8C%E8%81%B2%E5%90%88%E6%88%90%E8%88%87-ai-%E7%BF%BB%E5%94%B1-diffsinger-rvc/id6810018279?i=1000799936214",
    name: "Holly Herndon", zh: "荷莉·赫恩登", years: "1980–",
    roleEn: "Artist & composer", roleZh: "藝術家、作曲家",
    wikiEn: "Holly_Herndon", wikiZh: "", video: "juYNCDz_Bm4",
    bioEn: "After a PhD at Stanford's CCRMA, Herndon made PROTO (2019) with Mat Dryhurst and programmer Jules LaPlace, featuring Spawn, a singing neural network trained in live \"training ceremonies.\" In 2021 they launched Holly+, a model of her voice that others may use under her terms — an early answer to the question of who owns an AI voice.",
    bioZh: "赫恩登在史丹佛 CCRMA 取得博士後，與 Mat Dryhurst、程式設計師 Jules LaPlace 合作專輯《PROTO》（2019），主角是會唱歌的神經網路 Spawn，它在現場的「訓練儀式」中跟大家學唱。2021 年他們推出 Holly+，一個開放他人依她的條件使用的聲音模型，是「AI 聲音歸誰」這個問題的早期回答。",
    events: [
      { y: 2019, lane: "music", en: "PROTO, with the singing AI Spawn", zh: "專輯《PROTO》與會唱歌的 AI Spawn" },
      { y: 2021, lane: "sci", en: "Holly+, a shareable voice model", zh: "Holly+：可分享的聲音模型" } ],
    exhibitEn: "Neural choir — synthetic voices morph between vowels like a network learning to sing.",
    exhibitZh: "神經合唱：合成的人聲在母音之間變形，像一個正在學唱歌的網路。",
    portrait: "herndon" },
];

/* 肖像授權（來自 Wikimedia Commons，經 tools/make_portraits.py 轉為版畫風） */
WIMT.CREDITS = {
  lovelace:   { license: "Public domain", artist: "Antoine Claudet (1843)", src: "https://commons.wikimedia.org/wiki/File:Ada_Lovelace_daguerreotype_by_Antoine_Claudet_1843_-_cropped.png" },
  rockmore:   { license: "Public domain", artist: "Renato Toppo", src: "https://commons.wikimedia.org/wiki/File:Clara_Rockmore_(1911-1998)_at_her_Theremin.jpg" },
  lamarr:     { license: "Public domain", artist: "Publicity photo (1944)", src: "https://commons.wikimedia.org/wiki/File:Hedy_Lamarr_Publicity_Photo_for_The_Heavenly_Body_1944.jpg" },
  herndon:    { license: "CC0", artist: "StudioHD", src: "https://commons.wikimedia.org/wiki/File:Holly_Herndon.png" },
  daubechies: { license: "Public domain (PDM)", artist: "ICM 2018", src: "https://commons.wikimedia.org/wiki/File:Ingrid_Daubechies_ICM_2018_(42687401960)_(cropped).jpg" },
  spiegel:    { license: "CC BY-SA 4.0", artist: "OblongSquare22", src: "https://commons.wikimedia.org/wiki/File:Laurie_Spiegel_2.jpg" },
  amacher:    { license: "CC BY 2.0", artist: "Sascha Pohflepp", src: "https://commons.wikimedia.org/wiki/File:Maryanne_Amacher_2006-10-06.jpg" },
  oliveros:   { license: "CC BY-SA 3.0", artist: "Allan J. Cronin", src: "https://commons.wikimedia.org/wiki/File:POliveros2010.JPG" },
  germain:    { license: "Public domain", artist: "Œuvres philosophiques (1896)", src: "https://commons.wikimedia.org/wiki/File:Germain_-_%C5%92uvres_philosophiques,_1896_(Illustration_page_4).jpg" },
  ciani:      { license: "CC0", artist: "Binksternet", src: "https://commons.wikimedia.org/wiki/File:Suzanne_Ciani_at_KQED_in_August_2024.jpg" },
  carlos:     { license: "Public domain", artist: "V.L. Smith / Bay Area Reporter (1985)", src: "https://commons.wikimedia.org/wiki/File:Wendy_Carlos_(Bay_Area_Reporter,_1985)_touched_up.jpg" },
  radigue:    { license: "CC BY-SA 3.0", artist: "Delphine Migueres", src: "https://commons.wikimedia.org/wiki/File:%C3%89liane_Radigue_and_Cat.jpg" },
  oram:       { license: "CC BY-SA 4.0", artist: "Clusternote", src: "https://commons.wikimedia.org/wiki/File:Daphne_Oram_silhouette_1.svg" },
};

/* 知識地圖：人物以外的節點（機構、技術、概念、相關人物） */
WIMT.MAP_NODES = [
  // institutions
  { id: "academy", type: "place", en: "Paris Academy of Sciences", zh: "巴黎科學院" },
  { id: "belllabs", type: "place", en: "Bell Labs", zh: "貝爾實驗室" },
  { id: "bbcrw", type: "place", en: "BBC Radiophonic Workshop", zh: "BBC 廣播音效工作坊" },
  { id: "sftmc", type: "place", en: "San Francisco Tape Music Center", zh: "舊金山磁帶音樂中心" },
  { id: "grm", type: "place", en: "Studio d'Essai / musique concrète (Paris)", zh: "巴黎具象音樂工作室" },
  { id: "ccrma", type: "place", en: "Stanford CCRMA", zh: "史丹佛 CCRMA" },
  { id: "ircam", type: "place", en: "IRCAM", zh: "IRCAM" },
  { id: "seamus", type: "place", en: "SEAMUS", zh: "SEAMUS 美國電子原音音樂學會" },
  // technologies & ideas
  { id: "chladni", type: "idea", en: "Chladni figures & elasticity", zh: "克拉尼圖形與彈性理論" },
  { id: "engine", type: "idea", en: "Analytical Engine & algorithmic music", zh: "分析機與演算法音樂" },
  { id: "hopping", type: "idea", en: "Frequency hopping → Wi-Fi, Bluetooth", zh: "跳頻 → Wi-Fi、藍牙" },
  { id: "speech", type: "idea", en: "Speech synthesis & physical modelling", zh: "語音合成與物理建模" },
  { id: "wavelets", type: "idea", en: "Wavelets → JPEG 2000, audio analysis", zh: "小波 → JPEG 2000、聲音分析" },
  { id: "tonalspace", type: "idea", en: "Geometric models of tonality", zh: "調性的幾何模型" },
  { id: "theremin", type: "idea", en: "Theremin", zh: "特雷門琴" },
  { id: "tape", type: "idea", en: "Tape music & splicing", zh: "磁帶音樂與剪接" },
  { id: "circuits", type: "idea", en: "Cybernetic circuits", zh: "控制論電路" },
  { id: "graphical", type: "idea", en: "Drawn / graphical sound", zh: "手繪聲音" },
  { id: "deeplistening", type: "idea", en: "Deep Listening", zh: "深度聆聽" },
  { id: "drone", type: "idea", en: "Drone & slow music", zh: "長音與慢音樂" },
  { id: "moog", type: "idea", en: "Moog synthesizer", zh: "Moog 合成器" },
  { id: "buchla", type: "idea", en: "Buchla synthesizer", zh: "Buchla 合成器" },
  { id: "arp", type: "idea", en: "ARP 2500 synthesizer", zh: "ARP 2500 合成器" },
  { id: "vocoder", type: "idea", en: "Vocoder", zh: "聲碼器" },
  { id: "microtonal", type: "idea", en: "Microtonal scales", zh: "微分音音階" },
  { id: "algocomp", type: "idea", en: "Computer & intelligent instruments", zh: "電腦作曲與智慧樂器" },
  { id: "voyager", type: "idea", en: "Voyager Golden Record", zh: "航海家號金唱片" },
  { id: "psychoac", type: "idea", en: "Psychoacoustics: combination tones", zh: "聲響心理學：組合音" },
  { id: "aivoice", type: "idea", en: "AI voices & voice ownership", zh: "AI 歌聲與聲音所有權" },
  { id: "filmscore", type: "idea", en: "Electronic film scores", zh: "電子電影配樂" },
  // related people (context, shown smaller)
  { id: "babbage", type: "man", en: "Charles Babbage", zh: "查爾斯·巴貝奇" },
  { id: "antheil", type: "man", en: "George Antheil", zh: "喬治·安塞爾" },
  { id: "kelly", type: "man", en: "John L. Kelly Jr.", zh: "約翰·凱利" },
  { id: "mathews", type: "man", en: "Max Mathews", zh: "馬克斯·馬修斯" },
  { id: "ltheremin", type: "man", en: "Léon Theremin", zh: "萊昂·特雷門" },
  { id: "rmoog", type: "man", en: "Robert Moog", zh: "羅伯特·穆格" },
  { id: "cage", type: "man", en: "John Cage", zh: "約翰·凱吉" },
  { id: "schaeffer", type: "man", en: "Pierre Schaeffer", zh: "皮耶·舍費爾" },
];

/* [來源, 目標, 英文說明, 中文說明] */
WIMT.MAP_EDGES = [
  ["germain", "chladni", "explained", "解釋"], ["germain", "academy", "1816 prize", "1816 年獲獎"],
  ["lovelace", "engine", "foresaw machine music", "預言機器作曲"], ["babbage", "engine", "designed", "設計"],
  ["lamarr", "hopping", "co-invented", "共同發明"], ["antheil", "hopping", "co-invented", "共同發明"],
  ["lochbaum", "speech", "Kelly-Lochbaum model", "Kelly-Lochbaum 模型"], ["kelly", "speech", "co-author", "共同作者"],
  ["lochbaum", "belllabs", "researcher", "研究員"], ["mathews", "belllabs", "", ""], ["mathews", "speech", "Daisy Bell, 1961", "1961〈Daisy Bell〉"],
  ["daubechies", "wavelets", "invented", "提出"], ["daubechies", "belllabs", "1987–", "1987 起"],
  ["chew", "tonalspace", "Spiral Array", "螺旋陣列"], ["chew", "ircam", "CNRS researcher", "研究員"],
  ["rockmore", "theremin", "virtuoso", "演奏家"], ["ltheremin", "theremin", "invented", "發明"], ["ltheremin", "rockmore", "built her instrument", "為她造琴"],
  ["rmoog", "rockmore", "produced her album", "製作專輯"], ["rmoog", "moog", "", ""], ["theremin", "moog", "Moog began by building theremins", "穆格從做特雷門琴起家"],
  ["barron", "circuits", "built", "打造"], ["barron", "filmscore", "Forbidden Planet", "《禁忌星球》"], ["barron", "tape", "", ""],
  ["cage", "barron", "Williams Mix", "《Williams Mix》"], ["barron", "seamus", "first Secretary", "首任秘書"],
  ["oram", "bbcrw", "co-founded", "共同創辦"], ["oram", "graphical", "Oramics", "Oramics"],
  ["derbyshire", "bbcrw", "Doctor Who theme", "《超時空奇俠》"], ["derbyshire", "tape", "splicing", "剪接"],
  ["oliveros", "sftmc", "founding member", "創始成員"], ["oliveros", "deeplistening", "founded", "創立"], ["oliveros", "tape", "", ""],
  ["buchla", "sftmc", "first Buchla built for the Center", "為該中心打造"],
  ["radigue", "grm", "student / assistant", "學生、助理"], ["schaeffer", "grm", "founded", "創立"], ["radigue", "arp", "25 years", "25 年"], ["radigue", "drone", "", ""],
  ["oliveros", "drone", "", ""],
  ["carlos", "moog", "Switched-On Bach", "《電氣化的巴哈》"], ["carlos", "vocoder", "A Clockwork Orange", "《發條橘子》"], ["carlos", "microtonal", "alpha / beta / gamma", "alpha / beta / gamma"], ["carlos", "filmscore", "Tron", "《電子世界爭霸戰》"],
  ["ciani", "buchla", "master", "高手"], ["ciani", "filmscore", "1981", "1981"], ["ciani", "seamus", "SEAMUS Award", "SEAMUS 獎"],
  ["spiegel", "belllabs", "GROOVE", "GROOVE"], ["spiegel", "algocomp", "Music Mouse", "Music Mouse"], ["spiegel", "voyager", "Kepler", "克卜勒"], ["spiegel", "seamus", "SEAMUS Award", "SEAMUS 獎"],
  ["engine", "algocomp", "", ""],
  ["amacher", "psychoac", "third ear music", "第三隻耳朵"], ["chladni", "psychoac", "", ""],
  ["herndon", "aivoice", "Spawn, Holly+", "Spawn、Holly+"], ["herndon", "ccrma", "PhD", "博士"], ["speech", "aivoice", "", ""],
  ["vocoder", "aivoice", "", ""], ["wavelets", "aivoice", "", ""], ["hopping", "algocomp", "", ""],
];

/* 介面文字 */
WIMT.UI = {
  en: {
    tagline: "A walkable museum of the women who shaped how we make and hear sound",
    museum: "Museum", timeline: "Timeline", map: "Knowledge Map", about: "About",
    enter: "Enter the museum", tour: "Guided tour", prev: "Previous", next: "Next", exitTour: "End tour",
    help: "Drag to look around · WASD / arrow keys or click the floor to walk · Click a portrait or an object",
    helpTouch: "Drag to look · Tap the floor to walk · Tap a portrait or an object",
    play: "Play the exhibit", stop: "Stop", watch: "Watch Little Pi's episode (in Mandarin)", wiki: "Wikipedia",
    noVideo: "Little Pi hasn't made an episode about her yet.", portraitWanted: "Portrait wanted",
    portraitWantedText: "No freely licensed portrait of her could be found on Wikimedia Commons — which itself says something about whose lives get documented. If you hold rights to a photo, we would love to hang it here.",
    credit: "Portrait engraved from", lanes: ["Science & engineering", "Music & sound"],
    nextPerson: "Who's next?", nextText: "This wall grows. Every time Little Pi tells a new story, a new portrait is hung here.",
    lobbyTitle: "Women in Music Tech", lobbyText: "Many music institutions hang portraits of great composers on their walls — and nearly all of them are men. This museum hangs a different wall. Walk in, look around, and press play on the machines.",
    mapHint: "Click a node to light up its connections. Drag to rearrange. Gray names are related people.",
    timelineHint: "Scroll sideways. Click an event to meet her.",
    aboutTitle: "About this museum",
    aboutBody: "<p>Women have been part of every step of music technology — the mathematics of vibration, the circuits, the tape, the synthesizers, the software and now AI — yet they are rarely the faces on the wall.</p><p>Each portrait is an engraving-style illustration made from a freely licensed photograph on Wikimedia Commons (credits on each card). Each exhibit is a small playable model of her idea, synthesized live in your browser.</p><p>New women join the museum as <em>Little Pi</em>, a music-tech explainer channel, tells their stories.</p><p>Curated by <a href=\"https://zoelin.me\" target=\"_blank\" rel=\"noopener\">Yi-Cheng Lin</a>.</p><p>Little Pi&#39;s Tech Music Tips: <a href=\"https://youtube.com/playlist?list=PLz83DhB5oxqLWaRzh-bXLkypWwSM5qt0S\" target=\"_blank\" rel=\"noopener\">YouTube</a> (in Mandarin) · <a href=\"https://podcasts.apple.com/us/podcast/id6810035668\" target=\"_blank\" rel=\"noopener\">Apple Podcasts</a> · <a href=\"https://open.spotify.com/show/1ifhA0gFU3WJE3Z3TqqDz4\" target=\"_blank\" rel=\"noopener\">Spotify</a></p><p>Spotted a mistake? <a href=\"https://github.com/nagretshei/womeninmusictech/issues\" target=\"_blank\" rel=\"noopener\">Tell us here</a>.</p>",
    close: "Close", sound: "Sound on",
  },
  zh: {
    tagline: "一座可以走進去的博物館，認識那些塑造我們如何創造與聆聽聲音的女性",
    museum: "博物館", timeline: "時間軸", map: "知識地圖", about: "關於",
    enter: "走進博物館", tour: "導覽", prev: "上一位", next: "下一位", exitTour: "結束導覽",
    help: "拖曳環顧四周 · 用 WASD／方向鍵或點地板走路 · 點肖像或展品",
    helpTouch: "拖曳環顧 · 點地板走路 · 點肖像或展品",
    play: "播放展品", stop: "停止", watch: "看小皮介紹她的影片", wiki: "維基百科",
    noVideo: "小皮還沒有介紹過她。", portraitWanted: "徵求肖像",
    portraitWantedText: "在維基共享資源上找不到她可以自由使用的肖像，這件事本身就說明了誰的人生比較容易被記錄下來。如果你擁有她照片的授權，歡迎讓我們掛在這裡。",
    credit: "肖像改繪自", lanes: ["科學與工程", "音樂與聲音"],
    nextPerson: "下一位是誰？", nextText: "這面牆會繼續長大。小皮每介紹一位新的人物，這裡就多掛一幅肖像。",
    lobbyTitle: "Women in Music Tech", lobbyText: "許多音樂機構的牆上掛著偉大作曲家的肖像，幾乎全是男性。這座博物館掛的是另一面牆。走進來，四處看看，按下機器的播放鍵。",
    mapHint: "點一個節點，亮出它的連結；可以拖曳移動。灰色名字是相關人物。",
    timelineHint: "左右捲動。點事件就能認識她。",
    aboutTitle: "關於這座博物館",
    aboutBody: "<p>音樂科技的每一步都有女性參與：振動的數學、電路、磁帶、合成器、軟體，到現在的 AI。但她們很少成為牆上的那張臉。</p><p>每一幅肖像都是根據維基共享資源上可自由使用的照片改繪的版畫風插畫（授權資訊在各人物卡片上）。每一件展品，都是用她的想法做成的小小可玩模型，在你的瀏覽器裡即時合成聲音。</p><p>音樂科技科普頻道《小皮》每介紹一位女性，她就會加入這座博物館。</p><p>策展：<a href=\"https://zoelin.me\" target=\"_blank\" rel=\"noopener\">Yi-Cheng Lin</a>。</p><p>小皮的聲波速記：<a href=\"https://youtube.com/playlist?list=PLz83DhB5oxqLWaRzh-bXLkypWwSM5qt0S\" target=\"_blank\" rel=\"noopener\">YouTube</a> · <a href=\"https://podcasts.apple.com/us/podcast/id6810018279\" target=\"_blank\" rel=\"noopener\">Apple Podcasts</a> · <a href=\"https://open.spotify.com/show/3mfBp49D5SvoSiKWzfScwk\" target=\"_blank\" rel=\"noopener\">Spotify</a></p><p>發現錯誤嗎？<a href=\"https://github.com/nagretshei/womeninmusictech/issues\" target=\"_blank\" rel=\"noopener\">請在這裡告訴我們</a>。</p>",
    close: "關閉", sound: "開啟聲音",
  },
};

/* 館長：Sebastian Nagretshei（賽巴斯汀·那個誰），林哪位老師的化身 */
WIMT.KEEPER = {
  name: "Sebastian Nagretshei", zh: "賽巴斯汀·那個誰",
  titleEn: "Keeper of the Museum", titleZh: "館長",
  lobby: {
    en: [
      "Welcome, welcome! I'm Sebastian Nagretshei, keeper of this museum. Mind the floor — I've just polished it.",
      "Many music institutions hang portraits of great composers on their walls, and nearly all of them are men. Here we hang a different wall.",
      "Every woman in these halls has a machine in front of her portrait. Press it: it plays her idea, made live in your browser.",
      "Drag to look around, walk with WASD or click the floor. Or press “Guided tour” and I'll show you round. Off you go!",
    ],
    zh: [
      "歡迎歡迎！我是這座博物館的館長，賽巴斯汀·那個誰。小心地板，我剛打過蠟。",
      "許多音樂機構的牆上掛滿偉大作曲家的肖像，幾乎全是男性。我們這裡，掛的是另一面牆。",
      "每一位女性的肖像前面都有一台機器。按下去，就會播放用她的想法即時合成的聲音。",
      "拖曳可以環顧四周，用 WASD 或點地板走路。懶得走就按「導覽」，我帶你逛。去吧！",
    ],
  },
  halls: {
    science: {
      en: "Hall I — Sound as Science. Before anyone could build a synthesizer, someone had to understand vibration. Start with Sophie Germain's plate and watch the sand dance.",
      zh: "第一廳，聲音的科學。在任何人造出合成器之前，總得有人先弄懂振動。從蘇菲·熱爾曼的克拉尼板開始，看沙子跳舞吧。" },
    pioneers: {
      en: "Hall II — The Electric Pioneers. Antennas, homemade circuits, scissors and tape. Try Clara Rockmore's theremin: press and hold, then wave.",
      zh: "第二廳，電子聲音的先驅。天線、自己焊的電路、剪刀和膠帶。試試克拉拉·羅克摩爾的特雷門琴：按住，然後揮一揮。" },
    future: {
      en: "Hall III — Synthesizers, Code & the Ear. From the Moog to AI voices. At the far end there's an empty frame. It's waiting for the next story.",
      zh: "第三廳，合成器、程式與耳朵。從 Moog 合成器到 AI 歌聲。走到最裡面有一個空畫框，它在等下一個故事。" },
  },
};

/* ───────── 太空天文台版：阿伯與小皮的對白（每句都有 TTS 音檔：assets/voice/<id>_<en|zh>.mp3）
 * who: keeper = 賽巴斯汀·那個誰；pi = 小皮
 * 改了文字後跑 tools/make_voices.py，只會重做改過的句子 */
WIMT.SCRIPT = {
  intro: [
    { id: "intro1", who: "keeper",
      en: "Welcome aboard! I'm Sebastian Nagretshei, keeper of this little observatory. Please excuse the helmet. The air up here is mostly reverb.",
      zh: "歡迎登艦！我是這座小天文台的館長，賽巴斯汀·那個誰。頭盔請別介意，這裡的空氣大部分是殘響。" },
    { id: "intro2", who: "pi",
      en: "And I'm Little Pi! I make videos about many of the people you'll meet up here.",
      zh: "我是小皮！這裡很多人物，我都在頻道上介紹過喔！" },
    { id: "intro3", who: "keeper",
      en: "Down on Earth, many music halls hang portraits of great composers, and nearly all of them are men. Up here, every star is a woman who shaped how we make and hear sound.",
      zh: "在地球上，許多音樂廳掛滿偉大作曲家的肖像，幾乎全是男性。在這裡，每一顆星，都是一位改變了我們創造與聆聽聲音方式的女性。" },
    { id: "intro4", who: "keeper",
      en: "Listen as you fly. Every planet is humming. Fly close, and click her machine to hear her idea.",
      zh: "飛的時候仔細聽，每顆星球都在哼歌。飛近一點，按下她的機器，就能聽見她的想法。" },
    { id: "intro5", who: "pi",
      en: "Tip! Press Constellations, and the stars rearrange to show who is connected to whom. Press Spiral of Time to line them up by year.",
      zh: "小提示！按「星座」，星星會重新排列，看出誰和誰有關係；按「時間螺旋」，就照年代排好。" },
    { id: "intro6", who: "keeper",
      en: "Drag to look around, and use W A S D to fly. Or press Guided tour, and follow me. Off we go!",
      zh: "拖曳可以環顧四周，用 W、A、S、D 飛行。或者按「導覽」，跟著我走。出發吧！" },
  ],
  spiral: [
    { id: "spiral1", who: "keeper",
      en: "This is the spiral of time. Sophie Germain, in 1816, sits near the centre. Each turn outwards brings us closer to today.",
      zh: "這是時間的螺旋。1816 年的蘇菲·熱爾曼在靠近中心的地方，每往外繞一圈，就離今天更近一點。" } ],
  constellation: [
    { id: "const1", who: "keeper",
      en: "And now, the constellations. Women who shared a studio, an instrument or an idea drift together. Click a star to light up her connections.",
      zh: "現在是星座。共用過同一間工作室、同一種樂器或同一個想法的人，會慢慢聚在一起。點一顆星，就能亮出她的連結。" } ],
  tourStart: [
    { id: "tour0", who: "keeper", en: "Follow me! I'll take you from star to star.", zh: "跟我來！我帶你一顆星一顆星地看。" } ],
  tourEnd: [
    { id: "tourEnd1", who: "pi",
      en: "That's everyone, for now! Every time I make a new video, a new star lights up here.",
      zh: "目前就是這些人！我每做一支新影片，這裡就會多點亮一顆星喔！" } ],
  pi: [
    { id: "pi1", who: "pi", en: "Want to watch my video about her? Open her card and press the red button!", zh: "想看我介紹她的影片嗎？打開她的卡片，按紅色按鈕就可以囉！" },
    { id: "pi2", who: "pi", en: "Psst. Some stars are dim. Nobody has found a free photo of them yet. Maybe you can help!", zh: "偷偷告訴你，有幾顆星比較暗，是因為還沒找到她們可以公開使用的照片。說不定你可以幫忙！" },
    { id: "pi3", who: "pi", en: "See the unlit stars far out? They're waiting for the next story.", zh: "看到遠方還沒亮的星星了嗎？它們在等下一個故事。" } ],
};
/* 配音設定（edge-tts） */
WIMT.VOICES = {
  keeper: { en: { voice: "en-GB-RyanNeural", rate: "-6%", pitch: "-10Hz" }, zh: { voice: "zh-TW-YunJheNeural", rate: "+0%", pitch: "-8Hz" } },
  pi:     { en: { voice: "en-US-AnaNeural", rate: "+12%", pitch: "+0Hz" },  zh: { voice: "zh-TW-HsiaoChenNeural", rate: "+20%", pitch: "+10Hz" } },
};

/* 生卒年顯示：在世寫 b. 1980／1980 年生，避免「1980–」被誤讀 */
WIMT.lifespan = function (p, L) {
  const y = p.years || ""; const m = y.match(/^(\d{4})–$/);
  if (m) return L === "en" ? "b. " + m[1] : m[1] + " 年生";
  return y;
};

/* 小皮 Podcast 平台（中英文節目都在 Apple 與 Spotify） */
WIMT.PODCAST = { spotifyZh: "https://open.spotify.com/show/3mfBp49D5SvoSiKWzfScwk", spotifyEn: "https://open.spotify.com/show/1ifhA0gFU3WJE3Z3TqqDz4", ytPlaylist: "https://youtube.com/playlist?list=PLz83DhB5oxqLWaRzh-bXLkypWwSM5qt0S", appleZhShow: "https://podcasts.apple.com/us/podcast/id6810018279", appleEnShow: "https://podcasts.apple.com/us/podcast/id6810035668" };
