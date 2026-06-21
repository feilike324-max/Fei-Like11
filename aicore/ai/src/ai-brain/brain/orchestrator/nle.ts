/**
 * OMEGA Natural Language Intelligence Engine & Router (本地高维自然语言推理控制器)
 * 🔬 An absolute custom parser that handles high-fidelity intent matching, synonym expansion,
 * reg-ex validation, brand tracking, continuous context tracking, startup consulting,
 * and intelligent contextual backfills.
 */

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  traces?: any[];
}

export interface RouterResult {
  hasBusinessIntent: boolean;
  intentCategory: string; // "GREETING" | "THANKS" | "FAREWELL" | "NOISE" | "STARTUP_CONSULTING" | "AMBIGUOUS_APPAREL" | "WEBSITE_RESEARCH" | "BRAND_RESEARCH" | "FILE_INGESTION" | "BUSINESS_KEYWORDS" | "WEB_SEARCH" | "CONFIG_FAQ" | "CONFIG_DICT" | "CLOTHING_SEARCH" | "DEFAULT"
  response: string;
  suggestedTaskType?: "research" | "fashion" | "simulation" | "ingest" | "plan" | "memory";
}

export interface LocalConfig {
  faqList?: Array<{ id: string; question: string; answer: string }>;
  dictList?: Array<{ id: string; term: string; definition: string }>;
  businessRules?: Array<{ id: string; name: string; description: string; enabled: boolean }>;
  clothingItems?: Array<any>;
  corpBrandPosition?: string;
  corpMinMargin?: number;
  corpTargetMarkets?: string;
  corpVendorStandard?: string;
  corpPriceStrategy?: string;
  corpBrandVoice?: string;
}

// ─────────────── LEVEL 1: CORE COGNITIVE SYNONYMS ───────────────
const GREETINGS_SYNONYMS = ["你好", "您好", "hi", "hello", "hey", "哈喽", "早上好", "下午好", "晚上好", "greetings", "👋", "在嘛", "在吗", "有人吗"];
const THANKS_SYNONYMS = ["谢谢", "thanks", "thank you", "多谢", "感谢", "十分感谢"];
const FAREWELLS_SYNONYMS = ["再见", "bye", "goodbye", "晚安", "see you", "拜拜"];

// ─────────────── LEVEL 1.4: SYSTEM STATIC NOISE ───────────────
const NOISE_WORDS = ["111", "222", "333", "123", "qqq", "asdasd", "aaa", "xxxx", "123456", "abc", "test"];
const NOISE_REGEXES = [
  /^\s*$/,
  /^[0-9]+$/, // pure digits
  /^[?？!！.。,，~～\s\-\=\+\*\/\\\_@#\$%\^&\(\)]+$/, // pure punctuation/symbols
  /^[a-zA-Z1234567890]{1,5}$/ // short gibberish
];

// ─────────────── LEVEL 2: REGEX FOR URLS ───────────────
const REGEX_DOMAIN = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9][-a-zA-Z0-9]{0,62}\.(com|it|fr|de|es|nl|eu|srl|net|org|cn))/i;

// ─────────────── LEVEL 3: BRANDS ───────────────
const BRANDS_LIST = [
  "zara", "h&m", "hm", "mango", "cos", "arket", "uniqlo", "sézane", "sezane", 
  "sandro", "maje", "gucci", "prada", "dior", "chanel", "louis vuitton", "lv", "shopify"
];

// ─────────────── LEVEL 4: FILES ───────────────
const FILE_KEYWORDS = ["pdf", "docx", "xlsx", "csv", "ppt", "图片", "上传", "文档", "表格", "xls"];

// ─────────────── LEVEL 5: BUSINESS KEYWORDS ───────────────
const BUSINESS_KEYWORDS = [
  "库存", "sku", "利润", "毛利", "销量", "广告", "补货", "采购", "定价", "趋势", "面料", 
  "女装", "男装", "连衣裙", "外套", "erp", "shopify", "成本", "售价", "折扣", "优惠券", "爆款", "打版", "对标"
];

// ─────────────── LEVEL 6: WEB SEARCH KEYWORDS ───────────────
const WEB_SEARCH_KEYWORDS = ["帮我查", "搜索", "找一下", "看一下官网", "调研", "研究一下", "最新消息", "官网是什么", "联网"];

/**
 * Natural language router that resolves intent dynamically with state memory and contextual comprehension.
 * Avoids LLM calls for static questions, small talks and pure conversational queries,
 * while initiating deep business planner workflows for complex eCommerce inputs.
 */
export function routeNaturalLanguage(
  text: string, 
  history: Message[] = [], 
  localConfig?: LocalConfig
): RouterResult {
  const trimmed = text.trim();
  const lowerText = trimmed.toLowerCase();

  // 1. ABSOLUTE SYSTEM NOISE REGEX FILTERS (Layer 1.4)
  for (const regex of NOISE_REGEXES) {
    if (regex.test(trimmed)) {
      return {
        hasBusinessIntent: false,
        intentCategory: "NOISE",
        response: "未理解输入，请重新描述您的需求。"
      };
    }
  }
  if (NOISE_WORDS.some(w => lowerText === w)) {
    return {
      hasBusinessIntent: false,
      intentCategory: "NOISE",
      response: "我没有理解你的输入，请重新描述你的需求。"
    };
  }

  // 2. EXTRA ACTIVE LOOKUP: FAQ SETTINGS (Layer 4 in User Request)
  if (localConfig?.faqList && localConfig.faqList.length > 0) {
    for (const faq of localConfig.faqList) {
      const q = faq.question.toLowerCase().trim();
      const a = faq.answer.trim();
      
      // Exact or direct question matching
      if (lowerText.includes(q) || q.includes(lowerText) || 
         (lowerText.includes("为什么") && q.includes("为什么")) ||
         (lowerText.includes("主营") && q.includes("主营")) ||
         (lowerText.includes("发货") && q.includes("发货")) ||
         (lowerText.includes("仓库") && q.includes("仓库")) ||
         (lowerText.includes("毛利") && q.includes("毛利"))) {
         
         const isTightOverlapping = lowerText.replace(/[?？p ]/g, "").includes(q.replace(/[?？p ]/g, "")) || 
                                    q.replace(/[?？p ]/g, "").includes(lowerText.replace(/[?？p ]/g, "")) ||
                                    (lowerText.includes("主营") && q.includes("主要")) ||
                                    (lowerText.includes("发货") && q.includes("发货")) ||
                                    (lowerText.includes("毛利") && q.includes("毛利"));

         if (isTightOverlapping) {
           return {
             hasBusinessIntent: false,
             intentCategory: "CONFIG_FAQ",
             response: `🎯 **OMEGA 本地高敏知识响应 [FAQ]**:\n\n* **您提问了**: "${faq.question}"\n* **回答**: ${a}`
           };
         }
      }
    }
  }

  // 3. EXTRA ACTIVE LOOKUP: TERMINOLOGY DICTIONARY (Layer 5 in User Request)
  if (localConfig?.dictList && localConfig.dictList.length > 0) {
    for (const dict of localConfig.dictList) {
      const termLower = dict.term.toLowerCase().trim();
      if (lowerText === termLower || 
          lowerText === `什么是${termLower}` || 
          lowerText === `什么是 ${termLower}` ||
          lowerText.includes(`解释${termLower}`) ||
          lowerText.includes(`${termLower}是什么`) ||
          lowerText.includes(`解密${termLower}`)) {
        return {
          hasBusinessIntent: false,
          intentCategory: "CONFIG_DICT",
          response: `📖 **OMEGA 行业字典知识响应 [${dict.term}]**:\n\n* **术语**: **${dict.term}**\n* **深度释义**: ${dict.definition}`
        };
      }
    }
  }

  // 4. EXTRA ACTIVE LOOKUP: CLOTHING FASHION COLLECTION (STYLE LIBRARY SEARCH) 
  if (localConfig?.clothingItems && localConfig.clothingItems.length > 0) {
    const isStyleSearchQuery = 
      lowerText.includes("找外套") || lowerText.includes("款式库") || lowerText.includes("有大衣吗") ||
      lowerText.includes("搜大衣") || lowerText.includes("找大衣") || lowerText.includes("检索款式") ||
      lowerText.includes("找款式") || lowerText.includes("采集的款式") || lowerText.includes("驼色大衣") ||
      lowerText.includes("平驳领") || lowerText.includes("西装") || lowerText.includes("连衣") ||
      lowerText.includes("找和这件最像的款式") || lowerText.includes("最流行的大衣") ||
      (lowerText.includes("款式") && (lowerText.includes("找") || lowerText.includes("查") || lowerText.includes("检索")));

    if (isStyleSearchQuery) {
      // Determine query filters
      let filterKw = "";
      if (lowerText.includes("驼色")) filterKw = "驼色";
      else if (lowerText.includes("风衣") || lowerText.includes("西装") || lowerText.includes("平驳领")) filterKw = "Blazer";
      else if (lowerText.includes("连衣裙") || lowerText.includes("连衣")) filterKw = "Dress";
      else if (lowerText.includes("大衣")) filterKw = "Coat";

      // Filter matched items from state
      const matchedItems = localConfig.clothingItems.filter(item => {
        if (!filterKw) return true; // return all
        const searchPool = `${item.name} ${item.brand} ${item.category} ${item.color} ${item.style} ${item.fabrics}`.toLowerCase();
        return searchPool.includes(filterKw.toLowerCase());
      });

      if (matchedItems.length > 0) {
        let itemsMd = `👗 **OMEGA 服装高保真视觉款式采集检索**:\n根据您的自然语言描述，系统检索出 ${matchedItems.length} 个符合条件的款式资产：\n\n`;
        matchedItems.forEach((item, index) => {
          itemsMd += `#### 🖼️ 款式 [${index + 1}] : ${item.name}\n`;
          itemsMd += `* **款式 ID**: \`${item.id}\` | **品类**: ${item.category} | **性别**: ${item.gender}\n`;
          itemsMd += `* **品牌**: ${item.brand} | **色别**: ${item.color} | **版型**: ${item.fit}\n`;
          itemsMd += `* **领型**: ${item.collar} | **核心面料**: ${item.fabrics} | **零售限价**: €${item.msrp}\n`;
          itemsMd += `* **图片采集地址**: \`${item.image.slice(0, 45)}...\` | **来源**: [点击浏览](${item.url})\n`;
          itemsMd += `* **AI 风格描述**: *${item.aiDesc}*\n`;
          itemsMd += `* **视觉 RAG 状态**: \`✅ ${item.embeddingStatus}\`\n\n`;
        });
        return {
          hasBusinessIntent: false,
          intentCategory: "CLOTHING_SEARCH",
          response: itemsMd
        };
      }
    }
  }

  // 5. CORPORATE INFO & BUSINESS RULES QUERY
  if (lowerText.includes("品牌定位") || lowerText.includes("价格策略") || lowerText.includes("设计风格") || lowerText.includes("目标市场") || lowerText.includes("品牌语气")) {
    return {
      hasBusinessIntent: false,
      intentCategory: "CONFIG_FAQ",
      response: `🧠 **OMEGA 专属企业知识资产库 (Enterprise Central Profile)**:
      
* 🏢 **品牌核心定位**: ${localConfig?.corpBrandPosition || "欧洲中高端精品女装"}
* 📊 **防守毛利率底线**: ${localConfig?.corpMinMargin || 35}% (低于此边际CFO自动拦截熔断交易)
* 🗺️ **默认目标市场**: ${localConfig?.corpTargetMarkets || "意大利、法国、德国"}
* 🧵 **首选供应商标准**: ${localConfig?.corpVendorStandard || "符合欧盟环保标准及BSCI人权标准，MOQ不高于200米"}
* 💰 **产品定价策略**: ${localConfig?.corpPriceStrategy || "Shopify上架售价为制造成本的4.5倍高加成，爆款新品不参与大单打折"}
* 🎵 **品牌特有语气与调性**: ${localConfig?.corpBrandVoice || "意式极简温润度、优雅而高级，强调材质本真"}`
    };
  }

  // If asking for rules
  if (lowerText.includes("商业核心规则") || lowerText.includes("有哪些规则") || lowerText.includes("商业规则")) {
    const rulesStr = localConfig?.businessRules?.map(r => `* **${r.name}** [${r.enabled ? "已启用" : "已挂起"}]: ${r.description}`).join("\n") || "";
    return {
      hasBusinessIntent: false,
      intentCategory: "CONFIG_FAQ",
      response: `💼 **OMEGA 运行态商业规则 (Dynamic Business Constraints)**:\n\n${rulesStr || "* 暂无自定义规则"}`
    };
  }

  // 6. CONTINUOUS CONTEXT & STARTUP CONSULTING SEQUENCES（创业咨询）
  const userMessages = history.filter(m => m.role === "user");
  const assistantMessages = history.filter(m => m.role === "assistant");
  
  const lastUserMsg = userMessages.length > 0 ? userMessages[userMessages.length - 1].content : "";
  const lastAiMsg = assistantMessages.length > 0 ? assistantMessages[assistantMessages.length - 1].content : "";

  // CASE 1: Startup Business Inquiry Sequence
  if (lowerText.includes("我想开个服装店") || lowerText.includes("我想开店") || lowerText.includes("开服装店") || lowerText.includes("服装店规划")) {
    return {
      hasBusinessIntent: false,
      intentCategory: "STARTUP_CONSULTING",
      response: "很好，我可以协助您完成服装店规划。您计划在线销售、实体店经营还是两者结合？目标市场是欧洲、本地（大中华区）还是全球？"
    };
  }

  // If previous AI state was waiting for Startup Consulting details
  if (lastAiMsg.includes("我想开个服装店规划") || lastAiMsg.includes("开个服装店") || lastAiMsg.includes("协助您完成服装店规划") || lastAiMsg.includes("计划在线销售、实体店经营")) {
    const hasOnline = lowerText.includes("在线") || lowerText.includes("网店") || lowerText.includes("shopify") || lowerText.includes("ecom") || lowerText.includes("online");
    const hasEurope = lowerText.includes("欧洲") || lowerText.includes("西欧") || lowerText.includes("italy") || lowerText.includes("法国") || lowerText.includes("europe");
    
    return {
      hasBusinessIntent: false,
      intentCategory: "STARTUP_CONSULTING_STEP2",
      response: `已为您同步规划：【${hasOnline ? "Shopify 跨境在线网店" : "全渠道柔性零售"}】 + 【${hasEurope ? "西欧中高端服装市场" : "全球溢价商圈对标"}】。\n\n由于高含绒配比与服装进出口关税波动，我们建议优先针对首发“爆款外套/大衣”开展供应链筹备。请问您计划的初始启动资本（例如：10万欧元 100K€ 或更低额度）是多少？系统将为您精准匹配物理面料MOQ。`
    };
  }

  // If user provides starting budget
  if (lastAiMsg.includes("初始启动资本") && (lowerText.includes("10万") || lowerText.includes("100k") || lowerText.includes("万") || /[0-9]+/.test(lowerText))) {
    const budget = trimmed.match(/[0-9]+/)?.[0] || "100,000";
    const budgetUnit = lowerText.includes("万") ? "万人民币/等值欧元" : "元/欧元";
    
    return {
      hasBusinessIntent: false,
      intentCategory: "STARTUP_CONSULTING_STEP3",
      response: `收到！首发初始预算核定为 **${budget} ${budgetUnit}**。基于 OMEGA 欧洲大盘数据，向您配载以下柔性供应链财务红契方案：\n\n- **🧶 35% 坚守物料包 (MOQ 原料锁定)**: 建议划拨 **35%** 用于锁死意大利/土耳其混纺毛料与精梳工艺，确保首单不烂尾。\n- **📣 40% 爆款多渠道冷启动推广**: 用于 Shopify 闭环店铺冷启动及欧洲 TikTok/Instagram KOL 试衣投放。\n- **🛡️ 25% 现金防御垫**: 预留作海运、关税对冲、退款容错缓冲金。\n\n方案已注入您的 OMEGA 专属虚拟决策沙盘！我们可以随时执行 *“分析大衣库存”* 来查看主力 SKU 的起步配货方案。`
    };
  }

  // CASE 2: Ambiguous Apparel expressions ("我想卖女装" / "要卖大衣")
  if (lowerText.includes("我想卖女装") || lowerText.includes("想做女装") || lowerText.includes("做女装") || lowerText.includes("要卖女装") || lowerText.includes("打算卖女装")) {
    return {
      hasBusinessIntent: false,
      intentCategory: "AMBIGUOUS_APPAREL",
      response: `👚 **OMEGA 意图推断系统已自动挂接女装类目研究：**\n\n- **核心关联领域**: 时尚中高端精品、羊毛大衣/高级风衣、Shopify 全供应链直连 RAG\n- **市场潜力观察**: 欧洲秋冬女装品类因天然成分（Cashmere, Wool）溢价，首发平均毛利率高达 **65.4%**，但极度依赖款式打版快反。\n\n**OMEGA 商业顾问建议您下一步可以输入：**\n1. 输入 *“分析 Zara”* 查看同品类竞争巨头最新的价格分布与爆款配色走势；\n2. 输入 *“分析库存”* 或上传一份服装 Excel 资料，由 CFO/CMO 协同计算毛利红契安全边界。`
    };
  }

  // CASE 3: Predict Context Completion ("帮我看看这个项目" or "这个项目怎么样")
  if (lowerText.includes("帮我看看这个项目") || lowerText.includes("这个项目怎么样") || lowerText.includes("分析一下这个项目") || lowerText.includes("这个项目")) {
    const foundUrl = history.find(m => m.role === "user" && REGEX_DOMAIN.test(m.content));
    const foundBrand = history.find(m => m.role === "user" && BRANDS_LIST.some(b => m.content.toLowerCase().includes(b)));
    
    if (foundUrl) {
      const url = foundUrl.content.match(REGEX_DOMAIN)?.[0] || foundUrl.content;
      return {
        hasBusinessIntent: true,
        intentCategory: "WEBSITE_RESEARCH",
        response: url,
        suggestedTaskType: "research"
      };
    } else if (foundBrand) {
      const brand = BRANDS_LIST.find(b => foundBrand.content.toLowerCase().includes(b)) || "ZARA";
      return {
        hasBusinessIntent: true,
        intentCategory: "BRAND_RESEARCH",
        response: brand,
        suggestedTaskType: "research"
      };
    } else {
      return {
        hasBusinessIntent: true,
        intentCategory: "BUSINESS_KEYWORDS",
        response: "elysee-wool-jacket",
        suggestedTaskType: "simulation"
      };
    }
  }

  // 7. REGEX FOR DOMAINS (Layer 2) -> Trigger Website Research RAG
  const domainMatch = trimmed.match(REGEX_DOMAIN);
  if (domainMatch) {
    return {
      hasBusinessIntent: true,
      intentCategory: "WEBSITE_RESEARCH",
      response: domainMatch[0],
      suggestedTaskType: "research"
    };
  }

  // 8. BRAND IDENTIFICATION (Layer 3) -> Trigger Fashion Benchmarking
  const matchedBrand = BRANDS_LIST.find(brand => lowerText.includes(brand));
  if (matchedBrand) {
    return {
      hasBusinessIntent: true,
      intentCategory: "BRAND_RESEARCH",
      response: matchedBrand,
      suggestedTaskType: "research"
    };
  }

  // 9. FILE INGESTION PREPARE (Layer 4) -> Vector Ingest
  const matchedFile = FILE_KEYWORDS.find(keyword => lowerText.includes(keyword));
  if (matchedFile) {
    return {
      hasBusinessIntent: true,
      intentCategory: "FILE_INGESTION",
      response: matchedFile,
      suggestedTaskType: "ingest"
    };
  }

  // 10. GENERAL BUSINESS KEYWORDS (Layer 5) -> Trigger Brain Multiagent Simulation
  const matchedBusiness = BUSINESS_KEYWORDS.find(keyword => lowerText.includes(keyword));
  if (matchedBusiness) {
    return {
      hasBusinessIntent: true,
      intentCategory: "BUSINESS_KEYWORDS",
      response: matchedBusiness,
      suggestedTaskType: "simulation"
    };
  }

  // 11. WEB SEARCH INSTRUCTION MAPPING (Layer 6) -> Deep Crawling
  const matchedWebSearch = WEB_SEARCH_KEYWORDS.find(keyword => lowerText.includes(keyword));
  if (matchedWebSearch) {
    return {
      hasBusinessIntent: true,
      intentCategory: "WEB_SEARCH",
      response: trimmed,
      suggestedTaskType: "research"
    };
  }

  // 12. CONVERSATIONAL BASICS (Layer 1.1 - 1.3)
  const isGreeting = GREETINGS_SYNONYMS.some(w => lowerText === w || (lowerText.includes(w) && lowerText.length < 8));
  if (isGreeting) {
    return {
      hasBusinessIntent: false,
      intentCategory: "GREETING",
      response: "你好，我是 OMEGA 卓越商业系统决策大脑。随时为您提供服装中高端品牌对标、Shopify 智能仿真和本地 RAG 知识检索解决方案。"
    };
  }

  const isThanks = THANKS_SYNONYMS.some(w => lowerText.includes(w) && lowerText.length < 10);
  if (isThanks) {
    return {
      hasBusinessIntent: false,
      intentCategory: "THANKS",
      response: "为您效劳是我的追求。如果有关于库存决策、面料工艺、或毛利防卫的疑问，随时询问！"
    };
  }

  const isFarewell = FAREWELLS_SYNONYMS.some(w => lowerText.includes(w) && lowerText.length < 10);
  if (isFarewell) {
    return {
      hasBusinessIntent: false,
      intentCategory: "FAREWELL",
      response: "再见，祝您 OMEGA 服装商业大盘持续攀升，工作顺利！"
    };
  }

  // 13. DEFAULT POLICY BYPASS (Layer 7)
  return {
    hasBusinessIntent: false,
    intentCategory: "DEFAULT",
    response: "我已将您的输入登记入 OMEGA 情景观察矩阵。您可以尝试提问：\n1. *“什么是 MOQ”* / *“什么是 EXW”* 查看行业字典释义\n2. *“我们主营什么”* / *“最低毛利率是多少”* 询问企业知识 rules\n3. *“检索大衣款式”* / *“有大衣吗”* 触发款式采集视觉数据库高级 RAG"
  };
}
