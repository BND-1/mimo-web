// 小米银河系 — 产品按重要性分层
// tier 0: 太阳（核心中的核心）
// tier 1: 大行星（核心旗舰产品）
// tier 2: 中等行星（重要产品）
// tier 3: 小卫星（生态产品）
// tier 4: 小行星带（边缘/趣味产品）
//
// 数据来源：mi.com 商城 + xiaomiev.com 官网（2026-04-30 验证）
// 详细溯源见 data/products-sources.csv

export const productTiers = [
  {
    tier: 0,
    label: '太阳',
    orbitRadius: 0,
    sizeScale: 2.0,
    glowIntensity: 0.8,
    products: [
      { id: 'mimo-ai', name: 'MiMo AI', category: '小米大脑', color: '#FF6900', icon: '🧠', description: '小米自研大模型，整个小米宇宙的中心', source: 'mi.com 官网导航', roastAngles: ['自研大模型的实力对比GPT/claude', '幻觉问题和回答质量', '小米生态的AI整合能力', '隐私数据安全问题', '和小爱同学的关系'], praiseAngles: ['自研大模型能听懂方言真的牛', '生态整合能力让智能家居联动丝滑', '国产AI能做到这个水平值得骄傲'] },
    ],
  },
  {
    tier: 1,
    label: '核心行星',
    orbitRadius: 5,
    sizeScale: 1.4,
    glowIntensity: 0.5,
    products: [
      { id: 'xiaomi-17', name: 'Xiaomi 17', category: '旗舰手机', color: '#3498db', icon: '📱', description: '骁龙8至尊版，徕卡光学，4299元起', source: 'mi.com/shop/buy?product_id=21931', roastAngles: ['首发骁龙8至尊版发热严重', '徕卡联名到底是噱头还是真本事', '4299的价格到底值不值', 'MIUI/HyperOS系统广告和臃肿', '和iPhone/华为旗舰比到底差在哪'], praiseAngles: ['骁龙8至尊版性能日常丝滑', '徕卡调色拍照随手出大片', '4299旗舰价格真香', '小屏旗舰手感太舒服了'] },
      { id: 'xiaomi-17-ultra', name: 'Xiaomi 17 Ultra', category: '超旗舰手机', color: '#2980b9', icon: '📱', description: '影像旗舰，1英寸主摄，6999元起', source: 'mi.com/shop/buy?product_id=22422', roastAngles: ['1英寸大底拍照真的有那么神吗', '6999的价格买小米你疯了吗', '太厚重了口袋装不下', '影像旗舰日常拍照反而不如普通手机', '和vivo X200 Ultra比谁更值得买'], praiseAngles: ['1英寸主摄夜景拍完朋友以为是相机', '影像算法调教真的进步巨大', '6999买到旗舰影像体验太值了'] },
      { id: 'su7', name: 'SU7', category: '电动汽车', color: '#e74c3c', icon: '🚗', description: '小米首款电动汽车，2.78秒破百', source: 'xiaomiev.com', roastAngles: ['2.78秒破百但你敢天天这么踩吗', '续航虚标冬天打几折', '充电桩排队充电速度慢', '车机系统卡顿bug多', '保险贵维修贵保值率低', '后排空间小坐着憋屈', '提车等半年产能跟不上'], praiseAngles: ['2.78秒破百推背感让人上瘾', '外观设计太好看了回头率爆表', '车机流畅智驾好用越开越喜欢', '小米第一次造车就这水平太牛了', '性价比碾压同级BBA'] },
      { id: 'su7-ultra', name: 'SU7 Ultra', category: '超级跑车', color: '#c0392b', icon: '🏎️', description: '纽北最速四门车，1548马力三电机', source: 'xiaomiev.com', roastAngles: ['1548马力你用得上吗日常买菜车', '纽北最速但中国有几个纽北', '价格够买两台普通SU7了', '三电机续航是不是更拉了', '赛道模式普通人一辈子用不到一次'], praiseAngles: ['1548马力三电机超跑配置太疯狂', '纽北最速四门车中国品牌太争气了', '碳陶刹车主动尾翼这配置无敌'] },
      { id: 'xiaomi-pad-8-pro', name: 'Xiaomi Pad 8 Pro', category: '平板电脑', color: '#2ecc71', icon: '📟', description: '骁龙8至尊版，2899元起', source: 'mi.com/shop/buy?product_id=21871', roastAngles: ['买前生产力买后爱奇艺', '骁龙8至尊版看剧确实爽但浪费了', '平板生态和iPad差太远', '键盘配件贵到离谱', '和iPad Air比性价比真香但软件差'], praiseAngles: ['骁龙8至尊版平板分屏办公太丝滑', '2899买到旗舰平板性价比之王', '屏幕素质好修图看剧都很舒服'] },
      { id: 'mi-tv-s-pro-2026', name: '小米电视S Pro 2026', category: '智能电视', color: '#9b59b6', icon: '📺', description: 'Mini LED千级分区，144Hz，6499元起', source: 'mi.com/shop/buy?product_id=10050131', roastAngles: ['千级分区但实际画质和OLED比差远了', '开机广告烦死人', '系统越用越卡', '144Hz你拿电视打游戏吗', '遥控器设计反人类'], praiseAngles: ['Mini LED千级分区看电影画质惊艳', '144Hz大屏打游戏丝滑到起飞', '6499这个价位无敌了'] },
    ],
  },
  {
    tier: 2,
    label: '重要行星',
    orbitRadius: 8,
    sizeScale: 1.1,
    glowIntensity: 0.35,
    products: [
      { id: 'redmi-k90', name: 'REDMI K90', category: '性价比旗舰', color: '#e67e22', icon: '📱', description: '骁龙旗舰，2599元起', source: 'mi.com/shop/buy?product_id=22172', roastAngles: ['2599的骁龙旗舰总得在什么地方缩水吧', '拍照能看但和旗舰差一档', '塑料中框手感廉价', '系统广告无处不在', '首发就降价背刺老用户'], praiseAngles: ['2599的骁龙旗舰日常完全不输四千的', '拍照比我预期好太多了', '性价比之王没得说'] },
      { id: 'redmi-turbo-5', name: 'REDMI Turbo 5', category: '性能手机', color: '#d35400', icon: '📱', description: '性能小钢炮，2299元起', source: 'mi.com/shop/buy?product_id=22526', roastAngles: ['性能小钢炮但发热也是小钢炮', '跑分高日常体验没感觉', '拍照就是扫码水平', '塑料后壳廉价感拉满', '和K90比到底选哪个头大'], praiseAngles: ['2299跑分两百万太猛了', '日常使用丝滑完全够用', '这个价位能有这性能真心佩服'] },
      { id: 'mix-flip-2', name: 'MIX Flip 2', category: '小折叠', color: '#9b59b6', icon: '📱', description: '小折叠旗舰，4999元起', source: 'mi.com/shop/buy?product_id=21423', roastAngles: ['折痕到底明不明显别骗人', '折叠屏寿命能撑几年', '外屏功能鸡肋', '4999买个折叠不如直板旗舰', '电池太小续航拉胯'], praiseAngles: ['折起来塞口袋太方便了', '外屏功能越来越实用', '折叠屏做到这质感小米进步太大了'] },
      { id: 'redmi-book-pro-16-2026', name: 'REDMI Book Pro 16', category: '笔记本电脑', color: '#34495e', icon: '💻', description: '2026款，7199元起', source: 'mi.com/shop/buy?product_id=24037', roastAngles: ['7199的笔记本屏幕素质到底怎么样', '散热压得住吗长时间办公', '接口太少全靠扩展坞', '和联想小新比谁更值', 'Windows on ARM兼容性问题'], praiseAngles: ['屏幕素质好到不像七千的本', '轻薄便携办公利器', '小米笔记本越做越成熟了'] },
      { id: 'mi-band-10', name: '小米手环 10', category: '智能穿戴', color: '#00bcd4', icon: '⌚', description: '全球销量最高手环', source: 'mi.com/shop/buy?product_id=21404', roastAngles: ['全球销量最高但谁真的天天戴', '心率监测准不准别是心理安慰', '屏幕太小看不清', '通知推送来了又怎样你还是会掏手机', '买来新鲜两天就吃灰'], praiseAngles: ['百元价位的天花板', '轻便准确续航长戴了就不想摘', '全球销量最高不是没道理的'] },
      { id: 'mi-watch-s5', name: 'Xiaomi Watch S5', category: '智能手表', color: '#607d8b', icon: '⌚', description: '旗舰智能手表', source: 'mi.com/shop/buy?product_id=23408', roastAngles: ['续航长但功能比Apple Watch差远了', '应用生态约等于没有', '表盘设计审美堪忧', '健康监测数据到底准不准', '和华为GT系列比有优势吗'], praiseAngles: ['续航长到你忘了要充电', '健康监测数据越来越准了', '百元价位能有这体验太香了'] },
      { id: 'xiaomi-buds-6', name: 'Xiaomi Buds 6', category: '真无线耳机', color: '#ff5722', icon: '🎧', description: '旗舰真无线耳机', source: 'mi.com/shop/buy?product_id=22419', roastAngles: ['降噪好到听不见妈叫吃饭', '音质和AirPods Pro比差多少', '连接稳定性有时候断连', '戴久了耳朵疼', '和Buds 5 Pro区别到底在哪'], praiseAngles: ['降噪效果地铁上也能安静听歌', '音质超出预期这个价位太值了', '戴一天耳朵也不疼舒适度满分'] },
      { id: 'xiaomi-ai-glasses', name: '小米AI眼镜', category: 'AI穿戴', color: '#7e57c2', icon: '👓', description: 'MicroLED光波导，AI实时翻译', source: 'mi.com/shop/buy?product_id=21399', roastAngles: ['翻译太直白闹笑话', '续航太短一天充几次', '戴着像外星人社死', 'AI功能噱头大于实用', '隐私问题别人看你眼镜在录像'], praiseAngles: ['出国旅游实时翻译帮了大忙', '一副眼镜搞定翻译导航拍照', '科技改变生活不是说说而已'] },
      { id: 'xiaomi-book-pro-14', name: 'Xiaomi Book Pro 14', category: '轻薄本', color: '#455a64', icon: '💻', description: '高端轻薄本，8499元起', source: 'mi.com/shop/buy?product_id=23472', roastAngles: ['8499买小米笔记本你认真的吗', '和MacBook Air比差距在哪', '散热声音大到像起飞', '接口少到可怜', '高端轻薄本小米品牌撑得起这个价吗'], praiseAngles: ['做工精致拿在手里质感拉满', '屏幕素质和MacBook有一拼', '小米高端本越做越有样子了'] },
      { id: 'redmi-note-15-pro-plus', name: 'REDMI Note 15 Pro+', category: '中端手机', color: '#ff7043', icon: '📱', description: '中端之王，1799元起', source: 'mi.com/shop/buy?product_id=21665', roastAngles: ['两亿像素拍完照等两秒', '1799的价格总得在什么地方省成本', '处理器日常够用但游戏拉胯', '塑料后壳手感差', '系统广告多到离谱'], praiseAngles: ['1799买到两亿像素太良心了', '日常使用完全够用性价比炸裂', '中端之王名不虚传'] },
    ],
  },
  {
    tier: 3,
    label: '生态卫星',
    orbitRadius: 11,
    sizeScale: 0.85,
    glowIntensity: 0.25,
    products: [
      { id: 'redmi-k90-pro-max', name: 'REDMI K90 Pro Max', category: '旗舰手机', color: '#e74c3c', icon: '📱', description: 'REDMI旗舰，4199元起', source: 'mi.com/shop/buy?product_id=22171', roastAngles: ['名字太长了念完就累了', '四千多的REDMI还算REDMI吗', '堆料堆到工程师头秃', '和小米17比选哪个纠结', '重量感人拿着像砖头'], praiseAngles: ['堆料堆到极致每一分钱都花在配置上', '四千多买到这配置太香了', 'REDMI旗舰终于站起来了'] },
      { id: 'redmi-k-pad-2', name: 'REDMI K Pad 2', category: '平板电脑', color: '#27ae60', icon: '📟', description: '游戏平板，3399元起', source: 'mi.com/shop/buy?product_id=23974', roastAngles: ['买前游戏平板买后原神启动器', '大屏打游戏手酸', '和iPad mini比生态差太多', '3399的价格定位尴尬', '散热怎么样长时间游戏会不会降频'], praiseAngles: ['大屏打游戏太爽了画面细节拉满', '性能强劲游戏平板就该这样', '3399买到游戏平板太值了'] },
      { id: 'redmi-pad-2-pro', name: 'REDMI Pad 2 Pro', category: '平板电脑', color: '#2ecc71', icon: '📟', description: '性价比平板，1799元起', source: 'mi.com/shop/buy?product_id=22535', roastAngles: ['性价比高到iPad无地自容但App Store差距大', '买来到底干嘛用', '屏幕素质和iPad差多少', '配件生态约等于没有', '系统优化和iPadOS比差几个档次'], praiseAngles: ['1799的平板性价比之王', '看视频办公完全够用', '小米平板生态越来越好了'] },
      { id: 'xiaomi-buds-5-pro', name: 'Xiaomi Buds 5 Pro', category: '真无线耳机', color: '#ff5722', icon: '🎧', description: '50dB降噪，LHDC 5.0', source: 'mi.com/shop/buy?product_id=20978', roastAngles: ['50dB降噪好到听不见世界', 'LHDC 5.0你手机支持吗', '和Buds 6比老款还值得买吗', '降噪太好走路危险', '音质到底能不能打AirPods Pro'], praiseAngles: ['50dB降噪世界瞬间安静了', '音质真的能打AirPods Pro', '小米耳机越来越有高端范了'] },
      { id: 'redmi-buds-8-pro', name: 'REDMI Buds 8 Pro', category: '真无线耳机', color: '#ff8a65', icon: '🎧', description: '中端耳机', source: 'mi.com/shop/buy?product_id=22137', roastAngles: ['中端耳机音质能好到哪去', '降噪效果和旗舰差几条街', '便宜是便宜但便宜有好货吗', '和Buds 5 Pro差多少钱差多少体验', '佩戴舒适度怎么样'], praiseAngles: ['中端耳机做成这样真心不错', '性价比高到让你怀疑以前为什么要花一千买耳机', '降噪效果超出价位预期'] },
      { id: 'xiaomi-router-be6500-pro', name: 'Xiaomi路由器 BE6500 Pro', category: '路由器', color: '#795548', icon: '📡', description: 'WiFi 7旗舰路由，549元', source: 'mi.com/xiaomi-routers/6500pro', roastAngles: ['WiFi 7你家宽带用得上吗', '信号穿墙能力到底怎么样', '549买个路由器值不值', '和华硕路由器比稳定性如何', '设置界面复杂到想砸路由器'], praiseAngles: ['WiFi 7信号穿墙能力真的强', '549买到旗舰路由太香了', '网络稳定打游戏延迟低'] },
      { id: 'xiaomi-router-be3600', name: 'Xiaomi路由器 BE3600', category: '路由器', color: '#8d6e63', icon: '📡', description: 'WiFi 7入门，159元', source: 'mi.com/xiaomi-routers/be-3600', roastAngles: ['159块的WiFi 7是不是阉割版', '便宜路由器信号能好到哪去', '一分钱一分货别抱太大期望', '穿一堵墙信号就剩一格', '稳定性怎么样会不会经常断'], praiseAngles: ['159块的WiFi 7太良心了', '便宜好用够用就行', '小米路由器性价比无敌'] },
      { id: 'xiaomi-smart-speaker-pro', name: '小爱音箱 Pro', category: '智能音箱', color: '#f39c12', icon: '🔊', description: '你的AI管家，红外遥控', source: 'mi.com/xiaomi-smart-speaker-pro', roastAngles: ['放的歌永远不是你想听的那首', '你说东它理解成西', '音质就那样听个响', '智能控制经常失灵', '半夜自己突然说话吓死人'], praiseAngles: ['语音控制智能家居太方便了', '小爱同学越来越聪明了', '红外遥控一个音箱控制全家电器'] },
      { id: 'xiaomi-sound-pro', name: 'Xiaomi Sound Pro', category: '音箱', color: '#ff8f00', icon: '🔊', description: '高端蓝牙音箱', source: 'mi.com/speakers/sound-pro', roastAngles: ['高端蓝牙音箱音质能高端到哪去', '和Bose/JBL比差多少', '价格倒是挺高端的', '蓝牙音箱音质有上限别期望太高', '放客厅还是卧室纠结'], praiseAngles: ['音质真的有高端范儿', '低音浑厚高音清亮', '小米音箱越做越有品味了'] },
      { id: 'xiaomi-smart-display-6', name: '小米智能家庭屏 6', category: '智能音箱', color: '#ffa726', icon: '📺', description: '带屏智能音箱', source: 'mi.com/shop/buy?product_id=16311', roastAngles: ['最后只会用它当闹钟', '6寸屏幕看视频太小', '小爱同学在屏幕上更蠢了', '放在厨房被油烟熏', '功能多到你根本用不完但你只会用一个'], praiseAngles: ['带屏智能音箱看菜谱太方便了', '厨房神器边做饭边看视频', '小爱同学在屏幕上更好用了'] },
      { id: 'redmi-watch-6', name: 'REDMI Watch 6', category: '智能手表', color: '#90a4ae', icon: '⌚', description: '性价比手表', source: 'mi.com/shop/buy?product_id=22153', roastAngles: ['便宜好用但你只会用它看时间', '健康监测数据参考一下就好', '表盘设计一言难尽', '和手环比多了什么', '功能多到用不完但你只用看时间'], praiseAngles: ['便宜好用功能够用', '健康监测越来越准了', '百元手表做到这水平真心不错'] },
      { id: 'redmi-buds-8', name: 'REDMI Buds 8', category: '真无线耳机', color: '#ffab91', icon: '🎧', description: '入门耳机', source: 'mi.com/shop/buy?product_id=23966', roastAngles: ['价格低到让你怀疑以前为什么要花一千买耳机', '音质就听个响别期望太高', '降噪效果约等于没有', '便宜耳机寿命能有多长', '和AirPods比差了十个档次但价格差了一百倍'], praiseAngles: ['价格低到离谱但能用', '入门耳机就该这样简单好用', '小米把耳机价格打下来了'] },
      { id: 'mi-fridge-636', name: '米家冰箱 636L', category: '大家电', color: '#e3f2fd', icon: '🧊', description: '对开门冰箱，1949元', source: 'mi.com/shop/buy?product_id=22504', roastAngles: ['大到能装下一周的外卖前提是你有外卖', '1949买个冰箱你敢用吗', '对开门占地方小户型放不下', '制冷效果和海尔比怎么样', '智能功能有什么用冰箱不就是制冷吗'], praiseAngles: ['636L大到能装下两周的食材', '1949买个大冰箱太良心了', '制冷效果好噪音还小'] },
      { id: 'mi-air-conditioner', name: '小米空调 1.5匹', category: '大家电', color: '#90caf9', icon: '❄️', description: '新1级能效，1899元', source: 'mi.com/shop/buy?product_id=13143', roastAngles: ['制冷好到夏天盖被子但电费呢', '1899的空调能用几年', '安装费用比空调还贵', '噪音大不大晚上能睡着吗', '和格力美的比质量如何'], praiseAngles: ['1899一级能效太良心了', '制冷效果好噪音还小', '小米大家电越做越靠谱了'] },
      { id: 'mi-washing-machine-pro', name: '米家洗衣机 Pro', category: '大家电', color: '#b3e5fc', icon: '👕', description: '三区滚筒10kg，4699元', source: 'mi.com/shop/buy?product_id=21811', roastAngles: ['三区洗护最后还是全扔进去因为懒', '4699买小米洗衣机认真的吗', '10kg够一家几口用', '洗得干净吗别把衣服洗坏了', '和海尔小天鹅比靠谱吗'], praiseAngles: ['三区洗护内衣外衣分开洗太卫生了', '洗得干净还不伤衣服', '小米洗衣机真的能打了'] },
      { id: 'mi-band-9-pro', name: '小米手环 9 Pro', category: '智能穿戴', color: '#4dd0e1', icon: '⌚', description: '上一代手环Pro', source: 'mi.com/shop/buy?product_id=20580', roastAngles: ['上一代了还买是不是等等党又赢了', '和手环10比差多少', 'Pro版比普通版多了啥', '买新不买旧但旧款便宜啊', '功能够用就行何必追新款'], praiseAngles: ['上一代了还这么能打', '便宜够用等等党的胜利', '小米手环每一代都在进步'] },
    ],
  },
  {
    tier: 4,
    label: '小行星带',
    orbitRadius: 14,
    sizeScale: 0.6,
    glowIntensity: 0.15,
    products: [
      { id: 'redmi-pad-2-se', name: 'REDMI Pad 2 SE', category: '平板电脑', color: '#a5d6a7', icon: '📟', description: '入门平板，1099元', source: 'mi.com/shop/buy?product_id=24235', roastAngles: ['1099买来当泡面盖都划算', '屏幕素质和iPad差几个时代', '性能就看看视频别想太多', '买来新鲜两天就吃灰', '和手机比优势在哪'], praiseAngles: ['1099买个平板看视频太划算了', '入门平板就该这样简单好用', '小米把平板价格打下来了'] },
      { id: 'xiaomi-camera-c701', name: '小米智能摄像机 C701', category: '安防', color: '#26a69a', icon: '📷', description: '3K画质，AI人形侦测', source: 'mi.com 商城分类页', roastAngles: ['它能认出你偷吃零食', 'AI人形侦测把猫也当人了', '3K画质看清你每一个尴尬瞬间', '隐私问题你确定要装这个', '半夜误报吓死人'], praiseAngles: ['3K画质看得清清楚楚', 'AI侦测真的好用安全感拉满', '小米安防越做越专业了'] },
      { id: 'mi-door-lock', name: '小米智能门锁', category: '门锁', color: '#546e7a', icon: '🔒', description: '3D人脸识别', source: 'mi.com 商城分类页', roastAngles: ['忘带手机就傻了', '人脸识别戴口罩能认出来吗', '没电了怎么办外面的人进不来', '指纹识别手湿了怎么办', '智能锁真的比普通锁安全吗'], praiseAngles: ['再也不怕忘带钥匙了', '3D人脸识别又快又准', '智能门锁用过就回不去了'] },
      { id: 'air-purifier-5', name: '米家空气净化器 5', category: '空气净化', color: '#1abc9c', icon: '💨', description: '甲醛克星，激光传感器', source: 'mi.com 商城分类页', roastAngles: ['心理作用也是作用至少呼吸更自信了', '滤芯换一次多少钱', '甲醛克星但你家甲醛真的超标吗', '开一天电费多少', '噪音大不大晚上开着能睡着吗'], praiseAngles: ['新装修的房子开着它安心多了', '激光传感器数据靠谱', '呼吸更自信了'] },
      { id: 'mi-projector', name: '米家投影仪', category: '投影', color: '#ce93d8', icon: '📽️', description: '1080P，自动对焦', source: 'mi.com 商城分类页', roastAngles: ['邻居以为你家开电影院来问票价', '1080P在白天能看清吗', '投影距离和画面大小怎么平衡', '灯泡寿命能用多久', '和电视比画质差了几个档次'], praiseAngles: ['投100寸大屏看电影太爽了', '自动对焦省心省力', '在家就有电影院的感觉'] },
      { id: 'mi-rice-cooker', name: '米家电饭煲', category: '厨电', color: '#e0e0e0', icon: '🍚', description: 'IH加热，APP控制', source: 'mi.com 商城分类页', roastAngles: ['粒粒分明的饭粒粒分明的孤独', 'APP控制电饭煲你手机没电了饭还吃不吃了', 'IH加热煮出来的饭和普通电饭煲区别大吗', '一个人吃饭用这么好的锅浪费', '和日本电饭煲比差多少'], praiseAngles: ['IH加热煮出来的饭真的好吃', 'APP远程控制下班前就能煮好饭', '小米厨电越来越用心了'] },
      { id: 'mi-electric-kettle', name: '米家电水壶', category: '厨电', color: '#bdbdbd', icon: '☕', description: '1.7L，304不锈钢', source: 'mi.com 商城分类页', roastAngles: ['等水开的几分钟感觉比等外卖还漫长', '304不锈钢真的假的', '烧水壶有什么好智能的', '1.7L够几个人喝', '和普通电水壶比多了什么就多了个logo'], praiseAngles: ['304不锈钢用着放心', '烧水快噪音小', '小米小家电性价比无敌'] },
      { id: 'toothbrush-t700', name: '米家电动牙刷 T700', category: '个护', color: '#80cbc4', icon: '🪥', description: '无线充电，压力感应', source: 'mi.com 商城分类页', roastAngles: ['压力过大提醒你但你妈叫你轻点刷它就沉默了', '无线充电底座占地方', '刷头耗材比牙刷还贵', '压力感应有什么用用力刷才干净', '和飞利浦比清洁效果差多少'], praiseAngles: ['无线充电太方便了', '压力感应保护牙龈很贴心', '小米个护越来越专业了'] },
      { id: 'mi-hair-dryer', name: '米家负离子吹风机', category: '个护', color: '#e0e0e0', icon: '💨', description: '57°C恒温护发', source: 'mi.com 商城分类页', roastAngles: ['吹完头发顺滑到以为自己换了个人', '57°C恒温真的恒温吗', '负离子到底有没有用', '噪音大不大半夜吹头发邻居投诉', '和戴森比差了几条街但价格差了十几倍'], praiseAngles: ['57°C恒温不伤头发', '吹完头发真的顺滑', '这个价格能有这效果太值了'] },
      { id: 'body-scale-s400', name: '小米体脂秤 S400', category: '健康', color: '#a5d6a7', icon: '⚖️', description: '150项身体指标', source: 'mi.com 商城分类页', roastAngles: ['站上去之前请做好心理准备', '150项指标你一项也看不懂', '体脂率准不准和健身房的差多少', '每天称体重焦虑症加重了', '数据多了反而更迷茫'], praiseAngles: ['150项指标数据很全面', '体脂率和健身房测的差不多', '每天监测身体变化很方便'] },
      { id: 'mi-pen', name: '小米签字笔', category: '文具', color: '#78909c', icon: '🖊️', description: '瑞士笔芯，书写顺滑', source: 'mi.com 商城分类页', roastAngles: ['签完字才发现签的是小米分期付款', '瑞士笔芯但笔壳是塑料的', '一支笔也要小米出品', '书写顺滑但你多久没用笔写字了', '和百乐三菱比书写体验如何'], praiseAngles: ['瑞士笔芯书写真的顺滑', '小米连一支笔都做得这么认真', '便宜好用性价比高'] },
      { id: 'nail-clipper', name: '小米指甲刀', category: '生活小物', color: '#b0bec5', icon: '✂️', description: '防飞溅设计，不锈钢', source: 'mi.com 商城分类页', roastAngles: ['防飞溅但你的技术不是工具能拯救的', '不锈钢但用久了还是会钝', '一把指甲刀也要品牌', '防飞溅设计真的有用吗', '小米什么都做连指甲刀都不放过'], praiseAngles: ['防飞溅设计真的好用', '不锈钢质量扎实', '小米小物件也做得这么用心'] },
      { id: 'mi-backpack', name: '小米极简都市背包', category: '箱包', color: '#607d8b', icon: '🎒', description: '防泼溅，15.6寸电脑仓', source: 'mi.com 商城分类页', roastAngles: ['下雨天电脑安全但肩膀不安全', '极简到连个放水杯的地方都没有', '背久了肩膀酸', '防泼溅但不是防水别搞混了', '和新秀丽比质量如何'], praiseAngles: ['防泼溅下雨天也不怕', '极简设计颜值高', '15.6寸电脑仓刚好合适'] },
      { id: 'mi-battery', name: '彩虹电池', category: '电池', color: '#ffab91', icon: '🔋', description: '10年保质期', source: 'mi.com 商城分类页', roastAngles: ['十年后翻出来还能用但你忘了买它装什么', '彩虹颜色好看但电池不就是用完就扔吗', '10年保质期你确定能放10年', '和南孚比电量谁更持久', '便宜是便宜但便宜电池漏液怎么办'], praiseAngles: ['10年保质期太良心了', '便宜量大性价比高', '彩虹颜色好看好找'] },
      { id: 'usb-fan', name: '小米桌面风扇', category: '小家电', color: '#80deea', icon: '🌀', description: 'USB供电，4档调速', source: 'mi.com 商城分类页', roastAngles: ['电脑没电了风扇也停了科技以断电为本', 'USB供电风力能有多大', '4档调速但1档就和没开一样', '噪音大不大影响工作吗', '夏天靠这个小风扇能活吗'], praiseAngles: ['USB供电方便到哪都能用', '4档调速够用了', '办公桌上放一个夏天舒服多了'] },
      { id: 'mi-water-purifier', name: '米家净水器 1200G', category: '净水', color: '#4dd0e1', icon: '🚰', description: 'RO反渗透，TDS监测', source: 'mi.com 商城分类页', roastAngles: ['从此你喝的水比眼泪还纯净但眼泪小米暂时净化不了', '滤芯换一次多少钱心在滴血', '1200G通量够一家几口用', '废水比是多少别浪费水', 'RO反渗透把矿物质也过滤了喝纯水真的好吗'], praiseAngles: ['1200G大通量出水快', 'TDS监测水质一目了然', '喝上放心水了'] },
    ],
  },
]

// Flatten for easy access
export const products = productTiers.flatMap(tier =>
  tier.products.map(p => ({ ...p, tier: tier.tier, tierLabel: tier.label }))
)

// Get tier config
export function getTierConfig(tier) {
  return productTiers.find(t => t.tier === tier)
}
