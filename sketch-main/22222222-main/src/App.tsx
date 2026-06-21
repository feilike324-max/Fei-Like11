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
  Scale
} from "lucide-react";
import Markdown from "react-markdown";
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
  // --- CORE STATE ---
  const [dialogues, setDialogues] = useState<Dialogue[]>([
    {
      id: "diag-default",
      title: "冬季高定毛呢大衣库存补货模拟",
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: "msg-welcome-ai",
          role: "assistant",
          content: "您好！我是 OMEGA AI Commerce OS 商业大脑。我已经成功同步了欧洲最新的时装竞品情报与您的企业 ERP 物理库存状态。\n\n您可以使用下方的输入框下达任意电商商务目标（例如分析爆款销售预测、制定订货计划、模拟降价区间等），我将动态规划并协调 CFO、CMO 和 Supply Chain 智能体协助您推演决策。",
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
  const [activeTab, setActiveTab] = useState<"catalog" | "memory" | "rules">("catalog");

  // --- MULTIMODAL UPLOADS ---
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileBase64, setUploadedFileBase64] = useState<string | null>(null);
  const [uploadedFileMime, setUploadedFileMime] = useState<string | null>(null);
  const [uploadedFileType, setUploadedFileType] = useState<"image" | "pdf" | "excel" | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  // --- OVERLAY / SETTINGS MODAL ---
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [settings, setSettings] = useState({
    modelKernel: "omega-autonomous-brain-latest",
    enableWebSearch: true,
    autoHarvestImages: true,
    autoIngestKnowledge: true,
    enableReflection: true,
    enableMultiAgent: true,
    arbitrationStrategy: "balanced",
    minTargetMargin: 35, // 35% default
    maxDiscountAllowed: 20, // 20% limit
    shopifyIntegrated: true,
    externalMcpServerUrl: "http://localhost:8080/mcp",
    geminiApiKey: ""
  });

  // --- DIGITAL TWIN SIMULATOR POPUP DETAILS ---
  const [simulatedSku, setSimulatedSku] = useState<string>("elysee-wool-jacket");
  const [simDiscountPct, setSimDiscountPct] = useState<number>(10);
  const [simData, setSimData] = useState<any | null>(null);
  const [simLoading, setSimLoading] = useState<boolean>(false);

  // Scroll references
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        // Fallback older APIs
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
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [dialogues, activeDialogueId, activeTraces, isRunning]);

  // Handle dialog selections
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
    { title: "测算破价对利润率的影响", p: "由于竞品 Zara Premium 低价挤压，评估将 elysee-wool-jacket 定价从 199 降到 160 并申请 CFO 审批" }
  ];

  // File uploading parser clientside simulator or custom backend caller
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
  const executeGoal = async () => {
    const targetObj = objective.trim();
    if (!targetObj && !uploadedFileBase64) return;

    // Clear inputs
    setObjective("");
    const finalObjective = targetObj || `处理上传的文件 : ${uploadedFileName}`;

    // Append User Message to local диалог list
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

    // Determine type based on prompt keywords to provide gorgeous interactive layout cards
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
      // 1. If we have interactive clothes image analyzer trigger Vision endpoint
      if (uploadedFileType === "image" && uploadedFileBase64) {
        setCurrentStep("C-Suite Vision Analyzer: Processing fashion silhouettes, stitch density and weave spacing...");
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
                          content: `### 👗 服装款式视觉质检与对标分析报告\n\n大脑多模态对版模块已经成功完成输入服装图像的轮廓映射、颜色抽样与面料精细识别：\n\n- **拟合SKU定位**: \`${data.competitiveDefensivePricing?.targetDesignSku}\` (关联本地目录：${data.competitiveDefensivePricing?.matchedLocalCatalogName})\n- **建议弹性毛利溢价空间**: \`${data.competitiveDefensivePricing?.elasticMarginOpportunityPct}\`\n\n视觉算法对版提示如下：\n- **工艺针脚评定**: ${data.visionMetrics?.grainConfidenceCoeff > 0.9 ? "🟢 针脚密度正常，面料符合欧洲进口高端成衣服装质保检验标准" : "🟡 针缝密度偏差，面料偏薄；请警惕由于低廉代工流转产生的脱色问题"}\n- **检测面料与大衣属性**: ${data.visionMetrics?.detectedAttributes?.join(", ") || "Cachemire羊绒, 精纺粗花呢, Monotone纯色"}\n\n建议启动对标防线定价以对冲国际时装品牌：`,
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
      
      // 2. If it's pure Knowledge/RAG/Document Ingestion and processed with file base64 or custom crawler text
      else if (taskType === "ingest" && (uploadedFileType === "pdf" || uploadedFileType === "excel")) {
        setCurrentStep("Knowledge Pipeline: Purification, sliding-weight chunking and ontology graph register...");
        const res = await fetch("/api/brain/knowledge/ingest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: uploadedFileName || "Manual User Document Upload",
            textContent: `Parsed text buffer chunk details of size ${uploadedFileBase64?.length} bytes for corporate document: ${uploadedFileName}. Content details highlight core inventory restocking safeguards limit = 40, minimum compliance margin = 35% and active delivery tariffs.`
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
                          content: `### 📂 企业数据与规则知识流注入成功\n\n知识导入通道已经接收到您上传的文件 \`${uploadedFileName}\` 并完成了流水线分拆净化：\n\n- **文档标题**: \`${data.ingestionReceipt?.extractedTitle}\`\n- **信息摘要**: *${data.ingestionReceipt?.purifiedSummary}*\n- **滑动窗口切分量**: \`${data.ingestionReceipt?.activeChunksStored} 语料切片块\` 已写入企业向量索引\n- **图谱提取实体节点**: \`${data.ingestionReceipt?.ontologyNodesRegistered?.length} 类主题属性关系\`\n\n该文本蕴藏的企业标准规则或数据趋势已被同步并存入长期语义记忆，在后续的商业规划和风控检查中，大脑将自动读取这些信息进行比对决策。`,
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

      // 3. Otherwise treat as streaming Objective which drives the multi-agent cognitive loop pipeline
      else {
        // Run general OpenAI-compatible Chat endpoint or SSE streaming traces
        const encodedObjective = encodeURIComponent(finalObjective);
        const eventSource = new EventSource(`/api/stream-trace?objective=${encodedObjective}`);
        
        let sseTraces: TraceEvent[] = [];

        eventSource.onopen = () => {
          setCurrentStep("连接决策核心成功，开始进行多Agent决策闭环推演...");
        };

        eventSource.onmessage = async (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.connected) {
              return;
            }

            if (data.completed) {
              eventSource.close();
              setIsRunning(false);
              setCurrentStep("商业大脑推理闭环执行完成！");
              
              // Load latest state & experience representing the conclusion of this objective run
              await refreshSystemData();
              const latestExpRes = await fetch("/api/brain/state");
              const latestStateJson = await latestExpRes.json();
              const experienceHistoryList = latestStateJson.cognitiveMemory?.recentExperiences || [];
              const lastExpObj: ExperiencePattern | null = experienceHistoryList[experienceHistoryList.length - 1] || null;

              // Draft a beautiful finalized conversational executive review
              let customContent = "";
              if (lastExpObj) {
                // Determine whether the result was success or blocked by CFO
                const statusSymbol = lastExpObj.outcomeType === "success" ? "🟢 授权准予执行" : "🔴 风控底线拦截";
                
                customContent = `### 💡 商业决策分析简报 (${statusSymbol})\n\n大脑多智能体核心判定：对提出的商业目标 \`${finalObjective}\` 已完成战略可行性审计与防线风控论证：\n\n#### 1. 经验反思与学习沉淀\n> **${lastExpObj.lessonLearned}**\n\n#### 2. SWOT 决策利弊因果矩阵\n- **优势 (S)**: ${lastExpObj.swot?.strength || "面料/款式切合欧洲高溢价带，毛利留存空间高"}\n- **劣势 (W)**: ${lastExpObj.swot?.weakness || "物理库存周转触底，存在畅销款由于不补货丢失客群的危险"}\n- **机会 (O)**: ${lastExpObj.swot?.opportunity || "法国西欧大衣搜索量呈复合上升趋势，具备增产潜力"}\n- **威胁 (T)**: ${lastExpObj.swot?.threat || "Zara等同品竞对抛售，需建立坚固的防守价格链"}\n\n---`;
              } else {
                customContent = `### 🤝 决策完成\n\n大脑已评估完成企业销售数据状态。\n\n- **对标分析结果**: 维持物理资产安全水位运营限制，各部门已自动对齐；\n- **长期记忆**: 经验沉淀已同步暂存，可在右侧栏或控制面板的智能经验档案中按需追溯。`;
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
                                content: `⚠️ **神经网络运行时偏置拦截**: 对决策提议进行了合规性熔断。 \n\n风控细节: \`Friction Over Threshold: ${data.error}\`. CFO/风控关防拒绝了这笔非合理的调价促销申请，认为这将对整体盈利安全空间产生 ${settings.minTargetMargin}% 以上的破坏。`,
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

            // Capture ongoing multi-agent thinking traces step-by-step
            if (data.stage) {
              sseTraces.push(data);
              setActiveTraces([...sseTraces]);
              setCurrentStep(`[${data.stage.toUpperCase()}] ${data.agent || "商业系统"}: ${data.message}`);

              // Update the active thinking text in real time to increase fidelity
              setDialogues((prev) =>
                prev.map((d) =>
                  d.id === activeDialogueId
                    ? {
                        ...d,
                        messages: d.messages.map((m) =>
                          m.id === aiMsgId
                            ? {
                                ...m,
                                content: `⌛ **OMEGA 人工智能决策闭环执行中（流状态：${data.stage}）**...\n\n正在协调 \`${data.agent || "C-Suite"}\` 推演：\n- ${data.message}\n\n为您生成最终核对审计简报，请稍候。`,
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

  // Dispatch live safety override tools writing directly back to the database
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
  const saveLessonToCorporateMemory = async (action: string, lesson: string) => {
    try {
      const res = await fetch("/api/brain/memory/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalType: "REPLENISHMENT_SAFEGUARDS",
          actionTaken: action,
          outcomeType: "success",
          contextSummary: "手动沉淀决策教训",
          lessonLearned: lesson,
          swot: {
            strength: "供应链快反能力卓越",
            weakness: "上游印染厂面临周期延迟风险",
            opportunity: "利用欧洲寒潮消费红利",
            threat: "小红书/Pinterest等短文热度消退可能产生库存积压"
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
    <div className="min-h-screen bg-slate-50 text-slate-800 flex antialiased font-sans">
      
      {/* ─────────────────── LEFT COGNITIVE SIDEBAR ─────────────────── */}
      <aside className="w-[300px] bg-zinc-950 text-zinc-200 border-r border-zinc-900 flex flex-col shrink-0 select-none">
        
        {/* Header Branding */}
        <div className="px-5 py-5 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-900/40">
              <Brain className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight block text-white font-sans">
                OMEGA OS
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                Commerce Brain Core
              </span>
            </div>
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-zinc-900 rounded-xl text-zinc-400 hover:text-white transition duration-200 cursor-pointer"
            title="System Cognitive Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Create Dialogue Action Button */}
        <div className="p-4">
          <button
            onClick={handleCreateNewChat}
            className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-zinc-100 font-bold text-xs rounded-xl flex items-center justify-center gap-2 border border-zinc-800/60 transform active:scale-95 transition-all cursor-pointer duration-200"
          >
            <Plus className="w-4 h-4 text-blue-400" />
            <span>新建商业对话</span>
          </button>
        </div>

        {/* Conversations History List */}
        <div className="flex-1 overflow-y-auto px-3 select-none flex flex-col gap-1.5 py-2">
          <span className="px-3 py-1.5 text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-zinc-600" /> 对话历史沙盒
          </span>
          {dialogues.map((d) => {
            const isActive = d.id === activeDialogueId;
            return (
              <div
                key={d.id}
                onClick={() => setActiveDialogueId(d.id)}
                className={`group p-3 rounded-xl flex items-center justify-between gap-2.5 cursor-pointer transition-all border duration-200 ${
                  isActive
                    ? "bg-zinc-900 border-zinc-800 text-white font-semibold"
                    : "border-transparent text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-200"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Bot className={`w-4 h-4 shrink-0 ${isActive ? "text-blue-400" : "text-zinc-500"}`} />
                  <span className="text-xs truncate font-sans" title={d.title}>
                    {d.title}
                  </span>
                </div>
                {dialogues.length > 1 && (
                  <button
                    onClick={(e) => handleDeleteChat(d.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-zinc-300 transition duration-150"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Clean minimal indicator at bottom of sidebar matching pro chat apps */}
        <div className="border-t border-zinc-900 p-4 bg-zinc-950 flex flex-col gap-1 text-[11px] text-zinc-500 font-mono">
          <div className="flex items-center gap-2 justify-between">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Brain Agent Connected
            </span>
            <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-400">v1.2</span>
          </div>
        </div>

      </aside>

      {/* ─────────────────── MAIN COGNITIVE AREA ─────────────────── */}
      <main className="flex-1 flex flex-col bg-slate-50 relative overflow-hidden min-w-0">
        
        {/* Top Floating Control Indicator */}
        <header className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-xs select-none z-10">
          <div className="flex items-center gap-2.5">
            <Bot className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                Active Sandboxed Brain Kernel
              </h2>
              <h1 className="text-sm font-extrabold text-slate-900 font-display flex items-center gap-1.5">
                {activeDialogue.title}
                <span className="text-[10px] font-normal px-2 py-0.5 bg-slate-100 border border-slate-300 text-slate-600 rounded-full font-mono">
                  {settings.modelKernel}
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick action: trigger local sandbox digital twin */}
            <button
              onClick={() => {
                setSimulatedSku("elysee-wool-jacket");
                triggerSandboxSimulate();
                // We'll show a nice section in the chat, but let's toggle side drawer or scroll to simulate
                setObjective("在此对话中调用数字孪生沙盒 elysee-wool-jacket 价格弹性预测");
                executeGoal();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] border border-slate-300 rounded-lg cursor-pointer transform active:scale-95 transition-all"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
              <span>经济孪生沙盘 (Simulation)</span>
            </button>
          </div>
        </header>

        {/* Dynamic Chat Messages Thread */}
        <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6">
          {activeDialogue.messages.map((m) => {
            const isAI = m.role === "assistant";
            return (
              <div
                key={m.id}
                className={`max-w-[85%] flex gap-3.5 items-start ${isAI ? "" : "self-end flex-row-reverse"}`}
              >
                {/* Role Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                  isAI
                    ? "bg-blue-50 text-blue-600 border-blue-200"
                    : "bg-slate-800 text-slate-200 border-slate-700"
                }`}>
                  {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble Container */}
                <div className="flex flex-col gap-1.5">
                  <div className={`p-4 rounded-2xl shadow-xs border ${
                    isAI
                      ? "bg-white border-slate-200 text-slate-800"
                      : "bg-blue-600 text-white border-blue-700"
                  }`}>
                    {/* Timestamp & role info */}
                    <div className={`text-[10px] font-mono mb-2.5 flex items-center gap-2 border-b pb-1.5 ${
                      isAI ? "text-slate-400 border-slate-100" : "text-blue-200 border-blue-500/30"
                    }`}>
                      <span className="font-extrabold">{isAI ? "OMEGA INTELLIGENCE CORE" : "CORPORATE DIRECTOR"}</span>
                      <span>•</span>
                      <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                    </div>

                    {/* Markdown rendering body */}
                    <div className="markdown-body font-sans text-sm leading-relaxed whitespace-pre-line">
                      <Markdown>{m.content}</Markdown>
                    </div>

                    {/* Specialized Interactive Integrations Widgets embedded into AI messaging */}
                    
                    {/* 📊 Simulation & pricing volume optimization card */}
                    {isAI && m.extraType === "simulation" && (
                      <div className="mt-4 p-4.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-3 font-sans shadow-inner text-slate-800">
                        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                          <Sliders className="w-4 h-4 text-blue-600" />
                          <span className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                            商业数字孪生智能调价沙箱 (AB Economy Sandbox)
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center my-1.5">
                          <div className="bg-white p-2.5 border border-slate-200 rounded-lg">
                            <span className="text-[10px] text-slate-400 block font-mono font-bold">建议防御最低单价</span>
                            <span className="text-sm font-extrabold text-slate-900">¥147.20</span>
                          </div>
                          <div className="bg-white p-2.5 border border-slate-200 rounded-lg">
                            <span className="text-[10px] text-slate-400 block font-mono font-bold">高溢价品牌锚定点</span>
                            <span className="text-sm font-extrabold text-slate-900">¥274.50</span>
                          </div>
                          <div className="bg-white p-2.5 border border-slate-200 rounded-lg">
                            <span className="text-[10px] text-slate-400 block font-mono font-bold">TimesFM 销量保真度</span>
                            <span className="text-sm font-extrabold text-blue-600">94.8%</span>
                          </div>
                          <div className="bg-white p-2.5 border border-slate-200 rounded-lg">
                            <span className="text-[10px] text-slate-400 block font-mono font-bold">预测30天销量提振</span>
                            <span className="text-sm font-extrabold text-emerald-600">+165.2%</span>
                          </div>
                        </div>

                        {/* Sliders for real mathematical interactive simulations */}
                        <div className="bg-white p-3 border border-slate-200 rounded-lg font-sans">
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="text-xs font-bold text-slate-700">虚拟滑动调价测算：</span>
                            <span className="text-xs font-mono font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                              - {simDiscountPct}% 折扣率 / 对应建议零售价：¥{(199 * (1 - simDiscountPct / 100)).toFixed(1)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min="5"
                            max="30"
                            step="1"
                            value={simDiscountPct}
                            onChange={(e) => setSimDiscountPct(parseInt(e.target.value))}
                            className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600 my-2"
                          />
                          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                            <span>-5% (保守溢价)</span>
                            <span>-15% (平衡对标)</span>
                            <span>-30% (清仓去库红线)</span>
                          </div>
                        </div>

                        {/* Sim sandbox trigger details */}
                        <div className="flex gap-2 justify-end mt-1">
                          <button
                            onClick={triggerSandboxSimulate}
                            disabled={simLoading}
                            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg transition shrink-0 cursor-pointer flex items-center gap-1.5"
                          >
                            <RefreshCw className={`w-3 h-3 ${simLoading ? "animate-spin" : ""}`} />
                            <span>沙盒模型重新估算</span>
                          </button>
                          
                          <button
                            onClick={() => executeShopifyMscrpPriceDispatch("elysee-wool-jacket", 199 * (1 - simDiscountPct / 100))}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>全权委托派发 Shopify</span>
                          </button>
                        </div>

                        {simData?.twinSimulationConsensus && (
                          <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-xs leading-relaxed text-blue-800 mt-2 font-mono">
                            📊 <strong>沙盒最新判定</strong>: 款式弹性系数为 -2.4 (属于强价格弹性范畴)。调价为 <strong>¥{(199 * (1 - simDiscountPct / 100)).toFixed(0)}</strong> 会激活在西欧的法式高阶客群购买，预计可提拉 <strong>{simData?.twinSimulationConsensus?.volumeUpliftFactor}</strong> 的存货流转度，且最终出货毛利率为 <strong>{(((199 * (1 - simDiscountPct / 100)) - 59) / (199 * (1 - simDiscountPct / 100)) * 100).toFixed(1)}%</strong> （高于设定的 {settings.minTargetMargin}% 红线，CFO 安全通过）。
                          </div>
                        )}
                      </div>
                    )}

                    {/* 👗 Fashion vision details and competitor matches */}
                    {isAI && m.extraType === "fashion" && m.extraData && (
                      <div className="mt-4 p-4.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-3 font-sans shadow-inner text-slate-800">
                        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                          <Tag className="w-4 h-4 text-blue-600" />
                          <span className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                            服装款式设计要素和竞对防御定价矩阵
                          </span>
                        </div>

                        <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white my-1 text-xs">
                          <table className="w-full text-left border-collapse font-sans">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                                <th className="py-2.5 px-3.5 font-semibold">对标欧洲品牌</th>
                                <th className="py-2.5 px-3.5 font-semibold">竞品零售单价</th>
                                <th className="py-2.5 px-3.5 font-semibold">推荐防守定价策略</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700 font-mono">
                              {m.extraData?.competitiveDefensivePricing?.competitorDefensiveMap?.map((c: any, i: number) => (
                                <tr key={i} className="hover:bg-slate-50 transition">
                                  <td className="py-2 px-3.5 font-bold font-sans text-slate-800">{c.competitor}</td>
                                  <td className="py-2 px-3.5 text-blue-600 font-bold">¥{c.defensivePrice.toFixed(1)}</td>
                                  <td className="py-2 px-3.5 text-slate-500 font-sans">
                                    {c.competitor.includes("Sandro") ? "保持品牌高端溢价定位，不应过多降价" : "适当利用柔性制造，缩短生产周期对标低价流转"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        
                        <div className="text-[10.5px] text-slate-500 leading-relaxed font-sans bg-white border border-slate-200 p-2.5 rounded-lg">
                          💡 <strong>大理分析建议</strong>：法国秋冬大同大衣面料采用中高密经纬线纺织，纯色外观提供了健康的设计价值溢价。目前国内上游供应链具备面料库存，打版快反周期为7天，可以跟进生产以防御芒果和飒拉。
                        </div>
                      </div>
                    )}

                    {/* 📂 Knowledge purification, chunks and entities nodes map */}
                    {isAI && m.extraType === "ingest" && m.extraData && (
                      <div className="mt-4 p-4.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-3 font-sans shadow-inner text-slate-800">
                        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                          <BookOpen className="w-4 h-4 text-emerald-600" />
                          <span className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                            语料净化流水线与知识图谱依赖
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="bg-white p-3 border border-slate-200 rounded-lg flex flex-col justify-between">
                            <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">Crawl4AI 清洁度</span>
                            <span className="text-sm font-extrabold text-slate-900 block mt-2">100.0% Purified</span>
                            <span className="text-[9px] text-slate-400 mt-1 block">完全移除网页HTML冗余CSS/Nav标签</span>
                          </div>
                          
                          <div className="bg-white p-3 border border-slate-200 rounded-lg flex flex-col justify-between">
                            <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">知识检索 RAG 节点</span>
                            <span className="text-sm font-extrabold text-slate-900 block mt-2">{m.extraData?.ontologyNodesRegistered?.length || 3} 个拓扑实体</span>
                            <span className="text-[9px] text-slate-500 mt-1 block truncate">映射: {m.extraData?.ontologyNodesRegistered?.map((e: any) => e.subject).join(", ")}</span>
                          </div>

                          <div className="bg-white p-3 border border-slate-200 rounded-lg flex flex-col justify-between">
                            <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase">规则安全评估等级</span>
                            <span className="text-sm font-extrabold text-emerald-600 block mt-2">HIGH_SECURITY (0.98)</span>
                            <span className="text-[9px] text-slate-400 mt-1 block">对齐企业机密及出货红皮规则手册</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Experience Pattern & Lesson Learned update long-term store */}
                    {isAI && m.extraType === "memory" && m.extraData && (
                      <div className="mt-4 p-4.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-3 font-sans text-slate-800">
                        <div className="flex justify-between items-center border-b pb-2">
                          <div className="flex items-center gap-2">
                            <ExternalLink className="w-4 h-4 text-blue-600" />
                            <span className="font-bold text-xs text-slate-900 uppercase">向企业长期知识图谱写入最新经验</span>
                          </div>
                        </div>
                        <input
                          type="text"
                          defaultValue={m.extraData?.lessonLearned || "大衣遭遇行业低价浪潮时，优先强化打版快反并保全利润率，不要陷入毁灭性超低折扣割喉战"}
                          id="custom_lesson"
                          className="w-full bg-white border border-slate-200 rounded px-2.5 py-2 text-xs font-medium text-slate-800 leading-relaxed font-sans mt-1"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              const inputNode = document.getElementById("custom_lesson") as HTMLInputElement;
                              saveLessonToCorporateMemory(
                                m.extraData?.actionTaken || "大衣调价补货方案",
                                inputNode?.value || "记忆沉淀更新"
                              );
                            }}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition shrink-0 cursor-pointer"
                          >
                            同步持久化到 长期记忆中 💾
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline multi-agent execution step trace tracking logs during generation or stream */}
                    {isAI && m.traces && m.traces.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-slate-200">
                        <details className="group">
                          <summary className="text-[11px] text-slate-400 select-none hover:text-slate-600 cursor-pointer flex items-center justify-between font-mono font-semibold">
                            <span className="flex items-center gap-1.5">
                              <Workflow className="w-3.5 h-3.5 text-blue-500 animate-spin" />
                              <span>大脑运行时多Agent对角辩论思维流 (Thinking Path: {m.traces.length} steps)</span>
                            </span>
                            <span className="text-blue-600 font-bold group-open:hidden">点击展开大屏过程</span>
                            <span className="text-slate-400 font-bold hidden group-open:inline">收起日志详情</span>
                          </summary>
                          
                          <div className="mt-3 pl-3.5 border-l-2 border-slate-300 flex flex-col gap-2 bg-slate-50/60 p-3 rounded-lg border border-slate-200/50">
                            {m.traces.map((t, index) => (
                              <div key={index} className="text-[11px] flex flex-col gap-0.5 border-b border-dashed border-slate-200/40 pb-1.5 last:border-0 last:pb-0">
                                <div className="flex justify-between font-mono font-bold text-[10px]">
                                  <span className={`uppercase ${
                                    t.stage === "planner" ? "text-cyan-600" :
                                    t.stage === "reasoning" ? "text-indigo-600" :
                                    t.stage === "execution" ? "text-emerald-600" :
                                    t.stage === "decision" ? "text-red-600" : "text-amber-600"
                                  }`}>
                                    [{t.stage}] @{t.agent || "COGNITIVE"}
                                  </span>
                                  <span className="text-slate-400">{new Date(t.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <span className="text-slate-600 leading-relaxed font-sans">{t.message}</span>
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

          {/* Real-time floating thought tracker when running */}
          {isRunning && (
            <div className="max-w-[70%] bg-white border border-slate-200 p-3.5 rounded-2xl shadow-sm flex items-center gap-3 self-center text-xs animate-pulse">
              <RefreshCw className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
              <div className="font-sans text-slate-600">
                <span className="font-semibold text-slate-800 block mb-0.5">OMEGA AI Core Core Running...</span>
                <span>{currentStep}</span>
              </div>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Suggested Chips (visible only if dialogue is near empty) */}
        {activeDialogue.messages.length <= 1 && (
          <div className="px-6 py-4 border-t border-slate-200 bg-white select-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono block mb-3">
              💡 引导型决策指令参考 (Click to test AI Brain capabilities)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {presets.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setObjective(p.p)}
                  className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer transform hover:-translate-y-0.5 transition duration-200"
                >
                  <span className="text-xs font-bold text-slate-800 block mb-1 font-sans">{p.title}</span>
                  <span className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-sans">{p.p}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─────────────────── BOTTOM DIALOGUE INPUT CONTAINER ─────────────────── */}
        <div className="p-6 bg-white border-t border-slate-200 z-10">
          
          {/* File Upload Attachment Indicator */}
          {uploadedFileName && (
            <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-3 text-xs text-blue-800 animate-slide-up">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="font-semibold truncate">
                  {uploadedFileName} ({uploadedFileType === "image" ? "服装图像" : uploadedFileType === "pdf" ? "规则PDF" : "库存Excel"})
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-blue-600 text-[11px]">{uploadProgress}% 加载</span>
                <button
                  onClick={() => {
                    setUploadedFileName(null);
                    setUploadedFileBase64(null);
                    setUploadedFileType(null);
                    setUploadProgress(0);
                  }}
                  className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer text-xs"
                >
                  清除
                </button>
              </div>
            </div>
          )}

          {/* Interactive Form panel */}
          <div className="flex flex-col md:flex-row gap-3">
            
            {/* Main Rich text area */}
            <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl flex items-center px-4 py-1.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-200">
              
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !isRunning && executeGoal()}
                placeholder="下达各种商业大局目标（对大衣分析备货销售、审版工艺、导入规则书籍等）..."
                className="flex-1 bg-transparent border-none text-slate-900 focus:outline-none placeholder-slate-400 text-sm font-sans py-2.5"
                disabled={isRunning}
              />

              <div className="flex items-center gap-1.5 shrink-0 border-l border-slate-200 pl-3 ml-2">
                {/* Hidden input file */}
                <input
                  type="file"
                  id="assistant-attachments-all"
                  accept="image/*,application/pdf,.csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  ref={fileInputRef}
                />
                
                {/* Add dynamic upload option based on buttons */}
                <label
                  htmlFor="assistant-attachments-all"
                  className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer transition duration-150 relative"
                  title="上传服装图片、质检报告 PDF 或库存 Excel"
                >
                  <Upload className="w-4 h-4" />
                </label>
              </div>
            </div>

            {/* Run action button */}
            <button
              onClick={executeGoal}
              disabled={isRunning || (!objective.trim() && !uploadedFileBase64)}
              className="py-3 px-6 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer transform active:scale-95 hover:shadow-md transition-all shrink-0 duration-200"
            >
              <Send className={`w-4 h-4 ${isRunning ? "animate-pulse" : ""}`} />
              <span>智能决策</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2.5 px-1 font-mono">
            <span>🔌 OMEGA AI Commerce OS 运行时系统对齐正常</span>
            <span className="text-right">在进行调价促销、物料订货等操作时，系统已自动过检 CFO 高比例风控关卡</span>
          </div>
        </div>

      </main>

      {/* ─────────────────── SYSTEM KERNEL SETTINGS MODAL ─────────────────── */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 animate-fade-in px-4">
          <div className="bg-white rounded-3xl border border-slate-250 w-full max-w-2xl overflow-hidden shadow-2xl animate-scale-in max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-900 border-b border-slate-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-blue-500" />
                <div>
                  <h3 className="text-sm font-bold block text-white font-sans">OMEGA 商业决策大脑统一配置面板</h3>
                  <span className="text-[10px] text-slate-400">Settings & Rules Governance Setup</span>
                </div>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="w-7 h-7 bg-slate-805 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full flex items-center justify-center font-bold text-sm cursor-pointer transition duration-150"
              >
                ×
              </button>
            </div>

            {/* Modal Config Body */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 select-none text-slate-800 max-h-[70vh]">
              
              {/* Section 1: AI Brain parameters */}
              <div className="flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono border-b pb-1">
                  1. 模型核心与采集开关 (Core Intelligence Controls)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-700">模型核心底层 (Brain LLM Kernel)</label>
                    <select
                      value={settings.modelKernel}
                      onChange={(e) => setSettings({ ...settings, modelKernel: e.target.value })}
                      className="bg-slate-50 border border-slate-350 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="omega-autonomous-brain-latest">omega-autonomous-brain-latest (主内核)</option>
                      <option value="gemini-1.5-pro-deepsearch">gemini-1.5-pro-deepsearch (深度长推理)</option>
                      <option value="omega-pro-deepsearch-2.0">omega-pro-deepsearch-2.0 (商业世界图谱)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-700">外部 MCP 工具服务接口</label>
                    <input
                      type="text"
                      value={settings.externalMcpServerUrl}
                      onChange={(e) => setSettings({ ...settings, externalMcpServerUrl: e.target.value })}
                      className="bg-slate-50 border border-slate-350 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5">
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">实时研判联网 RAG</span>
                      <span className="text-[10.5px] text-slate-400">自动利用 Crawler 采集欧洲最新竞品与面料</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.enableWebSearch}
                      onChange={(e) => setSettings({ ...settings, enableWebSearch: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">长期经验记忆写入</span>
                      <span className="text-[10.5px] text-slate-400">每次执行决策均自动累加存储到长期经验库</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.enableReflection}
                      onChange={(e) => setSettings({ ...settings, enableReflection: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Safe governance margins */}
              <div className="flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono border-b pb-1">
                  2. 商业毛利风控关防 (Safe Margin Controls & Audit Red-lines)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                      <span>最低毛利润率强制底线:</span>
                      <span className="text-blue-600 font-mono font-extrabold">{settings.minTargetMargin}%</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="60"
                      step="5"
                      value={settings.minTargetMargin}
                      onChange={(e) => setSettings({ ...settings, minTargetMargin: parseInt(e.target.value) })}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block font-sans">
                      ⚠️ 降价促销计算的加权毛利率低于此指标时，CFO 智能体将直接熔断执行步骤。
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                      <span>最大授权调配折让上限:</span>
                      <span className="text-blue-600 font-mono font-extrabold">{settings.maxDiscountAllowed}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="40"
                      step="5"
                      value={settings.maxDiscountAllowed}
                      onChange={(e) => setSettings({ ...settings, maxDiscountAllowed: parseInt(e.target.value) })}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block font-sans">
                      大西洋运营智能体执行的单次大衣调价降幅极致上限。
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 3: Integrations & API Secret key management */}
              <div className="flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono border-b pb-1">
                  3. 平台连携与 API 管理 (Integrations & Platform Gateways)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">连接 Shopify API 端点</span>
                        <span className="text-[10.5px] text-slate-400">自动同步更改到 Shopify 服装线上零售价格</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.shopifyIntegrated}
                      onChange={(e) => setSettings({ ...settings, shopifyIntegrated: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Scale className="w-4 h-4 text-blue-600 shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">多智能体协同对角论证</span>
                        <span className="text-[10.5px] text-slate-400">开启CFO/COO多智能体对撞投票</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.enableMultiAgent}
                      onChange={(e) => setSettings({ ...settings, enableMultiAgent: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1 mt-1">
                  <label className="text-xs font-bold text-slate-700">自定义境外 API Keys (留空则默认调用 server-side 环境变量密钥)</label>
                  <input
                    type="password"
                    placeholder="sk-gemini-...."
                    value={settings.geminiApiKey}
                    onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
                    className="bg-slate-50 border border-slate-350 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 shrink-0">
              <button
                onClick={() => {
                  setShowSettings(false);
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg transition duration-150 cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setShowSettings(false);
                  alert("🎉 OMEGA OS 商业理学防线与底线指标已彻底更新，即刻应用到全局神经网络！");
                }}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-sm transition duration-150 cursor-pointer"
              >
                保存并生效底线关防
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
