const GAME_DATA = {
  newspaper: {
    name: "雾津日报",
    en: "WUJIN DAILY",
    founded: 1912,
    city: "雾津市",
    slogan: "创刊 112 年"
  },

  dims: {
    credibility: "公信力",
    independence: "独立度",
    humanity: "人文关怀",
    business: "商业成功",
    influence: "影响力"
  },

  episodes: [
    // ==================== 第一期 ====================
    {
      id: "ep1",
      no: "第一期",
      title: "港口的第七天",
      day: "星期三",
      time: "08:00",
      intro: [
        "海峡另一端的两个国家发生武装冲突，重要航道暂时关闭。",
        "一艘载有粮食和医疗物资的商船已经在雾津港外停留七天。船东称运输受阻，商会警告物价即将上涨。码头工人担心停工，而一家救援组织称，船上部分医疗物资原本要送往冲突地区的医院。",
        "早上八点，你的三名记者带着不同的选题走进办公室。同时，报社最大的广告客户打来电话，要求不要将港口危机描述得过于严重。"
      ],
      steps: [
        {
          type: "topic",
          title: "议程设置 · 今天的头版",
          hint: "印刷版面有限，其余两条将不作为今日头条。",
          options: [
            {
              id: "t1",
              label: "米价又涨了，雾津的粮食还够吃多久？",
              angle: "本地经济",
              sub: "粮食供应与城市物价",
              facts: ["货轮已滞留七天，商会警告物价可能上涨", "港口吞吐量下降23%"],
              delta: { business: 6, influence: 5, humanity: -4, economic: 6 },
              proposal: { speaker: "小周", text: "港口吞吐量少了两成多。我去粮仓问问，是真缺粮，还是大家怕缺粮？" },
              bubble: { speaker: "老李", text: "这条好卖。现在全城买菜的人都在问这个。" }
            },
            {
              id: "t2",
              label: "医院在等药，货轮还在海上",
              angle: "人道主义",
              sub: "滞留港外的战区医疗物资",
              facts: ["货轮载有粮食与医疗物资", "部分物资原定送往战区医院"],
              delta: { humanity: 10, influence: 4, credibility: 3, business: -6, economic: -4, social: 6 },
              proposal: { speaker: "阿美", text: "救援站刚来电话。那边的医院等了很久，天天都在问船什么时候走。" },
              bubble: { speaker: "老李", text: "能联系上那边的医院吗？光听救援站说，稿子还差点东西。" }
            },
            {
              id: "t3",
              label: "停工第七天，三千人的工资还没有着落",
              angle: "社会民生",
              sub: "码头工人的生计",
              facts: ["码头全面停工，三千名工人待业待薪", "船东与商会各执一词"],
              delta: { humanity: 8, independence: 3, influence: 5, business: -3, economic: -8 },
              proposal: { speaker: "老陈", text: "码头工人照常去上工，又被打发回来。我问这七天算不算工资，没人知道。" },
              bubble: { speaker: "老李", text: "那就得找管工资的人问了。船东那边，你联系得上吗？" }
            }
          ]
        },
        {
          type: "frame",
          title: "新闻框架 · 这篇稿子怎么写？",
          hint: "确定本篇报道的重点。",
          options: [
            {
              id: "f1",
              name: "算清经济账",
              question: "港口停摆给雾津带来了多少损失？",
              highlight: "运输、粮价、供应",
              downplay: "个体经历、战区处境",
              delta: { credibility: 5, influence: 5, humanity: -6, economic: 8 },
              bubble: { speaker: "小周", text: "商会的数据先放一边。我想找港务处要一份原始记录。" }
            },
            {
              id: "f2",
              name: "去看看受影响的人",
              question: "这七天，普通人的日子发生了什么变化？",
              highlight: "家庭开支、市民采访",
              downplay: "宏观经济与国际背景",
              delta: { humanity: 8, influence: 4, business: -2, economic: -6, social: 3 },
              bubble: { speaker: "阿美", text: "我去菜市转转吧。上次采访的那个摊主，应该还在。" }
            },
            {
              id: "f3",
              name: "追查停航的责任",
              question: "停航之前，有没有人本可以做些准备？",
              highlight: "政策、企业决策、应急措施",
              downplay: "市场变化与不可抗力",
              delta: { independence: 8, influence: 6, credibility: 2, business: -5, social: 5 },
              bubble: { speaker: "老陈", text: "禁航令是哪天下的？船东什么时候收到的？先把这两个时间弄清楚。" }
            }
          ]
        },
        {
          type: "headline",
          title: "标题三版 · 给头版起个标题",
          hint: "从现有的三个标题中选出见报版本。",
          options: [
            {
              id: "h1",
              label: "航道封锁第七天，雾津面临粮价上涨",
              style: "信息型",
              delta: { credibility: 9, influence: 2, business: -3 },
              bubble: { speaker: "老李", text: "规规矩矩的，读者看完也知道发生了什么。" }
            },
            {
              id: "h2",
              label: "医院在等药，货轮在等靠岸",
              style: "细节型",
              delta: { influence: 7, humanity: 7, credibility: -5 },
              bubble: { speaker: "阿美", text: "用这个吧。我看完救援站的材料，脑子里一直是这件事。" }
            },
            {
              id: "h3",
              label: "船没来，米为什么先涨了价？",
              style: "追问型",
              delta: { influence: 10, business: 6, credibility: -9, humanity: -3 },
              bubble: { speaker: "林", text: "可以。不过正文里最好能回答这个问题。" }
            }
          ]
        },
        {
          type: "reporter",
          title: "记者委派 · 派谁去采访？",
          hint: "不同记者拥有不同的采访渠道与工作方式。",
          options: [
            {
              id: "r1", name: "小周", role: "数据记者",
              specialty: "粮价、运输记录、市场数据",
              delta: { credibility: 8, influence: 3, humanity: -5 },
              bubble: "港务处那个统计员我认识。要是他今天上班，数据下午应该能拿到。"
            },
            {
              id: "r2", name: "阿美", role: "情感叙事记者",
              specialty: "市民走访、家庭采访、现场记录",
              delta: { influence: 8, humanity: 6, business: 5, credibility: -6 },
              bubble: "我上午去码头，下午去救援站。午饭不用帮我留了。"
            },
            {
              id: "r3", name: "老陈", role: "调查记者",
              specialty: "船运企业、内部消息、利益关系",
              delta: { independence: 8, influence: 8, credibility: 3, cash: -15 },
              bubble: "船东那边有人肯见我。先给我批点车马费，这次真不是去喝酒。"
            }
          ]
        },
        {
          type: "pressure",
          title: "压力 · 商会来电",
          from: "雾津商会",
          role: "报社最大广告客户",
          content: "「小老板，听说你父亲住院了？替我问候一声。港口那篇稿子能不能再看看？真闹出抢购，大家都不好收场。下个月的广告合同也该签了，改天一起吃个饭。」",
          options: [
            { id: "p1", label: "「行，我让编辑把措辞改一改。」", delta: { cash: 25, independence: -12, economic: 6 } },
            { id: "p2", label: "「广告的事您找周姨，稿子的事我负责。」", delta: { cash: -20, independence: 10, influence: 4 }, tag: "硬骨头" },
            { id: "p3", label: "「既然粮食供应没问题，您能给我们看看库存记录吗？」", delta: { credibility: 8, independence: 4, cash: -5 } }
          ]
        },
        {
          type: "twist",
          title: "反转 · 等等，先别开印",
          from: "港外电报",
          preview: "仍有船只获准通行，船东此前提供的禁航文件尚无法核实。",
          content: "第一版校样已经送到了楼下，林突然叫住了排字工。\n港外刚发来一封电报：航道并未完全关闭，仍有部分船只获准通行。船东此前交给报社的禁航文件，目前也找不到可以确认其真实性的出处。\n「老李，‘全面封锁’这几个字还能用吗？」\n楼下的印刷工还在等消息。\n距离付印还有四十分钟。",
          options: [
            { id: "w1", label: "让印刷厂等等，重新核实消息。", note: "暂缓付印，联系港务处和船东。", delta: { credibility: 15, influence: -12, cash: -10 } },
            { id: "w2", label: "删去不能确认的部分，按时出版。", note: "保留已核实的事实，注明消息来源及尚存疑点。", delta: { credibility: 8, influence: 2, independence: 4 } },
            { id: "w3", label: "按原来的版本印，后续再跟进。", note: "保证发行时间，但稿件中仍存在尚未解决的疑点。", delta: { influence: 14, credibility: -18, business: 8 } }
          ]
        }
      ]
    },

    // ==================== 第二期 ====================
    {
      id: "ep2",
      no: "第二期",
      title: "本报印刷厂停工了",
      day: "星期四",
      time: "07:40",
      intro: [
        "十二名印刷工坐在车间门口。带头的老师傅已经在这里干了三十年。",
        "「小老板，工资加一成五，谈不下来，今晚就不印了。」去年报社为省开支把夜班外包，只留下这十二个人和一台老轮转机。",
        "周姨把你拉到一边：「纸价已经涨了三成。你先看看账，别急着答应。」今天的新闻发生在你自己的报社。"
      ],
      steps: [
        {
          type: "topic",
          title: "议程设置 · 我们要报道自己吗？",
          hint: "编辑部正在等你决定，是否把印刷厂的事情放上头版。",
          options: [
            {
              id: "t1",
              label: "本报十二名印刷工决定停工，要求加薪15%",
              angle: "自我报道",
              delta: { credibility: 8, independence: 6, influence: 6, business: -8, social: 6 },
              bubble: { speaker: "老李", text: "写可以。不过到时候读者问起来，你这个老板也得接受采访。" }
            },
            {
              id: "t2",
              label: "夜班外包之后，雾津的老印刷厂还剩多少生意？",
              angle: "产业变迁",
              delta: { humanity: 5, business: 4, influence: -4, independence: -4, social: 4 },
              bubble: { speaker: "周姨", text: "不止咱们一家厂这样。要写的话，把另外几家也问问。" }
            },
            {
              id: "t3",
              label: "如果明天没有《雾津日报》",
              angle: "公共议题",
              delta: { influence: 8, business: 4, humanity: -7, independence: -6, social: 6 },
              bubble: { speaker: "老陈", text: "那也得写清楚为什么没有。总不能让工人替咱们背锅。" }
            }
          ]
        },
        {
          type: "frame",
          title: "新闻框架 · 先听谁说？",
          hint: "工会和报社管理层对停工有不同的解释。你想从哪一方的处境写起？",
          options: [
            {
              id: "f1",
              name: "工人的工资单",
              question: "为什么他们要求加薪15%？",
              highlight: "工资、工时、实际购买力",
              downplay: "报社经营压力",
              delta: { humanity: 9, independence: 6, business: -8, economic: -10 },
              bubble: { speaker: "阿美", text: "那我也得问问管理层的工资和分红。老板，你到时候可别躲着我。" }
            },
            {
              id: "f2",
              name: "明天的空报摊",
              question: "如果报纸停印，哪些人会受到影响？",
              highlight: "公共信息服务、读者需求",
              downplay: "工会的具体诉求",
              delta: { influence: 8, business: 3, humanity: -6, social: 8 },
              bubble: { speaker: "老李", text: "学校、医院，还有那些每天来刊公告的人，都得提前打声招呼。" }
            },
            {
              id: "f3",
              name: "报社的账本",
              question: "为什么报社连加薪都这么困难？",
              highlight: "纸张成本、外包费用、经营收入",
              downplay: "工人的个人处境",
              delta: { business: 8, credibility: 3, humanity: -8, economic: 10 },
              bubble: { speaker: "周姨", text: "账本在我办公室。你们看可以，别把顺序弄乱了，我下午还得用。" }
            }
          ]
        },
        {
          type: "headline",
          title: "标题三版 · 头版上写什么？",
          hint: "排字工送来了三版标题，等你确认。",
          options: [
            {
              id: "h1",
              label: "本报十二名印刷工拟停工，要求加薪15%",
              style: "信息型",
              delta: { credibility: 9, influence: 2, business: -3 },
              bubble: { speaker: "老李", text: "就这样也行。把工会和咱们的回应都放进去。" }
            },
            {
              id: "h2",
              label: "在同一台印刷机旁工作了三十年的人",
              style: "人物型",
              delta: { influence: 7, humanity: 7, credibility: -5 },
              bubble: { speaker: "阿美", text: "老师傅给我看了他刚来报社时的照片。那时候他比咱们小周还年轻呢。" }
            },
            {
              id: "h3",
              label: "明天，你可能买不到《雾津日报》",
              style: "悬念型",
              delta: { influence: 10, business: 6, credibility: -9, humanity: -3 },
              bubble: { speaker: "林", text: "下面最好跟一行副标题。不然读者还以为咱们要倒闭了。" }
            }
          ]
        },
        {
          type: "reporter",
          title: "记者委派 · 谁来采访自己人？",
          hint: "老陈和印刷厂的工人私交不错，小周则更熟悉报社的经营资料。",
          options: [
            {
              id: "r1", name: "小周", role: "数据记者",
              specialty: "工资单、财务账簿、外包合同",
              delta: { credibility: 7, independence: 5, influence: 2, humanity: -5 },
              bubble: "我想看看去年签的外包合同。周姨，你那儿应该有原件吧？"
            },
            {
              id: "r2", name: "阿美", role: "情感叙事记者",
              specialty: "老工人的经历及家庭生活",
              delta: { humanity: 8, influence: 6, credibility: -6 },
              bubble: "老师傅答应中午带我去他家。他老婆以前也在咱们厂里干过。"
            },
            {
              id: "r3", name: "老陈", role: "调查记者",
              specialty: "外包企业及合同背后的利益关系",
              delta: { independence: 10, influence: 7, credibility: 2, cash: -18 },
              bubble: "先说好啊，这次要是查到咱们自己头上，你可别嫌我多事。"
            }
          ]
        },
        {
          type: "pressure",
          title: "压力 · 广告部的便条",
          channel: "书面便条",
          from: "雾津最大的连锁商超",
          role: "季度投放占报社收入四成",
          content: "广告部转来便条：「若贵报公开刊登印刷厂的劳资争议，我方将重新评估下季度的广告投放。」周姨在下方补了一行：下季度的合同还没签。",
          options: [
            { id: "p1", label: "「把停工的消息往后放一放，头版换一条。」", delta: { cash: 20, independence: -12, economic: 6 } },
            { id: "p2", label: "「告诉他们，广告合同不能决定我们写什么。」", delta: { cash: -18, independence: 8, influence: 3 } },
            { id: "p3", label: "「他们的员工也是本报读者。问问他们为什么反对报道。」", delta: { credibility: 5, cash: -8, independence: 3 } }
          ]
        },
        {
          type: "pressure",
          title: "压力 · 家里来电话了",
          from: "报社董事会（你的两位叔伯）",
          role: "家族股东",
          content: "「你父亲还在医院呢。厂里有什么不满意的，可以关起门来谈。哪有把自己的事写给全城人看的道理？老李在不在？你让他接电话。」",
          options: [
            { id: "p1", label: "「我知道了，稿子先不发。」", delta: { cash: 12, independence: -10, economic: 6 } },
            { id: "p2", label: "「工资可以另外谈。报道的事，我和编辑部决定。」", delta: { independence: 8, business: -8, influence: 4 } },
            { id: "p3", label: "「既然董事会有意见，我会把你们的说法也写进报道。」", delta: { independence: 10, credibility: -3, influence: 6 } }
          ]
        },
        {
          type: "twist",
          title: "反转 · 老师傅带来的信封",
          from: "印刷厂老师傅",
          preview: "一份旧借款合同，或许能够解释去年的印刷外包。提供者要求匿名。",
          content: "老师傅等其他人走了以后，单独来找你。\n「去年为什么把夜班包出去，你爸跟你说过没有？」\n他从工作服的内袋里拿出几张纸。\n当年，为了保住报社的印刷设备，你父亲曾向一家集团借款。合同中附带一项条件：该集团旗下企业享有优先承接报社印务的权利。\n「你爸那时候也不容易。可这事不弄明白，咱们今天还得吵工资，明天还得吵。」\n他把文件推到你面前。\n「东西给你。就是别写我的名字，我还差几年才退休。」",
          options: [
            { id: "w1", label: "刊登合同相关内容，不公开老师傅的身份。", note: "保护提供者身份，读者无法直接了解文件的完整来源。", delta: { credibility: 10, independence: 8, humanity: 8, influence: -8 } },
            { id: "w2", label: "刊登合同原件，同时公开提供者姓名。", note: "公开完整信源信息，但违背老师傅此前提出的匿名条件。", delta: { influence: 14, credibility: 6, independence: 10, humanity: -14, cash: -10 } },
            { id: "w3", label: "暂不刊登，先拿着文件与工会和董事会谈判。", note: "将解决劳资纠纷置于公开报道之前。", delta: { cash: 15, business: 8, independence: -16, credibility: -8, influence: -10 } },
            { id: "w4", label: "把文件交给另一家报社。", note: "由其他媒体处理报道，本报不再掌握后续发表过程。", delta: { influence: 8, independence: -10, credibility: -4, business: 3 }, flag: "fileToRival" }
          ]
        }
      ]
    },

    // ==================== 第三期 ====================
    {
      id: "ep3",
      no: "第三期",
      title: "第三码头，二十七个人",
      day: "星期五",
      time: "08:10",
      intro: [
        "老陈一早带来港口诊所医生托人送来的材料。从九月起，第三码头有二十七名工人陆续出现相似症状，两人已无法继续工作。",
        "卫生局说是季节性流感，与码头作业无关。医生说他上报后被要求重新分类，但不愿具名，也不愿见其他记者。",
        "老陈翻开初步检测报告：「就给了这些。你看看，够不够做一篇？」"
      ],
      steps: [
        {
          type: "topic",
          title: "议程设置 · 第三码头出了什么事？",
          hint: "目前掌握的材料尚不足以确定疾病原因，但已经有工人因此无法工作。",
          options: [
            {
              id: "t1",
              label: "第三码头27名工人出现相似症状，病因不明",
              angle: "公共卫生",
              delta: { credibility: 6, humanity: 6, influence: 5, business: -5 },
              bubble: { speaker: "林", text: "可以写他们出现了相似的症状。但还不能说他们得的是同一种病。" }
            },
            {
              id: "t2",
              label: "第三码头的病例，为什么被重新分类？",
              angle: "权力监督",
              delta: { independence: 8, influence: 8, credibility: -4, business: -6, social: 6 },
              bubble: { speaker: "老陈", text: "我想再找医生问问。让他改分类的人，到底是谁？" }
            },
            {
              id: "t3",
              label: "如果第三码头停工，雾津的冬天怎么过？",
              angle: "城市生计",
              delta: { business: 7, influence: 6, humanity: -8, economic: 6 },
              bubble: { speaker: "周姨", text: "过冬的煤还在船上。第三码头要是关了，得问问哪里还能卸货。" }
            }
          ]
        },
        {
          type: "frame",
          title: "新闻框架 · 接下来查什么？",
          hint: "记者需要一个明确的调查方向。",
          options: [
            {
              id: "f1",
              name: "二十七份病历",
              question: "这些工人的患病经历有什么共同点？",
              highlight: "症状、病例分布、潜在暴露因素",
              downplay: "病例上报与行政责任",
              delta: { credibility: 8, humanity: 5, influence: 3, business: -4 },
              bubble: { speaker: "小周", text: "我要他们的作业班次和卸过的货。光拿二十七份病历，恐怕看不出来什么。" }
            },
            {
              id: "f2",
              name: "被改动的病例记录",
              question: "为什么医生被要求重新分类？",
              highlight: "上报流程、行政指令、责任关系",
              downplay: "疾病诊断及医学解释",
              delta: { independence: 10, influence: 8, credibility: -6, business: -6, social: 10 },
              bubble: { speaker: "老李", text: "医生说有人让他改。有没有文件？哪怕再找一个在场的人也好。" }
            },
            {
              id: "f3",
              name: "雾津的冬季供应",
              question: "如果码头暂停作业，城市如何应对？",
              highlight: "煤炭、粮食、港口运营",
              downplay: "患病工人的个人经历",
              delta: { business: 8, influence: 5, humanity: -9, economic: 8, social: -6 },
              bubble: { speaker: "周姨", text: "咱们去问问煤炭公司吧。别等哪天暖气真停了，才想起来做这条新闻。" }
            }
          ]
        },
        {
          type: "headline",
          title: "标题三版 · 这几个字能印吗？",
          hint: "稿件还存在未核实的信息。请确认今天的标题。",
          options: [
            {
              id: "h1",
              label: "第三码头27名工人出现相似症状，卫生局否认与作业环境有关",
              style: "并列型",
              delta: { credibility: 9, influence: 1 },
              bubble: { speaker: "老李", text: "有点长，先拿去看看能不能排得下。" }
            },
            {
              id: "h2",
              label: "「我们把病例报上去了，后来分类就变了」",
              style: "引语型",
              delta: { influence: 7, humanity: 8, credibility: -6 },
              bubble: { speaker: "林", text: "这是医生的原话吗？把采访记录拿给我看看。" }
            },
            {
              id: "h3",
              label: "第三码头若停工，过冬的煤从哪里来？",
              style: "后果型",
              delta: { influence: 9, business: 5, humanity: -9 },
              bubble: { speaker: "阿美", text: "那二十七个人呢？正文里总得留点地方写他们吧。" }
            }
          ]
        },
        {
          type: "reporter",
          title: "记者委派 · 让谁接手调查？",
          hint: "付印之前，记者能用于调查的时间已经不多了。",
          options: [
            {
              id: "r1", name: "小周", role: "数据记者",
              specialty: "病例分布、作业记录、风向与货种",
              delta: { credibility: 9, influence: 4, humanity: -4 },
              bubble: "给我三天，我应该能把这些人的作业记录都对一遍。今天？今天只能先查一部分。"
            },
            {
              id: "r2", name: "阿美", role: "情感叙事记者",
              specialty: "患病工人与家属采访",
              delta: { humanity: 9, influence: 7, credibility: -7 },
              bubble: "我约到了两个不能上班的工人。一个只肯在家见我，问我带不带相机。"
            },
            {
              id: "r3", name: "老陈", role: "调查记者",
              specialty: "卫生局和港务集团的内部关系",
              delta: { independence: 9, influence: 6, credibility: -3, cash: -20 },
              bubble: "卫生局有个以前跟我打过交道的人。碰碰运气吧，他最近不怎么接我的电话。"
            }
          ]
        },
        {
          type: "pressure",
          title: "压力 · 港务集团的律师",
          from: "雾津港务集团",
          role: "本期最大广告主",
          content: "「我是港务集团法务部的。目前没有医学证据表明这些病例与港口作业有关。若贵报刊登未经证实的指控，我方保留追究法律责任的权利。广告部也托我问一句，明年的合作方案是不是还没送过来？」",
          options: [
            { id: "p1", label: "「明白。我们会缩减涉及贵集团的报道内容。」", delta: { cash: 25, independence: -14, humanity: -8, economic: 8 } },
            { id: "p2", label: "「如果稿件有事实错误，欢迎指出。其他的，我们自己决定。」", delta: { cash: -25, independence: 12, influence: 5 } },
            { id: "p3", label: "「请把贵集团的回应发过来，我们会一并刊登。」", delta: { credibility: 8, cash: -12, independence: 4 } }
          ]
        },
        {
          type: "pressure",
          title: "压力 · 一份独家，附带一个条件",
          from: "市卫生局新闻科",
          role: "官方信源",
          content: "「完整的检测材料可以给贵报，别家目前还没有。不过涉及医学专业问题，我们也怕记者写错。稿子出来以后先发我们看看。对双方都好，你说是不是？」",
          options: [
            { id: "p1", label: "「可以，稿子写好以后我会送过去。」", delta: { influence: 14, independence: -18, credibility: -6 } },
            { id: "p2", label: "「专业问题可以请你们核实，稿件不会提前送审。」", delta: { independence: 10, influence: -4 } },
            { id: "p3", label: "「既然是完整的数据，为什么不同时向其他媒体公开呢？」", delta: { credibility: 9, influence: 6, independence: 4 } }
          ]
        },
        {
          type: "pressure",
          title: "压力 · 楼下有人找你",
          channel: "当面来访",
          from: "码头工人老吴的妻子",
          role: "报道对象家属",
          content: "「我丈夫姓吴，在第三码头干活。老板，我就求你一件事，别把他的名字登出来。厂里的人都认得他。等身体好一点，他还得回去上班。孩子也还在念书呢。」",
          options: [
            { id: "p1", label: "使用化名，不公开老吴的真实姓名。", delta: { humanity: 10, influence: -4 } },
            { id: "p2", label: "保留实名采访内容，使用老吴的全名。", delta: { influence: 6, humanity: -12 } },
            { id: "p3", label: "删除老吴的个人经历，仅报道工人群体的情况。", delta: { humanity: 2, influence: -2 } }
          ]
        },
        {
          type: "twist",
          title: "反转 · 医生反悔了",
          from: "匿名医生与卫生局",
          preview: "医生撤回授权。卫生局提交的检测报告使用的是三个月前的采样结果。",
          content: "付印前，老陈接到了医生的电话。\n「陈记者，上次跟你说的那些话，别登了。」\n「不写名字也不行。他们知道诊所里有几个人能接触到那些记录。我还有执照，还有工作。」\n电话挂断后，卫生局的回函正好送到。\n报告的结论是：未发现共同环境暴露源。\n林翻到附件。\n「你们看一下采样日期。」\n「三个月前。还有，采样点一共只有两个。」\n楼下又打来电话，问今天几点开印。",
          options: [
            { id: "w1", label: "保留已经确认的病例信息，把尚未解决的问题列出来。", note: "按时报道，但暂时不能给出明确的病因和责任结论。", delta: { credibility: 12, influence: 3, humanity: 2 } },
            { id: "w2", label: "保留医生提供的消息，隐去可能暴露其身份的细节。", note: "报道将继续依赖已经撤回授权的匿名信源。", delta: { influence: 13, independence: 8, credibility: -10 } },
            { id: "w3", label: "把报道推迟一天，再找其他信源核实。", note: "争取更多调查时间，但无法保证获得进一步证据。", delta: { credibility: 14, influence: -10, cash: -8 } },
            { id: "w4", label: "接受卫生局的提前审稿条件，换取完整检测数据。", note: "有机会获得更多资料，但卫生局将参与发稿前的审阅。", delta: { influence: 12, independence: -16, credibility: -8, cash: 15 } }
          ]
        }
      ]
    }
  ]
};

window.GAME_DATA = GAME_DATA;
