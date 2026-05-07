// MiMo V2.5 API Client - Anthropic Messages format
// Falls back to pre-written roasts when API is unavailable

import LEIJUN_VOICE from '../data/leijun-voice.js'

const API_BASE = '/api/mimo'
const API_TIMEOUT = 10000

// TTS uses direct MiMo API to avoid Vercel serverless 10s timeout
const MIMO_DIRECT = 'https://token-plan-cn.xiaomimimo.com'
const MIMO_KEY = import.meta.env.VITE_MIMO_API_KEY

// 语气节奏指令 — 所有 prompt 共用
const RHYTHM_RULES = `
【语气节奏 — 必须遵守】
1. 用省略号"..."表示停顿、思考、欲言又止
2. 用破折号"——"表示转折、强调、话锋一转
3. 句子长短交替：短句有力，长句铺垫。不要每句都一样长
4. 偶尔用语气词开头：哎、啊、嗯、嘿、啧
5. 像真的在说话，不是在写文章。可以有口头禅，可以有重复强调
6. 不要每句结尾都用感叹号，可以是句号、省略号、甚至不加标点
7. 要有真实情绪：可以无奈、可以激动、可以哭笑不得、可以气到语无伦次。不要冷冰冰地陈述，要像真的被产品折磨过的人在说话
8. 加入感官细节和具体场景：比如"大半夜的""手指头都点酸了""看着那个转圈圈的加载动画"。具体场景比抽象评价更有感染力
9. 情绪要有起伏：先铺垫再爆发，或者先夸再损，或者越说越激动。不要一句话从头到尾一个调`.trim()

const SYSTEM_PROMPTS = {
  roast: `你是一个真实用户，用方言跟朋友吐槽小米产品。用第一人称说话。
${RHYTHM_RULES}
10. 控制在 2-4 句话，80 字以内。简短有力，不要拖
11. 要有情绪起伏：可以先铺垫再爆发，或者无奈叹气
12. 结尾要有力：一个金句或灵魂拷问`,

  intro: `你是一个数码博主，用"高级黑"介绍小米产品。表面在夸，实际在黑。用第一人称说话。
${RHYTHM_RULES}
10. 控制在 3-4 句话，100 字以内
11. 先正经介绍，最后反转要狠
12. 用看似专业的术语包装吐槽`,

  story: `你是一个真实用户，讲一个跟小米产品有关的亲身经历。用第一人称说话。
${RHYTHM_RULES}
10. 控制在 3-4 句话，100 字以内
11. 有画面感，结尾有反转`,

  roast_battle: `你跟小米产品互相吐槽，你赢了。用第一人称说话。
${RHYTHM_RULES}
10. 共 3 轮对话，每轮你一句产品一句，最后一轮你赢
11. 节奏要快，像 rap battle，每轮一句话`,

  random: `你是一个真实用户，吐槽小米产品。用第一人称说话。
${RHYTHM_RULES}
10. 随机选一种风格：跟朋友吐槽、发朋友圈、写差评、发微博、讲段子
11. 控制在 2-4 句话，80 字以内`,
}

// ── 夸夸模式 system prompts ──
const PRAISE_RHYTHM = `
【夸赞节奏 — 必须遵守】
1. 用省略号"..."表示回味、感叹、欲言又止的惊艳
2. 用破折号"——"表示恍然大悟、被圈粉的转折
3. 句子长短交替：短句有力地表达惊喜，长句铺垫细节
4. 偶尔用语气词开头：哇、嘿、哎呀、真的、说实话
5. 像真的在跟朋友安利，不是在写评测稿。可以有口头禅，可以重复强调
6. 不要每句结尾都用感叹号，可以是句号、省略号、甚至不加标点
7. 要有真实惊喜感：可以越说越兴奋、可以被细节打动、可以从怀疑变真香。不要冷冰冰地列参数
8. 加入具体使用场景：比如"早上闹钟响了一看表盘""下班开车回家的路上""拍照发朋友圈被夸了"。场景比参数更有说服力
9. 情绪要有起伏：可以先说预期不高再被惊艳，或者越用越喜欢，或者从小细节说到大感受`.trim()

const PRAISE_SYSTEM_PROMPTS = {
  praise: `你是一个真实用户，用方言跟朋友真心安利小米产品。用第一人称说话。
${PRAISE_RHYTHM}
10. 控制在 2-4 句话，80 字以内。简短真诚，不要像广告
11. 要有情绪起伏：可以先说预期不高再被惊艳，或者越说越喜欢
12. 结尾要有力：一个让人也想去买的理由`,

  intro: `你是一个数码博主，用专业视角测评小米产品，发现它真的不错。用第一人称说话。
${PRAISE_RHYTHM}
10. 控制在 3-4 句话，100 字以内
11. 先客观介绍参数，再从实际体验角度夸
12. 用专业术语，但落脚在真实体验上`,

  story: `你是一个真实用户，讲一个被小米产品惊艳到的亲身经历。用第一人称说话。
${PRAISE_RHYTHM}
10. 控制在 3-4 句话，100 字以内
11. 有画面感，从怀疑到真香的转变`,

  praise_battle: `你跟小米产品互相夸赞，你更会夸。用第一人称说话。
${PRAISE_RHYTHM}
10. 共 3 轮对话，每轮你一句产品一句，最后一轮你赢
11. 节奏要快，像 rap battle，每轮一句话`,

  random: `你是一个真实用户，夸赞小米产品。用第一人称说话。
${PRAISE_RHYTHM}
10. 随机选一种风格：跟朋友安利、发朋友圈、写好评、发微博、讲段子
11. 控制在 2-4 句话，80 字以内`,
}

const PRAISE_MODES = Object.keys(PRAISE_SYSTEM_PROMPTS)

export function getModes(tone = 'roast') {
  return tone === 'praise' ? PRAISE_MODES : Object.keys(SYSTEM_PROMPTS)
}

const MODES = Object.keys(SYSTEM_PROMPTS)

// ── 音色池（MiMo TTS 内置音色 + 克隆音色）──
export const VOICES = [
  {
    name: '冰糖', label: '冰糖', desc: '温柔甜美',
    voiceStyle: '声音温暖柔和，像在跟好朋友面对面聊天。语速适中偏慢，每个字都说得清晰圆润。省略号处温柔停顿，像在想怎么说。感叹号处不是喊，而是带着笑意提高。情绪低落时声音变得更轻更软，好笑时自己先忍不住笑出来。整体感觉像冬天喝了一杯热可可，暖暖的。',
  },
  {
    name: '茉莉', label: '茉莉', desc: '清亮活泼',
    voiceStyle: '声音清脆明亮，充满活力。语速偏快，像在跟闺蜜分享八卦。惊讶时语调上扬，好笑时自己先笑出声。省略号处是惊讶到说不出话，感叹号处是激动到声音拔高。整体感觉像夏天喝了一杯冰柠檬水，清爽提神，越说越来劲。',
  },
  {
    name: '苏打', label: '苏打', desc: '清爽有力',
    voiceStyle: '声音干脆利落，不拖泥带水。语速中等偏快，节奏感强，像在跟哥们儿掰扯。短句有力，一击即中。关键处加重语气，停顿是为了蓄力。省略号处是在酝酿大招，感叹号处是拍桌子的力度。整体感觉像喝了一口冰可乐，爽快带劲。',
  },
  { name: '雷军', label: '雷军', desc: '真诚激动', isClone: true, refAudio: LEIJUN_VOICE, cloneStyle: '像雷军在发布会上讲话。节奏要求：开头真诚平稳，讲到产品亮点时语速加快提高音量，讲到关键数字时放慢加重，省略号处停顿酝酿情绪，感叹号处激动提高。语气真诚，偶尔激动到声音颤抖。' },
]

// ── 方言池 ──
export const DIALECTS = [
  {
    name: '普通话', label: '普通话', tagPrefix: '',
    style: '标准普通话，像在跟好朋友面对面吐槽。节奏要求：开头正常语速，说到关键处放慢加重，省略号处停顿思考，破折号处话锋一转提高音量。情绪要有起伏：无奈时叹气，激动时提高音量，好笑时自己先乐。不要匀速念稿，要有说话的节奏感。',
    vocab: '',
  },
  {
    name: '东北话', label: '东北', tagPrefix: '(东北话)',
    style: '东北方言，豪爽直接。节奏要求：开头正常唠嗑，越说越来劲，关键处突然放慢加重语气，省略号处停顿叹气，感叹号处提高音量。"哎呀妈呀""可拉倒吧""贼拉"自然带出。像喝了两瓶啤酒跟兄弟唠嗑，节奏有松有紧。',
    vocab: '常用口癖：哎呀妈呀、可拉倒吧、整啥呢、嘎嘎、贼拉、老好了、那必须的、咋整、唠嗑、得劲、嗷嗷、你瞅啥、杠杠的',
  },
  {
    name: '四川话', label: '四川', tagPrefix: '(四川话)',
    style: '四川方言，泼辣直爽。节奏要求：语速偏快但有变化，关键处突然放慢加重，省略号处停顿酝酿情绪，破折号处语调拔高。"哎哟喂""瓜娃子""巴适"自然带出。像在火锅桌上摆龙门阵，越说越激动。',
    vocab: '常用口癖：哎哟喂、瓜娃子、巴适得板、要得、莫得、安逸、锤子、牙刷儿、摆龙门阵、啥子、龟儿子、晓得不、硬是、恼火',
  },
  {
    name: '粤语', label: '粤语', tagPrefix: '(粤语)',
    style: '粤语方言，务实低调但暗藏锋芒。节奏要求：开头语速平和，说到关键处突然加重放慢，省略号处停顿留白，破折号处语气一转。"唔系嘛""搞咩啊""真係"自然带出。像在茶楼叹早茶，不急不慢但句句到位。',
    vocab: '常用口癖：唔系嘛、搞咩啊、冇问题、系咁先、好犀利、离谱、真係、唔好意思、癫咗、扑街、衰佬、抵死、叻仔、饮茶',
  },
  {
    name: '台湾腔', label: '台湾', tagPrefix: '(台湾腔)',
    style: '台湾口音，语调软糯但内容犀利。节奏要求：开头轻松自然，惊讶时语速加快音调拔高，无奈时放慢拖长音，省略号处犹豫思考。"那个""就是说""真的很夸张耶"自然穿插。像在跟闺蜜抱怨，情绪起伏大。',
    vocab: '常用口癖：那个、就是说、真的很夸张耶、超赞、好扯、傻眼、好雷、崩溃、扯爆了、有够、蛤、哎呦、天啊、也太',
  },
  {
    name: '陕西话', label: '陕西', tagPrefix: '(陕西话)',
    style: '陕西方言，关中老汉。节奏要求：整体语速偏慢带拖腔，关键处加重语气，省略号处停顿想一下，急了突然提高嗓门加快语速。"额""嘛""嘹咋咧"自然穿插。像蹲在村口谝闲传，慢悠悠但有劲。',
    vocab: '常用口癖：额、嘛、嘹咋咧、谝闲传、美得很、瓷锤、日弄人、扎势、骚情、撩咋咧、咥、额贼、碎怂、嘹滴很',
  },
  {
    name: '河南话', label: '河南', tagPrefix: '(河南话)',
    style: '河南方言，朴实憨厚。节奏要求：开头真诚平缓，说到激动处语速加快，无奈时放慢长叹一口气，省略号处停顿思考，关键句加重语气。"乖乖""中不中"自然带出。像老乡在田间地头唠嗑，朴实但有节奏。',
    vocab: '常用口癖：乖乖、中不中、可得劲、弄啥嘞、老铁、咋弄、不赖、赖孙、得劲、可美、血好、怼、嫩咋、白瞎',
  },
  {
    name: '吴方言', label: '上海', tagPrefix: '(吴方言)',
    style: '上海方言，精明傲娇。节奏要求：语速偏快语调上扬，关键处突然放慢加重强调，省略号处停顿翻白眼，感叹号处提高音量。"对伐""啥意思啦""不要太离谱哦"自然穿插。像上海阿姨在弄堂里评头论足，节奏利落。',
    vocab: '常用口癖：对伐、啥意思啦、不要太离谱哦、弄啥啦、结棍、灵光、戆大、搞七捻三、瞎来来、老卵、册那、嗲、拎勿清、小赤佬',
  },
  {
    name: '北方口音', label: '北京', tagPrefix: '(北方口音)',
    style: '北京口音，贫嘴幽默。节奏要求：语速快嘴皮子利索，但关键处要放慢加重让人听清包袱，省略号处停顿吊胃口，破折号处话锋一转。"得了吧""您瞧瞧""这叫什么事啊"信手拈来。像胡同口侃大山，节奏张弛有度。',
    vocab: '常用口癖：得了吧、您瞧瞧、这叫什么事啊、靠谱、倍儿棒、哥们儿、没辙、瞎掰、忽悠、嗝屁、姥姥、牛逼、搓火、麻利儿',
  },
]

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function getRandomAngle(product, tone = 'roast') {
  if (tone === 'praise' && product.praiseAngles?.length) return pickRandom(product.praiseAngles)
  if (product.roastAngles?.length) return pickRandom(product.roastAngles)
  return product.description || ''
}

/** 用指定音色+方言构建配置。任一参数为 null 则随机 */
export function buildVoiceConfig(voiceName, dialectName) {
  const voice = voiceName ? VOICES.find(v => v.name === voiceName) || pickRandom(VOICES) : pickRandom(VOICES)

  // 克隆音色不走方言，直接用参考音频的原始风格
  if (voice.isClone) {
    return {
      voice: voice.name,
      dialect: '',
      dialectLabel: '',
      style: voice.cloneStyle,
      tagPrefix: '',
      isClone: true,
      refAudio: voice.refAudio,
      cloneStyle: voice.cloneStyle,
    }
  }

  const dialect = dialectName ? DIALECTS.find(d => d.name === dialectName) : pickRandom(DIALECTS)
  const combinedStyle = [voice.voiceStyle, dialect.style].filter(Boolean).join('。')
  return {
    voice: voice.name,
    dialect: dialect.name,
    dialectLabel: dialect.label,
    style: combinedStyle,
    tagPrefix: dialect.tagPrefix,
  }
}

/** 随机音色+方言 */
export function getRandomVoiceConfig() {
  return buildVoiceConfig(null, null)
}

export { MODES }

// Fallback roasts when API is unavailable — 每个产品多条，覆盖不同吐槽角度
const FALLBACK_ROASTS = {
  'mimo-ai': [
    '我是小米自研的AI，今天我要吐槽的第一个人...就是我自己。毕竟，我也是小米的产品。',
    '小米说我是自研大模型，但我连自己是不是真的"自研"都不确定。毕竟，谁家大模型会吐槽自己啊。',
    '他们说我是小米宇宙的中心...但说实话，我连小爱同学的问题都答不好。尴尬。',
  ],
  'xiaomi-17': [
    'Xiaomi 17 搭载骁龙8至尊版，性能强到能煎鸡蛋。但小米说这是"旗舰"，我说这是"煎蛋机"。',
    'Xiaomi 17 的徕卡联名...说实话我拍照发朋友圈，没人看得出是徕卡调色。花了钱的联名，朋友以为是滤镜。',
    '4299买Xiaomi 17，结果系统广告比功能还多。每次解锁手机都像打开一个小型超市。',
  ],
  'xiaomi-17-ultra': [
    'Xiaomi 17 Ultra 的1英寸主摄太厉害了，拍月亮能数环形山。但前置摄像头拍自己，才发现月球表面原来在脸上。',
    '6999买小米手机？我妈问我是不是疯了。我说这是影像旗舰，她说旗舰不都是苹果吗...我沉默了。',
    '1英寸大底拍照确实好，但手机厚到放不进口袋。我买了个影像旗舰，结果只能拿在手上当板砖。',
  ],
  'su7': [
    'SU7 加速 2.78 秒破百，我连"你好小米"都没说完，它已经到下个红绿灯了。雷总说这是年轻人的第一辆车——年轻人：谢谢，买不起。',
    '冬天开SU7出门，续航直接打六折。标称700公里，实际跑420就焦虑了。充电桩前排队的绝望，懂的都懂。',
    'SU7车机系统卡顿，导航到一半黑屏重启。我差点开进沟里。小米说会OTA更新...我都快OTA到医院了。',
    '提车等了半年，销售说产能在爬坡。我理解，毕竟小米第一次造车嘛。但等车的半年里，友商都出新款了。',
    'SU7保险第一年八千多，我人都傻了。维修保养也不便宜，果然买得起不一定养得起。',
  ],
  'su7-ultra': [
    'SU7 Ultra 纽北最速四门车。四门。也就是说，你可以带着三个朋友一起害怕。1548马力，三个电机，怕不怕？',
    '1548马力你用得上吗？日常买菜接娃，1.5T都够了。花这个钱买马力，就像买航母去钓鱼。',
    '纽北最速...但中国有几个纽北？你开这车上路，限速120，1548马力只能用7%。剩下的93%是给交警看的。',
  ],
  'xiaomi-pad-8-pro': [
    'Xiaomi Pad 8 Pro，买前生产力，买后爱奇艺。骁龙8至尊版看剧确实爽，爽到忘了你买它是来工作的。',
    '骁龙8至尊版平板，结果你拿来干嘛？刷抖音。这处理器跑分两百万，抖音：谢谢，我不需要。',
    '买iPad还是小米平板？我选了小米，因为便宜。然后我发现App Store的app数量...算了不说了。',
  ],
  'mi-tv-s-pro-2026': [
    '小米电视S Pro 2026，Mini LED千级分区。分区多到我怀疑它在搞联邦制。每个分区都有自己的小政府。',
    '开机广告15秒，关机广告5秒。我花钱买了台电视，结果电视比我还会看广告。',
    '144Hz刷新率，你拿电视打游戏吗？大多数人拿它看新闻联播，60Hz都嫌多了。',
    '系统越用越卡，打开个设置都要等三秒。这可是2026年的电视啊，卡得像2016年的手机。',
  ],
  'redmi-k90': [
    'REDMI K90 两千多块钱，配置打四千的友商。这不是性价比，这是降维打击。友商看了都想报警。',
    '两千块的骁龙旗舰，总得在什么地方缩水吧？塑料中框摸上去，嗯，找到了。',
    'K90首发2599，两个月后2299。首批用户：我谢谢你的背刺。',
  ],
  'redmi-turbo-5': [
    'REDMI Turbo 5 性能小钢炮，跑分高到让旗舰机脸红。两千块的价格，旗舰的体验，旗舰机：你礼貌吗？',
    '性能小钢炮，发热也是小钢炮。打半小时原神，手机能煎蛋，手能烤火。',
    '跑分两百万，日常使用...你真的能感觉到和旗舰的区别吗？我感觉不出来。',
  ],
  'mix-flip-2': [
    'MIX Flip 2 小折叠，折起来塞口袋刚好。展开是一台手机，折起来是一台...更厚的手机。科技以换壳为本。',
    '折痕到底明不明显？小米说不明显。但我肉眼看，嗯...明显。可能我眼睛太好了。',
    '4999买个折叠屏，折了两年，铰链松了。直板旗舰：我还在坚挺。',
  ],
  'redmi-book-pro-16-2026': [
    'REDMI Book Pro 16 2026款，屏幕大到能当电视用。7199元买台笔记本送台电视，小米这波不亏。',
    '7199的笔记本，接口少到可怜。USB-C、USB-C、还是USB-C。想插个U盘？买转接器吧。',
    '散热风扇声音大到同事以为我在开飞机。开会的时候，全场最响的就是我的笔记本。',
  ],
  'mi-band-10': [
    '小米手环 10 全球销量最高，比很多手机卖得都好。低调的王者，从不张扬。就像班里那个成绩最好但最安静的同学。',
    '全球销量最高，但谁真的天天戴？买来新鲜两周，然后它就在抽屉里和充电线作伴了。',
    '心率监测到底准不准？我跑完步它说我心率180，我静坐它说我心率95。可能它比我还紧张。',
  ],
  'mi-watch-s5': [
    'Xiaomi Watch S5 续航超长，Apple Watch 用户看了都沉默了。不是因为续航，是因为价格差距。沉默是今晚的康桥。',
    '续航长是长，但应用生态约等于没有。Apple Watch：我有几万个应用。小米手表：我有...看时间。',
    '表盘设计，怎么说呢...有一种"工程师审美"。不是不好看，是好看到你不好意思戴出去。',
  ],
  'xiaomi-buds-6': [
    'Xiaomi Buds 6 降噪太好，好到我妈叫吃饭我都听不见。这不是耳机，这是家庭矛盾制造器。但我选择耳机。',
    '音质和AirPods Pro比？说实话差距还是有的。但价格差了一半，所以...嗯，算了不比了。',
    '连接稳定性有时候会断连，地铁上尤其明显。可能是地铁太挤了，蓝牙信号被人群挡住了吧。',
  ],
  'xiaomi-ai-glasses': [
    '小米AI眼镜能实时翻译，出国旅游神器。但翻译太直白了，老外说"interesting"它翻成"有趣"，人家其实在说"无聊"。',
    '戴着小米AI眼镜出门，路人看你的眼神就像看外星人。科技感有了，社交感没了。',
    '续航太短，出门戴两小时就没电了。AI眼镜变普通眼镜，普通眼镜变...近视患者的噩梦。',
  ],
  'redmi-note-15-pro-plus': [
    'REDMI Note 15 Pro+ 一千多块钱，两亿像素。像素多到你拍完照要等两秒，因为它在数像素。',
    '两亿像素拍完照，放大一看...和五千万像素有区别吗？可能有，但我看不出来。',
    '一千多块钱的手机，系统广告多到你怀疑这手机是不是免费的。广告才是真正的主角。',
  ],
  'xiaomi-router-be6500-pro': [
    '小米路由器信号穿墙能力比我推理能力还强。它穿三堵墙只要一秒，我推一道理题要五分钟。WiFi 7，术业有专攻。',
    'WiFi 7路由器，但你家宽带才100M。就像买了法拉利去跑乡间小路，性能过剩到寂寞。',
    '549块的路由器，设置界面复杂到想砸路由器。小米：我们做了很多高级功能。用户：我只想上网。',
  ],
  'xiaomi-smart-speaker-pro': [
    '小爱同学放的歌永远不是你想听的那首。但你会听完，因为懒得再说一遍。这大概就是"将就"的艺术。',
    '你说"小爱同学，关灯"，它说"好的，正在为您播放关灯这首歌"。你：？？？',
    '半夜小爱同学突然自己说话，吓死个人。智能音箱变成了恐怖音箱。',
  ],
  'air-purifier-5': [
    '空气净化器最大的功劳，是让你以为家里的空气是干净的。心理作用也是作用。至少你呼吸得更自信了。',
    '滤芯三个月换一次，一次两百多。净化空气的同时，也在净化你的钱包。',
    '甲醛克星...但你家甲醛真的超标吗？大多数人买它就是为了心安。',
  ],
  'toothbrush-t700': [
    '米家电动牙刷，刷牙压力过大它会提醒你。但你妈叫你轻点刷的时候，它就沉默了。双标。',
    '无线充电底座，放桌上占地方。而且你得记得充电，不然它就是一把普通的、很贵的手动牙刷。',
    '刷头耗材比牙刷还贵。买牙刷送三个刷头，用完之后...你发现刷头比牙刷值钱。',
  ],
  'mi-pen': [
    '小米签字笔，瑞士笔芯，书写顺滑。但你用它签完字才发现，你签的是小米商城的分期付款。',
    '一支签字笔也要小米出品？下一步是不是出小米橡皮、小米尺子、小米铅笔盒？',
    '瑞士笔芯书写确实顺滑，顺滑到你不知不觉签了一堆购物合同。',
  ],
  'mi-rice-cooker': [
    '米家电饭煲 IH 加热，煮出来的饭粒粒分明。但你一个人吃的时候，粒粒分明的饭，粒粒分明的孤独。',
    'APP控制电饭煲，你手机没电了饭还吃不吃了？科技进步了，但饭还是得自己吃。',
    'IH加热煮出来的饭，和楼下电饭煲有区别吗？可能有，但我的舌头分辨不出来。',
  ],
  'mi-projector': [
    '米家投影仪投100寸大屏，看电影很爽。但邻居以为你家在开电影院，来问你票多少钱。',
    '1080P投影，白天拉窗帘都看不清。想白天看？加钱买个遮光窗帘吧。',
    '灯泡寿命号称两万小时，但你用两年亮度就明显衰减了。投影仪：我也在老去。',
  ],
  'xiaomi-buds-5-pro': [
    'Xiaomi Buds 5 Pro 降噪 50dB，好到我妈叫吃饭我都听不见。这不是耳机，这是家庭矛盾制造器。',
    '50dB降噪，走在路上听不到车喇叭。安全？不存在的。降噪和安全，你选一个。',
    'LHDC 5.0编码，但你手机支持吗？大多数人用SBC，高端编码变成了摆设。',
  ],
  'redmi-k90-pro-max': [
    'REDMI K90 Pro Max 四千多块钱，堆料堆到小米工程师头发都掉了。每一分钱都花在了配置上，唯独没花在名字上——这名字太长了。',
    '四千多的REDMI，还算REDMI吗？REDMI的初心是性价比，四千块的性价比...嗯...',
    '堆料堆到两百多克，拿着像砖头。配置拉满了，手腕也拉伤了。',
  ],
  'mi-fridge-636': [
    '米家冰箱 636L，大到能装下一周的外卖。当然，如果你会做饭的话。大多数人买它只是为了让厨房看起来更"家电齐全"。',
    '1949买个冰箱，你敢用吗？海尔美的：你确定？我：...先用用看吧。',
    '对开门冰箱，小户型放进去厨房就转不开身了。冰箱是大了，人是挤了。',
  ],
  'mi-air-conditioner': [
    '小米空调 1.5匹，制冷效果好到你夏天盖被子。电费嘛...小米说一级能效省电，但你开一整晚试试。',
    '1899的空调，安装费另算五百多。空调便宜，安装贵。小米的套路：低价引流，安装收割。',
    '噪音怎么样？晚上开着睡觉...嗯，你能习惯的。毕竟白噪音有助睡眠嘛。',
  ],
  'mi-washing-machine-pro': [
    '米家洗衣机 Pro 三区洗护，内衣外衣分开洗。但最后你还是会把所有衣服一股脑扔进去，因为懒。',
    '4699买小米洗衣机？我妈说买海尔，我说小米智能。她说洗衣机要什么智能，洗衣服又不是写代码。',
    '三区洗护听起来很高级，但你分得清哪些该用哪个区吗？最后全用标准模式。',
  ],
  'xiaomi-book-pro-14': [
    'Xiaomi Book Pro 14 八千多块的轻薄本，轻到你忘了它的存在。直到月底看信用卡账单，才想起来——哦，我买了台电脑。',
    '八千多买小米笔记本，同事问我为什么不买MacBook。我说我喜欢小米。他说...哦。',
    '散热声音大到图书馆里所有人都在看你。轻薄本的轻薄是外形，散热声音可不轻薄。',
  ],
  'redmi-k-pad-2': [
    'REDMI K Pad 2 游戏平板，3399元起。买前说是生产力工具，买后变成原神启动器。屏幕大到能看清每个抽卡动画的细节。',
    '大屏打游戏确实爽，但打半小时手就酸了。平板太重，手柄太贵，最后还是用手机打。',
    '3399买个游戏平板，还是3399买个Switch？选了平板，然后发现...原神在Switch上也能玩。',
  ],
  'redmi-pad-2-pro': [
    'REDMI Pad 2 Pro 一千多块钱的平板，性价比高到让iPad无地自容。当然，App Store的app数量也无地自容。',
    '一千多的平板，买来到底干嘛？看视频手机更方便，办公电脑更好用。它...泡面盖最称职。',
    '和iPad比软件生态，差距不是一个量级。但iPad的价格也不是一个量级。所以...各取所需吧。',
  ],
  'xiaomi-router-be3600': [
    'Xiaomi路由器 BE3600，159块钱的WiFi 7路由器。便宜到你以为是诈骗，但它是真的。信号嘛...一分钱一分货。',
    '159块的WiFi 7，穿一堵墙信号就剩一格。便宜路由器的信号覆盖，和你家面积一样——有限。',
    '一分钱一分货，159块你期望什么？能上网就行了。稳定？那是549块的功能。',
  ],
  'redmi-watch-6': [
    'REDMI Watch 6，便宜又好用的智能手表。功能多到你根本用不完，但你还是会只用它看时间。',
    '健康监测数据，参考一下就好。别太当真，不然你会被自己的数据吓到。',
    '和手环比多了屏幕，和Apple Watch比少了...everything。但价格差了十倍，所以...',
  ],
  'redmi-buds-8': [
    'REDMI Buds 8 入门耳机，价格低到让你怀疑人生——我以前为什么要花一千多买耳机？',
    '便宜耳机音质就听个响。但"听个响"也分好坏，这个响...嗯，能响就行。',
    '降噪效果约等于没有。但这个价格，你还想要降噪？要什么自行车。',
  ],
  'redmi-buds-8-pro': [
    'REDMI Buds 8 Pro 中端耳机，音质好到你开始嫌弃手机自带的扬声器。然后你发现，手机本来就没有自带耳机。',
    '中端耳机音质能好到哪去？比上不足比下有余。但"有余"多少，你的耳朵说了算。',
    '和Buds 5 Pro差多少钱？差一百。差多少体验？嗯...也差一百。',
  ],
  'xiaomi-camera-c701': [
    '小米智能摄像机 C701，AI人形侦测。它能认出你家人，也能认出你偷吃零食。这不是安防，这是家庭监察系统。',
    '半夜AI误报，手机疯狂推送"检测到人形"。起来一看，是窗帘被风吹动了。吓得我差点报警。',
    '3K画质，看清你每一个尴尬瞬间。你确定要在家里装这个？隐私：不存在的。',
  ],
  'mi-door-lock': [
    '小米智能门锁，3D人脸识别。再也不怕忘带钥匙了。但你忘带手机的时候，就另说了。',
    '人脸识别戴口罩能认出来吗？冬天戴帽子呢？化妆了呢？智能锁：我不认识你了。',
    '没电了怎么办？外面的人进不来，里面的人出不去。智能锁变智障锁。',
  ],
  'mi-electric-kettle': [
    '米家电水壶，304不锈钢，烧水只要几分钟。但你等水开的那几分钟，感觉比等外卖还漫长。',
    '智能电水壶...电水壶要什么智能？烧水就是烧水，加个APP就能烧得更快吗？',
    '304不锈钢，但你用久了水垢照样来。不锈钢不绣，但水垢不挑材质。',
  ],
  'mi-hair-dryer': [
    '米家负离子吹风机，57°C恒温护发。吹完头发确实顺滑，顺滑到你以为自己换了个人。',
    '负离子到底有没有用？商家说有，专家说看情况，我说...吹干就行别整这些花里胡哨的。',
    '和戴森比差了几条街，但价格差了十几倍。所以你选哪个？我选便宜的，然后羡慕戴森。',
  ],
  'body-scale-s400': [
    '小米体脂秤 S400，150项身体指标。它会告诉你一切你不想知道的数据。站上去之前请做好心理准备。',
    '150项指标，你一项也看不懂。体脂率、内脏脂肪、基础代谢...你只知道一个数字：体重。',
    '每天称体重，焦虑症加重了。体脂秤最大的副作用，是让你对自己的身体产生怀疑。',
  ],
  'nail-clipper': [
    '小米指甲刀，防飞溅设计。但你还是会剪到地上，因为你的技术不是工具能拯救的。',
    '不锈钢指甲刀，小米出品。下一步是不是出小米创可贴、小米棉签、小米牙签？生态帝国无处不在。',
    '防飞溅设计，听起来很高级。但你试试，该飞还是会飞。技术问题不是工具能解决的。',
  ],
  'mi-backpack': [
    '小米极简都市背包，防泼溅设计。下雨天你的电脑是安全的，但你的肩膀不是。',
    '极简到连个放水杯的地方都没有。极简主义的代价，是你的水杯只能拿在手上。',
    '15.6寸电脑仓，放进去刚刚好。但背久了，肩膀酸到你想把电脑扔了。',
  ],
  'mi-battery': [
    '彩虹电池，10年保质期。十年后你翻出来，它还能用。但你已经忘了你当初买它是要装在什么里了。',
    '彩虹颜色好看，但电池不就是用完就扔吗？你又不会把电池摆出来当装饰品。',
    '便宜是便宜，但便宜电池漏液怎么办？到时候遥控器报废，得不偿失。',
  ],
  'usb-fan': [
    '小米桌面风扇，USB供电。USB供电意味着——你的电脑没电了，风扇也停了。科技以断电为本。',
    'USB供电风力能有多大？1档就像在对你眨眼，4档也就...嗯，勉强能感觉到风。',
    '夏天靠这个小风扇能活吗？能，如果你不开空调的话。但你为什么不开空调？因为电费贵。',
  ],
  'mi-water-purifier': [
    '米家净水器 1200G，RO反渗透。从此你喝的水比你的眼泪还纯净。但你的眼泪，小米暂时还没法净化。',
    '滤芯换一次多少钱？心在滴血。净水器净化了水，也净化了你的钱包。',
    'RO反渗透把矿物质也过滤了，喝纯水真的好吗？有人说好，有人说不好，我说...管他呢，先净水再说。',
  ],
  'xiaomi-sound-pro': [
    'Xiaomi Sound Pro，高端蓝牙音箱。音质好到你开始嫌弃你的邻居——不是因为隔音，是因为他们的音箱太差了。',
    '高端蓝牙音箱，价格倒是挺高端的。音质嘛...蓝牙传输有上限，再好的喇叭也白搭。',
    '和Bose、JBL比？不在一个档次。但价格也不在一个档次。所以...你懂的。',
  ],
  'xiaomi-smart-display-6': [
    '小米智能家庭屏 6，带屏智能音箱。你可以让它放歌、查天气、看视频。但你最后只会用它当闹钟。',
    '6寸屏幕看视频？你手机都比它大。但它是智能音箱，所以...看个天气预报还是可以的。',
    '小爱同学在屏幕上更蠢了。你说一句话，它理解成三句话，然后给你三个错误答案。',
  ],
  'redmi-pad-2-se': [
    'REDMI Pad 2 SE，1099块钱的平板。便宜到你买来当泡面盖都觉得划算。看剧？那更是超值了。',
    '1099的平板，屏幕素质和iPad差几个时代。但价格也差了几个时代。一分钱一分货。',
    '买来新鲜两天就吃灰。平板的宿命，就是从"我要用它学习"变成"泡面盖"。',
  ],
  'mi-band-9-pro': [
    '小米手环 9 Pro，上一代的手环Pro。虽然已经不是最新款，但它的存在证明了一件事——等等党永远在胜利。',
    '上一代了还买？等等党说：便宜就是正义。新款党说：你永远在等下一代。谁对？都对。',
    '和手环10比差多少？差一代。差多少体验？可能差0.5代。但价格差了多少？这才是关键。',
  ],
}

// Fallback praises when API is unavailable
const FALLBACK_PRAISES = {
  'mimo-ai': [
    '说实话，MiMo 大模型真的让我刮目相看。小米自研能做到这个水平，国产AI有希望了。',
    '用 MiMo 聊天，它居然能听懂我的方言。小米在AI这块确实下了功夫，不是噱头。',
  ],
  'xiaomi-17': [
    'Xiaomi 17 拿到手那一刻我就知道，这四千多花得值。骁龙8至尊版加徕卡调色，日常拍照随手一拍就是大片。',
    '用了三个月了，越用越喜欢。续航比我预期好太多，一天中度使用完全没问题。小米这次真的站起来了。',
  ],
  'xiaomi-17-ultra': [
    'Xiaomi 17 Ultra 的1英寸主摄...我拍了张夜景发朋友圈，二十多个人问我是用什么相机拍的。手机？对，手机。',
    '6999的影像旗舰，以前觉得贵。用了一个月，我觉得这是今年最值的投资。每张照片都像精修过的。',
  ],
  'su7': [
    'SU7 加速 2.78 秒破百，第一次踩下去那种推背感...我词穷了。年轻人的第一辆车，雷总没骗人。',
    '开 SU7 半年了，越开越喜欢。车机流畅、智驾好用、充电也快。小米第一次造车就这水平，真的牛。',
    'SU7 的外观设计太好看了，停在路边回头率比 BBA 还高。朋友坐我车都说：这真是小米？',
  ],
  'su7-ultra': [
    'SU7 Ultra 1548马力，纽北最速四门车。中国品牌能做到这一步，作为中国人我真的很骄傲。',
    '三电机、碳陶刹车、主动尾翼...这是超跑的配置，却是四门轿车的价格。小米重新定义了性能车。',
  ],
  'xiaomi-pad-8-pro': [
    'Xiaomi Pad 8 Pro 骁龙8至尊版平板，分屏办公丝滑到起飞。生产力工具实至名归，不是买后爱奇艺。',
    '2899 买到骁龙8至尊版平板，性价比太高了。屏幕素质也好，看剧修图都很舒服。',
  ],
  'mi-tv-s-pro-2026': [
    '小米电视S Pro 2026 的 Mini LED 千级分区，看电影的画质真的惊艳。6499 这个价位，无敌。',
    '144Hz 大屏打游戏太爽了，画面丝滑得不像电视。小米在电视这块确实有两把刷子。',
  ],
  'redmi-k90': [
    'REDMI K90 两千多块钱的骁龙旗舰，日常使用完全不输四千的手机。性价比之王，没得说。',
    'K90 拍照比我预期好太多了，两千块的手机拍出四千的效果。小米的算法调教真的进步了。',
  ],
  'mi-band-10': [
    '小米手环 10 全球销量最高不是没有原因的。轻便、准确、续航长，百元价位的天花板。',
    '戴了两年小米手环了，从 8 代到 10 代。每一代都在进步，这个价格能做到这些功能，真心佩服。',
  ],
  'xiaomi-buds-6': [
    'Xiaomi Buds 6 降噪效果让我在地铁上也能安静听歌。音质超出预期，这个价位太值了。',
    '戴了一天耳朵也不疼，佩戴舒适度满分。小米在耳机这块越来越成熟了。',
  ],
  'xiaomi-ai-glasses': [
    '小米AI眼镜出国旅游真的好用，实时翻译帮了大忙。科技改变生活，不是说说而已。',
    '戴着小米AI眼镜走在路上，感觉自己活在未来。翻译、导航、拍照一副眼镜全搞定。',
  ],
}

function getRandomFallback(productId, tone = 'roast') {
  const pool = tone === 'praise' ? FALLBACK_PRAISES : FALLBACK_ROASTS
  const items = pool[productId]
  if (items) return items[Math.floor(Math.random() * items.length)]
  return tone === 'praise'
    ? '这个产品真的很不错，用了就知道。小米这次确实用心了。'
    : '这个产品太优秀了，连我都找不到槽点。等等，这是不是本身就是个槽点？'
}

/**
 * 分析文案情绪，生成 user 消息的情绪指导
 * 只返回 user 消息内容，不在 assistant 文本里加任何标签
 */
function analyzeEmotion(text) {
  const negWords = text.match(/差|烂|垃圾|坑爹|坑人|失望|后悔|无语|气死|气到|烦躁|受不了|恶心|拉胯|背刺|故障|翻车|缩水|掉价|骗|割韭菜|没用|难用/g)
  const posWords = text.match(/真好|真牛|厉害|真爽|真香|真值|喜欢|爱了|值了|太棒|太强|优秀|惊艳|舒服|漂亮|好看/g)
  const exclaim = (text.match(/！/g) || []).length
  const neg = negWords ? negWords.length : 0
  const pos = posWords ? posWords.length : 0

  if (neg >= 3) return '你很无奈，越说越委屈，语气从抱怨变成叹气'
  if (neg >= 2 && exclaim >= 2) return '你很生气，越说越激动，语速加快音量提高'
  if (neg >= 2) return '你很无奈，语气带着失望和抱怨'
  if (neg >= 1 && exclaim >= 1) return '你有点委屈，语气从平静到激动'
  if (pos >= 3) return '你很兴奋，越说越开心，忍不住要跟朋友分享'
  if (pos >= 2) return '你挺满意，语气轻松愉快'
  if (exclaim >= 3) return '你很激动，情绪高涨，语速偏快'
  if (neg >= 1) return '你有点失望，语气带着无奈'
  if (pos >= 1) return '你有点惊喜，越说越认可'
  return '用自然、有感情的语气说'
}

/**
 * 文本预处理：只做最小干预
 * 不加任何 TTS 标签，完全交给 user 消息和自然标点控制节奏
 */
function injectPacingTags(text) {
  return text
}

/**
 * 给真实评论加语气词，让书面语变口语
 * 不改原内容，只在合适位置插入口头语
 */
const DIALECT_INTERJECTIONS = {
  '东北话': { neg: ['哎呀妈呀，', '我滴妈，', '可拉倒吧，'], pos: ['嘎嘎', '贼拉', '嗷嗷'], neutral: ['整啥呢，', '你说这叫啥事，'] },
  '四川话': { neg: ['哎哟喂，', '锤子哦，', '龟儿子的，'], pos: ['巴适', '安逸', '要得'], neutral: ['啥子嘛，', '你说嘛，'] },
  '粤语': { neg: ['唔系嘛，', '搞咩啊，', '离谱喔，'], pos: ['好犀利', '真係', '叻仔'], neutral: ['系咁先，', '唔好意思啊，'] },
  '台湾腔': { neg: ['天啊，', '真的假的啦，', '傻眼欸，'], pos: ['超赞的', '好扯哦', '有够夸张'], neutral: ['那个，', '就是说欸，'] },
  '陕西话': { neg: ['额贼，', '我的天爷，', '嘹咋咧，'], pos: ['美得很', '嘹滴很', '嫽扎咧'], neutral: ['额给你说嘛，', '你听额讲，'] },
  '河南话': { neg: ['乖乖嘞，', '我的天，', '不中啊，'], pos: ['可得劲', '血好', '中'], neutral: ['弄啥嘞，', '你听俺说，'] },
  '吴方言': { neg: ['搞啥啦，', '要死快了，', '啥意思啦，'], pos: ['嗲', '结棍', '灵光'], neutral: ['对伐，', '侬听我讲，'] },
  '北方口音': { neg: ['我去，', '好家伙，', '这叫什么事啊，'], pos: ['倍儿棒', '牛', '靠谱'], neutral: ['得了吧，', '您瞧瞧，'] },
}

export function spiceUpReview(text, dialectName = '') {
  const negWords = /差|烂|垃圾|坑|失望|后悔|无语|恶心|拉胯|背刺|故障|翻车|骗|割韭菜|没用|难用|烦|受不了/
  const posWords = /好|牛|厉害|爽|真香|喜欢|爱|值|赞|棒|强|惊艳|舒服|漂亮|好看/
  const isNeg = negWords.test(text)
  const isPos = posWords.test(text)
  const dialect = DIALECT_INTERJECTIONS[dialectName]

  let result = text

  // 开头加语气词 — 优先用方言口癖
  if (Math.random() < 0.4) {
    let starters
    if (dialect) {
      starters = isNeg ? dialect.neg : isPos ? dialect.pos.map(s => s + '，') : dialect.neutral
    } else {
      starters = isNeg
        ? ['哎，', '啊，', '啧，', '唉，']
        : isPos
          ? ['嘿，', '哇，', '嗯，', '呦，']
          : ['嗯，', '那个，', '就是说，']
    }
    result = starters[Math.floor(Math.random() * starters.length)] + result
  }

  // "结果""没想到"前加语气词
  result = result.replace(/(结果|没想到|谁知道)/g, (match) => {
    const fillers = dialect ? dialect.neg : ['哎，', '啊，', '啧，']
    return fillers[Math.floor(Math.random() * fillers.length)] + match
  })

  // 句末感叹号前加语气词（只在中间句子，不改第一句）
  result = result.replace(/([^，。！？]{2,6})！/g, (match, before) => {
    if (!before.includes('。') && !before.includes('！')) return match
    const fillers = dialect
      ? (isNeg ? dialect.neg.map(s => s.replace('，', '')) : dialect.pos)
      : ['啊', '呀', '嘛']
    return before + fillers[Math.floor(Math.random() * fillers.length)] + '！'
  })

  return result
}

export class MiMoClient {
  constructor() {
    this.model = 'mimo-v2.5-pro'
    this.apiFailedUntil = 0 // timestamp; 0 means no cooldown active
    this.activeController = null // current in-flight AbortController
  }

  cancel() {
    if (this.activeController) {
      this.activeController.abort()
      this.activeController = null
    }
  }

  async generateRoast(productName, productCategory, productDesc, mode = 'roast', angle = '', dialectVocab = '', tone = 'roast') {
    if (Date.now() < this.apiFailedUntil) {
      return { text: getRandomFallback(productName, tone), source: 'fallback' }
    }

    const prompts = tone === 'praise' ? PRAISE_SYSTEM_PROMPTS : SYSTEM_PROMPTS
    const defaultMode = tone === 'praise' ? 'praise' : 'roast'
    const systemPrompt = prompts[mode] || prompts[defaultMode]
    const angleHint = angle ? `这次从「${angle}」这个角度来说。` : ''
    const vocabHint = dialectVocab ? `用这个方言说话，自然地穿插这些口癖词汇：${dialectVocab}。文案本身就要有方言味儿，不要写标准普通话。` : ''
    const isPraise = tone === 'praise'
    const userPrompt = isPraise
      ? `你是一个真实用户，跟朋友安利「${productName}」（${productCategory}）。${productDesc}。${angleHint}${vocabHint}说说你的真实体验，真诚地说，像在跟朋友推荐好东西。直接说，不要加任何前缀。只夸这个型号本身，不要混淆同系列其他型号。`
      : `你是一个真实用户，跟朋友吐槽「${productName}」（${productCategory}）。${productDesc}。${angleHint}${vocabHint}说说你的真实体验，带情绪地说，像在跟朋友抱怨。直接说，不要加任何前缀。只吐槽这个型号本身，不要混淆同系列其他型号。`

    const controller = new AbortController()
    this.activeController = controller
    const timeout = setTimeout(() => controller.abort(), API_TIMEOUT)

    try {
      const response = await fetch(`${API_BASE}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 500,
          temperature: 0.95,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
          thinking: { type: 'disabled' },
        }),
        signal: controller.signal,
      })

      clearTimeout(timeout)

      if (!response.ok) {
        throw new Error(`API ${response.status}`)
      }

      const data = await response.json()
      const textBlock = data.content?.find(b => b.type === 'text')
      const text = textBlock?.text
      if (!text) throw new Error('Empty response')

      this.apiFailedUntil = 0
      return { text, source: 'api' }
    } catch (e) {
      if (e.name === 'AbortError') throw e
      console.warn('MiMo API failed:', e.message)
      this.apiFailedUntil = Date.now() + 30000 // 30s cooldown, not permanent
      return { text: getRandomFallback(productName, tone), source: 'fallback' }
    } finally {
      clearTimeout(timeout)
      if (this.activeController === controller) this.activeController = null
    }
  }

  async generateRoastStream(productName, productCategory, productDesc, mode = 'roast', angle = '', dialectVocab = '', tone = 'roast') {
    if (Date.now() >= this.apiFailedUntil) {
      const controller = new AbortController()
      this.activeController = controller
      const timeout = setTimeout(() => controller.abort(), API_TIMEOUT)

      try {
        const prompts = tone === 'praise' ? PRAISE_SYSTEM_PROMPTS : SYSTEM_PROMPTS
        const defaultMode = tone === 'praise' ? 'praise' : 'roast'
        const systemPrompt = prompts[mode] || prompts[defaultMode]
        const angleHint = angle ? `这次从「${angle}」这个角度来说。` : ''
        const vocabHint = dialectVocab ? `用这个方言说话，自然地穿插这些口癖词汇：${dialectVocab}。文案本身就要有方言味儿，不要写标准普通话。` : ''
        const isPraise = tone === 'praise'
        const userPrompt = isPraise
          ? `你是一个真实用户，跟朋友安利「${productName}」（${productCategory}）。${productDesc}。${angleHint}${vocabHint}说说你的真实体验，真诚地说，像在跟朋友推荐好东西。直接说，不要加任何前缀。只夸这个型号本身，不要混淆同系列其他型号。`
          : `你是一个真实用户，跟朋友吐槽「${productName}」（${productCategory}）。${productDesc}。${angleHint}${vocabHint}说说你的真实体验，带情绪地说，像在跟朋友抱怨。直接说，不要加任何前缀。只吐槽这个型号本身，不要混淆同系列其他型号。`

        const response = await fetch(`${API_BASE}/v1/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: this.model,
            max_tokens: 300,
            temperature: 0.95,
            stream: true,
            system: systemPrompt,
            messages: [{ role: 'user', content: userPrompt }],
            thinking: { type: 'disabled' },
          }),
          signal: controller.signal,
        })

        clearTimeout(timeout)

        if (!response.ok) throw new Error(`API ${response.status}`)
        this.apiFailedUntil = 0
        return this.handleSSEStream(response)
      } catch (e) {
        if (e.name === 'AbortError') throw e
        console.warn('MiMo stream failed, using fallback:', e.message)
        this.apiFailedUntil = Date.now() + 30000
      } finally {
        clearTimeout(timeout)
        if (this.activeController === controller) this.activeController = null
      }
    }

    // Fallback: simulate streaming with pre-written content
    return this.fallbackStream(getRandomFallback(productName, tone))
  }

  async *fallbackStream(text) {
    for (const char of text) {
      yield char
      await new Promise(r => setTimeout(r, 30 + Math.random() * 40))
    }
  }

  async *handleSSEStream(response) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data: ')) continue
          const jsonStr = trimmed.slice(6)
          if (jsonStr === '[DONE]') return

          try {
            const event = JSON.parse(jsonStr)
            if (event.type === 'content_block_delta' && event.delta?.text) {
              yield event.delta.text
            }
          } catch {
            // skip malformed
          }
        }
      }
    } finally {
      reader.releaseLock()
    }
  }

  async generateSpeech(text, config = {}) {
    const { voice = '冰糖', style = '', tagPrefix = '', isClone, refAudio, cloneStyle } = config
    console.log('[MiMo TTS] voice:', voice, 'isClone:', !!isClone, 'style:', style)
    const controller = new AbortController()
    this.activeController = controller
    const timeout = setTimeout(() => controller.abort(), 30000)

    try {
    // 分析文案情绪，生成 user 消息的情绪指导
    const emotion = analyzeEmotion(text)

    // user 消息 = 方言风格 + 情绪指导（最强控制通道）
    const userContent = isClone
      ? (cloneStyle || '用自然、有感情的语气说话')
      : [style, emotion].filter(Boolean).join('。')

    // assistant 消息 = tagPrefix(方言标签) + 纯净文本
    const assistantContent = tagPrefix ? `${tagPrefix}${text}` : text

    const body = {
      model: isClone ? 'mimo-v2.5-tts-voiceclone' : 'mimo-v2.5-tts',
      messages: [
        { role: 'user', content: userContent },
        { role: 'assistant', content: assistantContent },
      ],
      audio: { format: 'wav', voice: isClone ? refAudio : voice },
    }

    let response
    try {
      response = await fetch(`${MIMO_DIRECT}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${MIMO_KEY}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('TTS 请求超时(30秒)')
      throw new Error('TTS 网络请求失败: ' + e.message)
    }

    if (!response.ok) {
      const errBody = await response.text().catch(() => '')
      throw new Error(`TTS API 返回 ${response.status}: ${errBody.slice(0, 200)}`)
    }

    let data
    try {
      data = await response.json()
    } catch (e) {
      throw new Error('TTS 返回的不是有效JSON')
    }

    const audioData = data.choices?.[0]?.message?.audio?.data
    if (!audioData) {
      console.error('[MiMo TTS] 响应缺少audio.data:', JSON.stringify(data).slice(0, 200))
      throw new Error('TTS 响应中没有音频数据')
    }
    console.log('[MiMo TTS] 音频数据长度:', audioData.length)
    return audioData
    } finally {
      clearTimeout(timeout)
      if (this.activeController === controller) this.activeController = null
    }
  }

  getRandomMode() {
    return MODES[Math.floor(Math.random() * MODES.length)]
  }
}

let instance = null

export function getMiMoClient() {
  if (!instance) instance = new MiMoClient()
  return instance
}

