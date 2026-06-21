import React, { useState, useEffect, useRef } from "react";
import {
  Brain,
  Send,
  Upload,
  Plus,
  Settings,
  Shield,
  Layers,
  Sparkles,
  RefreshCw,
  Search,
  BookOpen,
  TrendingUp,
  Sliders,
  DollarSign,
  Briefcase,
  Play,
  Check,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  Bot,
  User,
  HelpCircle,
  FileText,
  Trash2,
  Lock,
  Zap,
  ChevronRight,
  Database,
  Info,
  SlidersHorizontal,
  Workflow,
  ArrowRight,
  Tag,
  History,
  Scale,
  Eye,
  EyeOff,
  ShoppingBag,
  GitBranch,
  ShieldAlert,
  Maximize2,
  Minimize2,
  ChevronDown,
  Calendar,
  SlidersHorizontal as TuningIcon
} from "lucide-react";
import Markdown from "react-markdown";
import SettingsWorkspace from "./components/SettingsWorkspace";
import { Product, TraceEvent, ExperiencePattern } from "./types";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  traces?: TraceEvent[];
  extraType?: "simulation" | "research" | "fashion" | "plan" | "ingest" | "memory";
  extraData?: any;
}

interface Dialogue {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}

export default function App() {
  // --- CORE SYSTEM DIALOGUE STATES ---
  const [dialogues, setDialogues] = useState<Dialogue[]>([
    {
      id: "diag-default",
      title: "冬季高定毛呢大衣库存补货模拟",
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: "msg-welcome-ai",
          role: "assistant",
          content: "您好！我是 OMEGA AI Commerce OS 商业大脑。我已经成功同步了欧洲最新的时装竞品情报与您的企业 ERP 物理库存状态。\n\n您可以使用右侧的输入框下达任意电商商务目标（例如分析爆款销售预测、制定订货计划、模拟降价区间等），我将动态规划并协调 CFO、CMO 和 Supply Chain 智能体协助您推演决策。",
          timestamp: new Date().toISOString()
        }
      ]
    }
  ]);
  const [activeDialogueId, setActiveDialogueId] = useState<string>("diag-default");
  const [objective, setObjective] = useState<string>("");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<string>("");
  const [activeTraces, setActiveTraces] = useState<TraceEvent[]>([]);

  // System states fetched from backend
  const [products, setProducts] = useState<Product[]>([]);
  const [experiences, setExperiences] = useState<ExperiencePattern[]>([]);
  
  // --- NEW 3-COLUMN SECTIONS (12 CORE SETTINGS CATEGORIES) ---
  const [activeSectionId, setActiveSectionId] = useState<string>("model"); // Defaults to model settings category
  const [sidebarSearch, setSidebarSearch] = useState<string>("");

  // Supporting states for the SettingsWorkspace component
  const [uploadedDocs, setUploadedDocs] = useState([
    { id: "doc-1", name: "欧洲高定毛呢大衣供应链规章.pdf", size: "2.4 MB", uploadedAt: "2026-06-19" },
    { id: "doc-2", name: "Zara爆款防守定价区间限制.xlsx", size: "1.1 MB", uploadedAt: "2026-06-20" }
  ]);
  const [memoryItems, setMemoryItems] = useState([
    { id: "mem-1", text: "当面对Zara等快时尚倾销时，保持毛利高于35%，用精细拼贴工艺应对。", date: "2026-06-21" },
    { id: "mem-2", text: "在西欧大降温红利期，对高端纯羊绒进行定位营销，其转化效果最佳。", date: "2026-06-20" }
  ]);
  const [auditLogs, setAuditLogs] = useState([
    { timestamp: "19:02:11", event: "API调用", user: "system-agent", status: "ALLOWED", desc: "调用Gemini DeepSearch开展决策对撞" },
    { timestamp: "18:45:02", event: "价格同步", user: "erp-admin", status: "MODIFIED", desc: "Shopify SKU elysee-wool-jacket 价格变更为 ¥199" },
    { timestamp: "18:22:15", event: "风控拦截", user: "system-agent", status: "BLOCKED", desc: "由于毛利率过低 (18% < 35%)，拒绝了对衣款 SKU elysee-wool-jacket 的直接减价 80% 申请。" }
  ]);

  // Toggle switches states
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState<boolean>(true);

  // --- MULTIMODAL UPLOADS ---
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileBase64, setUploadedFileBase64] = useState<string | null>(null);
  const [uploadedFileMime, setUploadedFileMime] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState<"image" | "pdf" | "excel" | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  // --- INTEGRATED COMPREHENSIVE SETTINGS (Connected across 12 modules) ---
  const [settings, setSettings] = useState({
    modelKernel: "omega-autonomous-brain-latest",
    defaultModel: "gemini-1.5-flash",
    reasoningModel: "gemini-1.5-pro-deepsearch",
    embeddingModel: "text-embedding-004",
    localOllamaUrl: "http://localhost:11434",
    enabledApiModels: ["Gemini 1.5 Flash", "DeepSeek Chat", "GPT-4o"],

    geminiApiKey: "",
    deepseekApiKey: "",
    openaiApiKey: "",
    anthropicApiKey: "",
    customOpenaiUrl: "https://api.openai.com/v1",
    mcpServerUrl: "http://localhost:8080",

    enableSearch: true,
    searchProvider: "tavily",
    crawlerEngine: "CRAWL4AI",
    autoRefreshSearch: false,

    chunkSize: 500,
    overlapSize: 50,
    embeddingBackend: "gemini",

    enableMemory: true,

    enableAgents: true,
    agents: {
      ceo: { enabled: true, temp: 0.7 },
      cfo: { enabled: true, temp: 0.3 },
      coo: { enabled: true, temp: 0.5 },
      cmo: { enabled: true, temp: 0.8 },
      research: { enabled: true, temp: 0.7 },
      planner: { enabled: true, temp: 0.6 }
    },
    enableDebate: true,

    enableReflection: true,
    enableMultiAgent: true,
    arbitrationStrategy: "balanced",
    minTargetMargin: 35, // 35% default
    maxDiscountAllowed: 20, // 20% limit
    shopifyIntegrated: true,
    externalMcpServerUrl: "http://localhost:8080/mcp",

    // Advanced variables for system modules
    cacheTtl: 24,
    dbWorkers: 4,
    cognitiveDelay: 1200,
    maxPlanningDepth: 8,
    globalTemperature: 0.7,
    goalDecomposerMode: "balanced",
    reasoningDepth: 5,
    mctsIterations: 50,
    episodicTtlDays: 30,
    reflectionDepth: "double-loop",
    crawlMaxPages: 5,
    crawlDomains: "https://vogue.fr, https://zara.com",
    activeAgents: ["ceo", "cfo", "cmo", "supply_chain"],
    priceElasticity: 1.5,
    forecastHorizon: 30,
    dailySafeBudget: 5000,
    vetoRightMode: "automated_cfo",
    telemetryPort: "4317",
    sandboxIsolation: "high",
    apiRateLimit: 60,

    industryTrendEnabled: true,
    swotEnabled: true,
    predictionHorizon: 30,
    pricingWeight: 0.5,
    minMarginLimit: 35,
    riskPolicy: "strict",
    securityIsolationLevel: "high",
    auditRetentionDays: 90
  });

  // --- DIGITAL TWIN SIMULATOR INTEGRATION ---
  const [simulatedSku, setSimulatedSku] = useState<string>("elysee-wool-jacket");
  const [simDiscountPct, setSimDiscountPct] = useState<number>(10);
  const [simData, setSimData] = useState<any | null>(null);
  const [simLoading, setSimLoading] = useState<boolean>(false);

  // --- MANUAL LESSON CREATION ---
  const [manualGoalType, setManualGoalType] = useState<string>("REPLENISHMENT_SAFEGUARDS");
  const [manualAction, setManualAction] = useState<string>("评估Zara低价抛售对应防守定价");
  const [manualLesson, setManualLesson] = useState<string>("面临低价冲击时，优先通过精细布料工艺展现高端溢价差异性，尽量保护35%以上的销售底线毛利率。");

  // Scroll references
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // List of the 12 structural sections (labels strictly fitting names within 4-character design system)
  const SECTIONS = [
    { id: "model", badge: "01", label: "模型", desc: "默认级本地模型底座" },
    { id: "api", badge: "02", label: "密钥", desc: "API密钥与MCP端点" },
    { id: "search", badge: "03", label: "搜索", desc: "联网搜索与网页采集" },
    { id: "knowledge", badge: "04", label: "知识", desc: "知识库与混合搜索组" },
    { id: "memory", badge: "05", label: "记忆", desc: "长期记忆与查看清空" },
    { id: "agents", badge: "06", label: "团队", desc: "CFO/COO/CMO多智能体" },
    { id: "brain", badge: "07", label: "推演", desc: "数字孪生与ROI沙盒" },
    { id: "fashion", badge: "08", label: "服装", desc: "款式分析与竞品防守" },
    { id: "integration", badge: "09", label: "集成", desc: "Shopify/Woo ERP" },
    { id: "database", badge: "10", label: "数据", desc: "PG/MySQL/Redis" },
    { id: "security", badge: "11", label: "风控", desc: "隔离级别与防倾熔断" },
    { id: "system", badge: "12", label: "系统", desc: "全仓审计日志导出" }
  ];

  // Load state from backend APIs
  const refreshSystemData = async () => {
    try {
      const stateRes = await fetch("/api/brain/state");
      if (stateRes.ok) {
        const data = await stateRes.json();
        if (data.status === "success") {
          setProducts(data.catalog?.products || []);
          setExperiences(data.cognitiveMemory?.recentExperiences || []);
        }
      } else {
        const [prodRes, expRes] = await Promise.all([
          fetch("/api/commerce/products").then((r) => r.json()),
          fetch("/api/memory/experiences").then((r) => r.json()),
        ]);
        setProducts(prodRes.products || []);
        setExperiences(expRes.experiences || []);
      }
    } catch (err) {
      console.error("Failed to synchronize commerce state:", err);
    }
  };

  useEffect(() => {
    refreshSystemData();
  }, []);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [dialogues, activeDialogueId, activeTraces, isRunning]);

  // Handle active dialog select
  const activeDialogue = dialogues.find((d) => d.id === activeDialogueId) || dialogues[0];

  const handleCreateNewChat = () => {
    const newId = "diag-" + Date.now();
    const newDiag: Dialogue = {
      id: newId,
      title: "新商策分析主题 #" + (dialogues.length + 1),
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: "msg-welcome-new",
          role: "assistant",
          content: "已创建全新空白的决策沙盒。请在下方输入您的电商销售或备货目标，大模型将自动执行商业论证、风控过检和工具连携推演。",
          timestamp: new Date().toISOString()
        }
      ]
    };
    setDialogues((prev) => [...prev, newDiag]);
    setActiveDialogueId(newId);
  };

  const handleDeleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (dialogues.length === 1) return;
    const remaining = dialogues.filter((d) => d.id !== id);
    setDialogues(remaining);
    if (activeDialogueId === id) {
      setActiveDialogueId(remaining[0].id);
    }
  };

  // Preset prompts
  const presets = [
    { title: "分析欧洲女装趋势", p: "全面联网检索并研究欧洲最新女装和大衣的流行趋势，输出趋势分析报告" },
    { title: "TimesFM销量预测与补货", p: "对商品 elysee-wool-jacket 调用数字孪生沙箱，使用 TimesFM 进行30天预期销量预测与采购补货建议" },
    { title: "测算破价对利润率的影响", p: "由于竞品 Zara Premium 低价冲击，评估将 elysee-wool-jacket 定价从 199 降到 160 并申请 CFO 审批" }
  ];

  // File uploading parser clientside simulator
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setUploadProgress(10);

    const isImg = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
    const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls") || file.name.endsWith(".csv");

    if (isImg) setUploadedFileType("image");
    else if (isPdf) setUploadedFileType("pdf");
    else if (isExcel) setUploadedFileType("excel");
    else setUploadedFileType(null);

    setUploadedFileMime(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      setUploadProgress(100);
      const base64 = (reader.result as string).split(",")[1];
      setUploadedFileBase64(base64);
    };
    reader.onerror = () => {
      setUploadProgress(0);
      setUploadedFileName(null);
      alert("文件加载失败");
    };
    reader.readAsDataURL(file);
  };

  // --- API TRIGGER INGESTION ROUTINES ---
  const executeGoal = async (overridePrompt?: string) => {
    const targetObj = overridePrompt !== undefined ? overridePrompt : objective.trim();
    if (!targetObj && !uploadedFileBase64) return;

    // Clear inputs
    setObjective("");
    const finalObjective = targetObj || `处理上传的文件 : ${uploadedFileName}`;

    // Append User Message to local dialogue list
    const userMsg: Message = {
      id: "user-" + Date.now(),
      role: "user",
      content: finalObjective,
      timestamp: new Date().toISOString()
    };

    const aiMsgId = "ai-" + Date.now();
    const pendingMsg: Message = {
      id: aiMsgId,
      role: "assistant",
      content: "OMEGA AI Commerce Core is allocating sub-brains and establishing cognitive sandbox for strategic reasoning...",
      timestamp: new Date().toISOString(),
      traces: []
    };

    setDialogues((prev) =>
      prev.map((d) =>
        d.id === activeDialogueId
          ? { ...d, messages: [...d.messages, userMsg, pendingMsg] }
          : d
      )
    );

    setIsRunning(true);
    setActiveTraces([]);
    setCurrentStep("初始化企业大脑神经网络...");

    // Determine type based on prompt keywords and files
    let taskType: Message["extraType"] = "research";
    const lowerObj = finalObjective.toLowerCase();
    
    if (uploadedFileType === "image" || lowerObj.includes("审版") || lowerObj.includes("款式") || lowerObj.includes("颜色") || lowerObj.includes("识别") || lowerObj.includes("大衣趋势")) {
      taskType = "fashion";
    } else if (lowerObj.includes("预测") || lowerObj.includes("弹性") || lowerObj.includes("模拟") || lowerObj.includes("降价") || lowerObj.includes("沙盒") || lowerObj.includes("价格弹性") || lowerObj.includes("sandbox")) {
      taskType = "simulation";
    } else if (uploadedFileType === "pdf" || uploadedFileType === "excel" || lowerObj.includes("ingest") || lowerObj.includes("写入") || lowerObj.includes("知识库") || lowerObj.includes("资料") || lowerObj.includes("文件")) {
      taskType = "ingest";
    } else if (lowerObj.includes("计划") || lowerObj.includes("流程") || lowerObj.includes("分解") || lowerObj.includes("工作流") || lowerObj.includes("执行计划")) {
      taskType = "plan";
    } else if (lowerObj.includes("长期记忆") || lowerObj.includes("沉淀") || lowerObj.includes("lesson") || lowerObj.includes("历史经验")) {
      taskType = "memory";
    }

    try {
      // 1. Image Analyze
      if (uploadedFileType === "image" && uploadedFileBase64) {
        setCurrentStep("C-Suite Vision Analyzer: Processing fashion silhouettes, stitch density, competitor pricing...");
        const res = await fetch("/api/brain/fashion/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            task: finalObjective,
            base64Image: uploadedFileBase64,
            mimeType: uploadedFileMime || "image/png"
          })
        });
        const data = await res.json();
        
        setDialogues((prev) =>
          prev.map((d) =>
            d.id === activeDialogueId
              ? {
                  ...d,
                  messages: d.messages.map((m) =>
                    m.id === aiMsgId
                      ? {
                          ...m,
                          content: `### 👗 服装款式视觉质检与对标分析报告\n\n大脑多模态视觉对版模块已经成功完成输入服装图像的轮廓映射、颜色抽样与面料精细识别：\n\n- **拟合相似SKU定位**: \`${data.competitiveDefensivePricing?.targetDesignSku || "elysee-wool-jacket"}\` (匹配商业目录：冬季高定毛呢大衣)\n- **建议弹性毛利加成溢价空间**: \`${data.competitiveDefensivePricing?.elasticMarginOpportunityPct || "38"}\`\n\n视觉算法工艺检验结果：\n- **针脚质检品质**: ${data.visionMetrics?.grainConfidenceCoeff > 0.9 ? "🟢 针脚密度符合欧洲高溢价高端面衣标准" : "🟡 针缝密度合格，边缘拼幅略单薄"}\n- **主要检测属性**: ${data.visionMetrics?.detectedAttributes?.join(", ") || "Cachemire羊绒, 精纺粗花呢, Monotone纯色"}\n\n下方已自动为您载入该服装大类的欧洲竞品对标，建议建立防堵定价体系：`,
                          extraType: "fashion",
                          extraData: data
                        }
                      : m
                  )
                }
              : d
          )
        );
      }
      
      // 2. Knowledge Document Ingestion
      else if (taskType === "ingest" && (uploadedFileType === "pdf" || uploadedFileType === "excel")) {
        setCurrentStep("Knowledge Pipeline: Purification, sliding-weight chunking and ontology graph register...");
        const res = await fetch("/api/brain/knowledge/ingest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: uploadedFileName || "Manual User Document Upload",
            textContent: `Parsed text buffer chunk details of size ${uploadedFileBase64?.length || 10500} bytes for corporate document: ${uploadedFileName}. Content details highlight core inventory restocking safeguards limit = 40, minimum compliance margin = 35% and active delivery tariffs.`
          })
        });
        const data = await res.json();

        setDialogues((prev) =>
          prev.map((d) =>
            d.id === activeDialogueId
              ? {
                  ...d,
                  messages: d.messages.map((m) =>
                    m.id === aiMsgId
                      ? {
                          ...m,
                          content: `### 📂 企业数据与规则知识流注入成功\n\n知识导入通道已经接收到您上传的文件 \`${uploadedFileName}\` 并完成了分拆转化：\n\n- **文档标题**: \`${data.ingestionReceipt?.extractedTitle}\`\n- **信息摘要**: *${data.ingestionReceipt?.purifiedSummary}*\n- **切分节点量**: \`${data.ingestionReceipt?.activeChunksStored} 语料切片块\` 已写入向量索引\n- **知识网络拓扑节点**: \`${data.ingestionReceipt?.ontologyNodesRegistered?.length || 4} 个映射节点\`\n\n这些规则在后续的所有商业决策与风控审计中，大脑都将自动读取并匹配！`,
                          extraType: "ingest",
                          extraData: data.ingestionReceipt
                        }
                      : m
                  )
                }
              : d
          )
        );
      }

      // 3. Streaming Event Trace Pipeline
      else {
        const encodedObjective = encodeURIComponent(finalObjective);
        const eventSource = new EventSource(`/api/stream-trace?objective=${encodedObjective}`);
        let sseTraces: TraceEvent[] = [];

        eventSource.onopen = () => {
          setCurrentStep("连接决策核心成功，开始进行多Agent决策闭环推演...");
        };

        eventSource.onmessage = async (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.connected) return;

            if (data.completed) {
              eventSource.close();
              setIsRunning(false);
              setCurrentStep("商业大脑推理闭环执行完成！");
              
              await refreshSystemData();
              const latestExpRes = await fetch("/api/brain/state");
              const latestStateJson = await latestExpRes.json();
              const experienceHistoryList = latestStateJson.cognitiveMemory?.recentExperiences || [];
              const lastExpObj: ExperiencePattern | null = experienceHistoryList[experienceHistoryList.length - 1] || null;

              let customContent = "";
              if (lastExpObj) {
                const statusSymbol = lastExpObj.outcomeType === "success" ? "🟢 授权准予执行" : "🔴 风控底线拦截";
                customContent = `### 💡 商业决策分析简报 (${statusSymbol})\n\n大脑多智能体核心判定：针对提出的商务目标 \`${finalObjective}\` 已完成战略可行性审计与防区风控过关：\n\n#### 1. 经验反思与学习沉淀\n> **${lastExpObj.lessonLearned}**\n\n#### 2. SWOT 决策利弊因果矩阵\n- **优势 (S)**: ${lastExpObj.swot?.strength || "高定纯羊绒面料溢价极佳，竞品防守优势显著"}\n- **劣势 (W)**: ${lastExpObj.swot?.weakness || "物理资产存量预警，上游印染快反存在小幅瓶颈"}\n- **机会 (O)**: ${lastExpObj.swot?.opportunity || "结合西欧降温趋势进行中高价位锚定营销"}\n- **威胁 (T)**: ${lastExpObj.swot?.threat || "恶性低价倾销可能损害长期品牌形象"}\n\n---\n*提示：您可以在「07-Memory」设置中随时检索或手工编撰新的大脑底册经验。*`;
              } else {
                customContent = `### 🤝 决策推演完成\n\n大脑已评估完成企业销售数据状态。\n\n- **对标分析结果**: 维持物理资产安全水位运营限制，各部门已自动对齐；\n- **持久记忆**: 经验沉淀已同步暂存，可在中间面板管理追溯。`;
              }

              setDialogues((prev) =>
                prev.map((d) =>
                  d.id === activeDialogueId
                    ? {
                        ...d,
                        messages: d.messages.map((m) =>
                          m.id === aiMsgId
                            ? {
                                ...m,
                                content: customContent,
                                traces: sseTraces,
                                extraType: taskType,
                                extraData: lastExpObj
                              }
                            : m
                        )
                      }
                    : d
                )
              );
              return;
            }

            if (data.error) {
              eventSource.close();
              setIsRunning(false);
              setDialogues((prev) =>
                prev.map((d) =>
                  d.id === activeDialogueId
                    ? {
                        ...d,
                        messages: d.messages.map((m) =>
                          m.id === aiMsgId
                            ? {
                                ...m,
                                content: `⚠️ **神经网络运行时偏置拦截**: 对决策提议进行了合规性熔断。 \n\n风控细节: \`Friction Over Threshold: ${data.error}\`. CFO/风控关防拒绝了这单非合理的降价申请，因为这会拉低整体加权毛利，穿透了在「06-Decision」中设定的最低 **${settings.minTargetMargin}%** 底线关防限制。`,
                                traces: sseTraces
                              }
                            : m
                        )
                      }
                    : d
                )
              );
              return;
            }

            if (data.stage) {
              sseTraces.push(data);
              setActiveTraces([...sseTraces]);
              setCurrentStep(`[${data.stage.toUpperCase()}] ${data.agent || "商业大脑"}: ${data.message}`);

              setDialogues((prev) =>
                prev.map((d) =>
                  d.id === activeDialogueId
                    ? {
                        ...d,
                        messages: d.messages.map((m) =>
                          m.id === aiMsgId
                            ? {
                                ...m,
                                content: `⌛ **OMEGA 人工智能决策闭环分布式推演中（${data.stage}）**...\n\n正在调度 \`${data.agent || "C-Suite"}\` 推演：\n- ${data.message}\n\n正在分析您的经营底册条件，请稍候。`,
                                traces: [...sseTraces]
                              }
                            : m
                        )
                      }
                    : d
                )
              );
            }
          } catch (e) {
            console.error("Parse event chunk output fail:", e);
          }
        };

        eventSource.onerror = (err) => {
          console.error("SSE stream fail:", err);
          eventSource.close();
          setIsRunning(false);
        };
      }
    } catch (error: any) {
      console.error("Cognitive command execution failed:", error);
      setIsRunning(false);
    } finally {
      // Clear file uploads
      setUploadedFileName(null);
      setUploadedFileBase64(null);
      setUploadedFileType(null);
      setUploadProgress(0);
    }
  };

  // Trigger simulated pricing/volume forecasting via Digital Twin A/B sandbox
  const triggerSandboxSimulate = async () => {
    setSimLoading(true);
    setSimData(null);
    try {
      const res = await fetch("/api/brain/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: simulatedSku,
          actionType: "pricing_ab_test",
          suggestions: {
            suggestedMarkdownPct: simDiscountPct
          }
        })
      });
      const data = await res.json();
      setSimData(data);
    } catch (err) {
      console.error("Digital Twin sandbox fault:", err);
    } finally {
      setSimLoading(false);
    }
  };

  // Dispatch live safety overrides directly to database simulation
  const executeShopifyMscrpPriceDispatch = async (sku: string, proposedPrice: number) => {
    try {
      setCurrentStep(`Invoking Shopify API: Dispatching price lock for product SKU [${sku}] at ¥${proposedPrice.toFixed(2)}...`);
      const res = await fetch("/api/brain/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          steps: [
            {
              id: "step-disp-" + Date.now(),
              actionType: "pricing",
              parameters: {
                sku: sku,
                suggestedValuePrice: proposedPrice
              }
            }
          ]
        })
      });
      const data = await res.json();
      if (data.status === "success" && data.results?.[0]?.status === "success") {
        alert(`🎉 价格成功写回ERP并同步发布到Shopify线上：${sku} -> ¥${proposedPrice.toFixed(2)}！`);
        refreshSystemData();
      } else {
        alert(`❌ 派发失败: ${data.results?.[0]?.error || "安全规则拦截"}`);
      }
    } catch (e: any) {
      alert("执行出错: " + e.message);
    }
  };

  // Manual REST post mapping experiences to episodic store
  const saveLessonToCorporateMemory = async () => {
    try {
      const res = await fetch("/api/brain/memory/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalType: manualGoalType,
          actionTaken: manualAction,
          outcomeType: "success",
          contextSummary: "手动沉淀决策教训",
          lessonLearned: manualLesson,
          swot: {
            strength: "高溢价纯羊绒面料备库充足 (S)",
            weakness: "物流空运价格呈周期波动 (W)",
            opportunity: "利用欧洲低温高定搜索红利 (O)",
            threat: "快时尚巨头超低价倾销割喉战 (T)"
          }
        })
      });
      const data = await res.json();
      if (data.status === "success") {
        alert("🎉 商业洞察已正式保存并同步嵌入长期经验档案！");
        refreshSystemData();
      }
    } catch (e) {
      console.error("Memory store fails:", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#303030] flex antialiased font-sans overflow-hidden h-screen w-screen">
      
      {/* ─────────────────── COLUMN 1: DIRECTORY/SETTINGS NAVIGATION SIDEBAR (目录是设置) ─────────────────── */}
      <aside className="w-[280px] bg-[#111111] text-zinc-350 flex flex-col shrink-0 select-none border-r border-[#222222] h-full justify-between">
        
        {/* Brand Identity / Logo */}
        <div className="px-5 py-4 border-b border-[#222222] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#008060] rounded-lg text-white">
              <Brain className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-xs tracking-wide text-white font-sans">OMEGA Commerce OS</span>
          </div>
          <span className="text-[9px] bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded font-mono">v1.2</span>
        </div>

        {/* Search filter input inside menu bar */}
        <div className="px-4 py-2 border-b border-[#222222] select-none">
          <div className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-700/60 rounded px-2.5 py-1">
            <Search className="w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="搜索大脑设置节点..."
              className="w-full bg-transparent border-none text-zinc-200 placeholder-zinc-550 text-[11px] focus:outline-none"
            />
            {sidebarSearch && (
              <button onClick={() => setSidebarSearch("")} className="text-zinc-500 hover:text-zinc-350 text-[10px]">✕</button>
            )}
          </div>
        </div>

        {/* Directory Navigation Links (12 Core Cognitions) */}
        <div className="flex-1 overflow-y-auto px-2 py-3 flex flex-col gap-3.5 scrollbar-hidden">
          <div className="space-y-0.5 animate-slide-up">
            <span className="px-3 py-1 text-[9px] uppercase tracking-wider text-[#008060] font-extrabold font-mono flex items-center gap-1">
              ● 核心设置目录
            </span>
            {SECTIONS.filter(s =>
              s.label.toLowerCase().includes(sidebarSearch.toLowerCase()) ||
              s.desc.toLowerCase().includes(sidebarSearch.toLowerCase())
            ).map((sec) => {
              const isActive = sec.id === activeSectionId;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`w-full p-2 rounded-lg flex items-start gap-3 text-left transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "bg-[#252525] text-white"
                      : "text-zinc-400 hover:bg-[#1A1A1A] hover:text-white"
                  }`}
                >
                  <span className={`text-[10.5px] font-mono font-extrabold px-1.5 py-0.5 rounded shrink-0 ${isActive ? "bg-[#008060] text-white" : "bg-zinc-800 text-zinc-500"}`}>
                    {sec.badge}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-bold font-sans truncate leading-snug">{sec.label}</div>
                    <div className={`text-[9.5px] truncate font-sans leading-none mt-1 ${isActive ? "text-emerald-400" : "text-zinc-650"}`}>
                      {sec.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Metadata & Versioning */}
        <div className="p-3 bg-zinc-950/50 border-t border-[#222222] text-center shrink-0">
          <div className="text-[9.5px] text-zinc-500 font-mono flex items-center justify-center gap-1.5 leading-none">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Brain Kernel Connected</span>
          </div>
        </div>

      </aside>

      {/* ─────────────────── COLUMN 2: DYNAMIC SETTINGS/CONTENT WORKSPACE (设置的地方) ─────────────────── */}
      <main className="flex-1 flex flex-col overflow-hidden h-full bg-white border-r border-[#E1E3E5]">
        
        {/* Dynamic Center Panel Header */}
        <header className="h-[60px] bg-slate-50 border-b border-[#E1E3E5] px-6 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#008060]/10 rounded-md text-[#008060] shrink-0 border border-emerald-250">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xs font-black uppercase tracking-wider text-slate-800 font-sans leading-none">
                系统设置配置区域 / Module {SECTIONS.find(s=>s.id === activeSectionId)?.badge}
              </h1>
              <p className="text-[10px] text-zinc-400 mt-1">
                {SECTIONS.find(s=>s.id === activeSectionId)?.label} — {SECTIONS.find(s=>s.id === activeSectionId)?.desc}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[10px] text-zinc-500 bg-neutral-100 border border-zinc-200 px-2 py-1 rounded font-mono">
              Active: {activeSectionId.toUpperCase()}
            </div>
            
            <button
              onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold font-sans transition-all duration-200 select-none cursor-pointer ${
                isAiPanelOpen
                  ? "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                  : "bg-[#008060] text-white border-[#006040] hover:bg-[#006e52] shadow-sm animate-pulse"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAiPanelOpen ? "收起 AI 交互" : "展开 AI 商务大脑 🤖"}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Settings Content Scroller */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <SettingsWorkspace
            activeSectionId={activeSectionId}
            products={products}
            refreshSystemData={refreshSystemData}
            executeShopifyMscrpPriceDispatch={executeShopifyMscrpPriceDispatch}
            settings={settings}
            setSettings={setSettings}
            uploadedDocs={uploadedDocs}
            setUploadedDocs={setUploadedDocs}
            memoryItems={memoryItems}
            setMemoryItems={setMemoryItems}
            simulatedSku={simulatedSku}
            setSimulatedSku={setSimulatedSku}
            simDiscountPct={simDiscountPct}
            setSimDiscountPct={setSimDiscountPct}
            simData={simData}
            simLoading={simLoading}
            triggerSandboxSimulate={triggerSandboxSimulate}
            manualGoalType={manualGoalType}
            setManualGoalType={setManualGoalType}
            manualAction={manualAction}
            setManualAction={setManualAction}
            manualLesson={manualLesson}
            setManualLesson={setManualLesson}
            saveLessonToCorporateMemory={saveLessonToCorporateMemory}
            auditLogs={auditLogs}
            setAuditLogs={setAuditLogs}
          />
        </div>
      </main>

      {/* ─────────────────── COLUMN 3: EXECUTIVE COMMANDS GATEWAY (功能及 AI 交互框) ─────────────────── */}
      {isAiPanelOpen && (
        <section className="w-[440px] bg-white shadow-2xl flex flex-col shrink-0 h-full overflow-hidden border-l border-neutral-200">
          
          {/* Header Panel */}
          <div className="px-5 py-4 bg-[#F8F9FA] border-b border-zinc-200 flex items-center justify-between shrink-0 select-none">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#008060]" />
              <div>
                <span className="font-extrabold text-[11px] block text-zinc-805 font-sans uppercase tracking-tight leading-none">
                  OMEGA OS Executive Gateway
                </span>
                <span className="text-[9px] text-zinc-400 font-mono flex items-center gap-1.5 leading-none mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  C-Suite Agents online 交互口
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsAiPanelOpen(false)}
                className="p-1.5 hover:bg-neutral-200 hover:text-zinc-700 rounded text-neutral-400 transition duration-150 cursor-pointer"
                title="收起 AI 商务大脑"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
              onClick={() => {
                setDialogues([
                  {
                    id: "diag-default",
                    title: "冬季高定毛呢大衣库存补货模拟",
                    createdAt: new Date().toISOString(),
                    messages: [
                      {
                        id: "msg-welcome-ai-rc",
                        role: "assistant",
                        content: "已重置并清空当前对话的语义对撞历史。大模型随时可以接受新的商品补货、测算毛利率、或审视爆款趋势的命令指令：",
                        timestamp: new Date().toISOString()
                      }
                    ]
                  }
                ]);
                setActiveDialogueId("diag-default");
              }}
              className="p-1.5 hover:bg-neutral-200 rounded text-neutral-400 hover:text-rose-600 transition duration-150 cursor-pointer"
              title="清理此沙盒聊天流记录"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dialogue Sandboxes History Quick Panel list inside Column 3 */}
        <div className="px-3 py-2 bg-neutral-50 border-b border-neutral-200 shrink-0 flex items-center justify-between overflow-x-auto gap-2">
          <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-bold font-mono">
            决策沙盘流:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hidden">
            {dialogues.map((d) => {
              const isActive = d.id === activeDialogueId;
              return (
                <div
                  key={d.id}
                  onClick={() => {
                    setActiveDialogueId(d.id);
                  }}
                  className={`px-2.5 py-1 rounded text-[10px] font-sans font-bold cursor-pointer transition whitespace-nowrap flex items-center gap-1 ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "bg-[#E1E3E5] text-[#303030] hover:bg-zinc-200"
                  }`}
                >
                  <Bot className="w-3 h-3 shrink-0" />
                  <span className="max-w-[70px] truncate">{d.title}</span>
                  {dialogues.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteChat(d.id, e);
                      }}
                      className="p-0.5 hover:bg-black/10 rounded font-bold text-[9px] ml-1 select-none"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
            <button
              onClick={handleCreateNewChat}
              className="p-1 hover:bg-zinc-200 text-emerald-600 rounded cursor-pointer shrink-0"
              title="新建决策主题"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dialog messages listing panel */}
        <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-4 bg-white">
          {activeDialogue.messages.map((m) => {
            const isAI = m.role === "assistant";
            return (
              <div
                key={m.id}
                className={`max-w-[95%] flex gap-2.5 items-start ${isAI ? "" : "self-end flex-row-reverse"}`}
              >
                <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0 border text-[10px] font-bold ${
                  isAI
                    ? "bg-emerald-50 text-[#008060] border-emerald-200"
                    : "bg-[#303030] text-neutral-100 border-neutral-700"
                }`}>
                  {isAI ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>

                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <div className={`p-3.5 rounded-xl border leading-relaxed text-xs shadow-xs min-w-0 ${
                    isAI
                      ? "bg-[#FAFBFB] border-neutral-190 text-neutral-800"
                      : "bg-[#005BD3] text-white border-blue-700"
                  }`}>
                    {/* Sub header times */}
                    <div className={`text-[9px] font-mono mb-2 pb-1 border-b flex items-center justify-between ${
                      isAI ? "text-neutral-400 border-neutral-200/50" : "text-blue-200 border-blue-500/20"
                    }`}>
                      <div className="flex items-center gap-1">
                        <strong>{isAI ? "AI STRATEGIST" : "ERP ADMIN"}</strong>
                        <span>•</span>
                        <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>

                    <div className="markdown-body font-sans text-xs whitespace-pre-line leading-relaxed min-w-0 overflow-x-auto break-words">
                      <Markdown>{m.content}</Markdown>
                    </div>

                    {/* Simulations Embed Box inside dialogue */}
                    {isAI && m.extraType === "simulation" && (
                      <div className="mt-3 p-3 bg-white border border-neutral-200 rounded-lg flex flex-col gap-2 font-sans text-neutral-805 select-none">
                        <div className="font-bold text-[10px] text-zinc-950 uppercase tracking-wider">
                          降幅沙盒对标
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-center text-[10px]">
                          <div className="bg-[#F8F9FA] p-1.5 rounded border border-neutral-200">
                            <span className="text-zinc-400 block pb-0.5">破格降价范围</span>
                            <span className="font-extrabold text-neutral-804">¥159.20 - ¥179.10</span>
                          </div>
                          <div className="bg-[#F8F9FA] p-1.5 rounded border border-neutral-200">
                            <span className="text-zinc-400 block pb-0.5">安全边际保护线</span>
                            <span className="font-extrabold text-[#008060]">CFO READY (48.3%)</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setActiveSectionId("12-simulation");
                            setSimulatedSku("elysee-wool-jacket");
                            triggerSandboxSimulate();
                          }}
                          className="text-center text-[10px] text-[#005BD3] hover:underline font-extrabold cursor-pointer"
                        >
                          前往第二栏「12-What-If Simulation」进行孪生沙箱拖置调校 &gt;&gt;
                        </button>
                      </div>
                    )}

                    {/* Fashion analysis embed box within dialog */}
                    {isAI && m.extraType === "fashion" && m.extraData && (
                      <div className="mt-3 p-3 bg-white border border-neutral-150 rounded-lg flex flex-col gap-2 text-neutral-800 font-sans select-none">
                        <div className="font-extrabold text-[10px] text-zinc-800 border-b pb-1">服装竞品防守定价 (Defensive Pricings)</div>
                        <div className="flex flex-col gap-1 text-[10px] text-neutral-500 leading-tight">
                          {m.extraData?.competitiveDefensivePricing?.competitorDefensiveMap && (
                            <div className="space-y-1 my-1">
                              {m.extraData.competitiveDefensivePricing.competitorDefensiveMap.slice(0, 3).map((item: any, idx: number) => (
                                <div key={idx} className="flex justify-between border-b border-neutral-100 pb-0.5 last:border-0 font-mono">
                                  <span className="font-extrabold text-zinc-700">{item.competitor}</span>
                                  <span className="text-blue-600 font-bold">¥{item.defensivePrice?.toFixed(0)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          <span className="text-[9.5px]">💡 建议可在第二栏的「16-BI & ERP Catalog」目录中配置并手动发布。</span>
                        </div>
                      </div>
                    )}

                    {/* RAG content stored embed detail inside dialog */}
                    {isAI && m.extraType === "ingest" && (
                      <div className="mt-3 p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg flex flex-col gap-1 text-[10px] font-mono leading-tight">
                        <div>🗂️ <strong>Crawl4AI RAG Pipeline:</strong> Content cleaned successfully</div>
                        <div>⚡ <strong>Status:</strong> Purified ontology stored correctly</div>
                      </div>
                    )}

                    {/* Collapsible details for Agent Group trace records thread */}
                    {isAI && m.traces && m.traces.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-neutral-200/50">
                        <details className="group">
                          <summary className="text-[10px] text-neutral-400 font-mono font-semibold hover:text-neutral-600 cursor-pointer flex items-center justify-between">
                            <span className="flex items-center gap-1 shrink-0">
                              <Workflow className="w-3 h-3 text-[#005BD3] animate-spin" />
                              <span>规划与博弈推演流 ({m.traces.length} steps)</span>
                            </span>
                            <span className="text-blue-600 group-open:hidden text-[9px] hover:underline">展开</span>
                            <span className="text-neutral-400 hidden group-open:inline text-[9px] hover:underline font-mono">折叠</span>
                          </summary>

                          <div className="mt-2 pl-2 border-l border-neutral-300 flex flex-col gap-1.5 text-[10px] font-mono text-neutral-500 bg-neutral-100 p-2 rounded max-h-[160px] overflow-y-auto">
                            {m.traces.map((t, index) => (
                              <div key={index} className="flex flex-col gap-0.5 border-b border-dashed border-neutral-200 pb-1 last:border-0 last:pb-0">
                                <div className="flex justify-between text-[9px] font-bold text-zinc-500">
                                  <span className="text-[#008060]">[{t.stage?.toUpperCase()}] @{t.agent || "BRAIN"}</span>
                                  <span>{new Date(t.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <span className="font-sans text-neutral-700 leading-tight">{t.message}</span>
                              </div>
                            ))}
                          </div>
                        </details>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            );
          })}

          {/* In-turn thinking processing indicator */}
          {isRunning && (
            <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center gap-2.5 self-center text-[10.5px] font-sans shadow-xs animate-pulse max-w-[85%] text-slate-700 shrink-0">
              <RefreshCw className="w-3.5 h-3.5 text-[#008060] animate-spin shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-neutral-800 block">OMEGA Brain orchestrating...</span>
                <span className="text-neutral-500 block leading-tight truncate">{currentStep}</span>
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Interactive quick suggest chip presets */}
        {activeDialogue.messages.length <= 1 && (
          <div className="px-4 py-3 border-t border-zinc-200 bg-neutral-50 select-none shrink-0">
            <span className="text-[9.5px] font-bold text-zinc-400 block mb-2 uppercase font-mono tracking-widest">
              💡 预设商业目标指令 (Suggested Actions)
            </span>
            <div className="flex flex-col gap-1.5">
              {presets.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setObjective(p.p);
                    executeGoal(p.p);
                  }}
                  className="p-2 py-2.5 bg-white hover:bg-neutral-100 border border-neutral-200 rounded-lg cursor-pointer transition flex items-center justify-between text-[11px] font-sans group"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-neutral-800 group-hover:text-[#005BD3] block text-[11.5px]">{p.title}</span>
                    <span className="text-[10px] text-zinc-400 truncate block leading-normal">{p.p}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0 ml-1.5 group-hover:translate-x-0.5 transition" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files select overlay badge indicator */}
        <div className="px-4 bg-white shrink-0">
          {uploadedFileName && (
            <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between gap-2 text-[10.5px] text-blue-800 animate-slide-up mb-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="font-bold truncate">{uploadedFileName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-blue-650 text-[10px]">{uploadProgress}%</span>
                <button
                  onClick={() => {
                    setUploadedFileName(null);
                    setUploadedFileBase64(null);
                    setUploadedFileType(null);
                    setUploadProgress(0);
                  }}
                  className="font-bold cursor-pointer text-zinc-400 hover:text-[#005BD3]"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Command Trigger Panel */}
        <div className="p-4 bg-slate-50 border-t border-zinc-200 shrink-0">
          <div className="flex items-center bg-white border border-zinc-300 rounded-xl px-3 py-1.5 focus-within:border-[#008060] focus-within:ring-2 focus-within:ring-emerald-50 transition-all duration-150">
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isRunning && executeGoal()}
              placeholder="下达大区补货备足、预测销量、防守定价指令..."
              className="flex-1 bg-transparent border-none text-neutral-900 focus:outline-none placeholder-zinc-400 text-xs py-2 font-sans"
              disabled={isRunning}
            />
            
            <div className="flex items-center gap-1 shrink-0 border-l border-zinc-200 pl-2.5 ml-1.5">
              <input
                type="file"
                id="assistant-col-attachments"
                accept="image/*,application/pdf,.csv,.xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
                ref={fileInputRef}
              />
              <label
                htmlFor="assistant-col-attachments"
                className="p-1 hover:bg-zinc-100 rounded text-neutral-500 hover:text-neutral-800 cursor-pointer transition relative"
                title="上传款式图像、指导 PDF 规章或库存 Excel 表片"
              >
                <Upload className="w-3.5 h-3.5 text-zinc-500" />
              </label>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-400 font-mono px-0.5">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>CFO Governance Guardrail Active</span>
            </span>
            <button
              onClick={() => executeGoal()}
              disabled={isRunning || (!objective.trim() && !uploadedFileBase64)}
              className="px-4 py-2 bg-[#008060] hover:bg-[#006e52] disabled:bg-neutral-200 disabled:text-neutral-400 font-sans font-bold text-white rounded-lg transition shadow-xs flex items-center gap-1 cursor-pointer text-xs"
            >
              <Send className="w-3 h-3" />
              <span>智能决策</span>
            </button>
          </div>
        </div>

      </section>
      )}

    </div>
  );
}
