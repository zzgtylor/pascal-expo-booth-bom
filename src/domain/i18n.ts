import type { BomCategory, CameraPresetId, Language } from './types'

export interface UiCopy {
  appBadge: string
  appTitle: string
  appSubtitle: string
  contactLead: string
  previewProposalBtn: string
  closePreviewBtn: string
  exportPdfBtn: string
  langToggleLabel: string
  leftTitle: string
  leftSubtitle: string
  footprintSection: string
  venueSection: string
  brandingSection: string
  brandNameLabel: string
  taglineLabel: string
  brandColorLabel: string
  floorFinishSection: string
  structureAvSection: string
  trussToggleLabel: string
  trussHeightLabel: string
  ledWidthLabel: string
  ledHeightLabel: string
  furnitureSection: string
  receptionLabel: string
  pedestalLabel: string
  vipTableLabel: string
  resetDefaultsBtn: string
  copyShareUrlBtn: string
  copiedToast: string
  cameraPresetsLabel: string
  cameraLabels: Record<CameraPresetId, string>
  dimensionsToggle: string
  whiteboxToggle: string
  materialsToggle: string
  splitCurtainToggle: string
  splitLive3dBadge: string
  splitAiRenderBadge: string
  renderRefIntersolar: string
  renderRefCes: string
  viewportHint: string
  mcpVerifiedBadge: string
  rightTitle: string
  turnkeyEstimateLabel: string
  agencyBenchmarkLabel: string
  savingsBadgePrefix: string
  kpiTruss: string
  kpiLed: string
  kpiPower: string
  kpiFreight: string
  bomTableTitle: string
  showFormulasLabel: string
  hideFormulasLabel: string
  categoryLabels: Record<BomCategory, string>
  qrTitle: string
  qrHint: string
  downloadCsvBtn: string
  whatsappCta: string
  emailCta: string
  proposalDocBadge: string
  proposalTitle: string
  proposalPreparedFor: string
  proposalDateLabel: string
  proposalVenueLabel: string
  proposalFootprintLabel: string
  proposalOpenSidesSuffix: string
  proposalLive3dCaption: string
  proposalRenderCaption: string
  proposalComplianceTitle: string
  proposalColSku: string
  proposalColItem: string
  proposalColFormula: string
  proposalColQty: string
  proposalColUnitRate: string
  proposalColSubtotal: string
  proposalTotalRow: string
  proposalQrScanTitle: string
  proposalQrScanDesc: string
  proposalSupplierFooter: string
}

export const UI_DICTIONARY: Record<Language, UiCopy> = {
  zh: {
    appBadge: 'PASCAL MCP x 出海展会全包引擎',
    appTitle: '10 分钟海外参展 3D 展台配置与实时 BOM 报价系统',
    appSubtitle: '真实几何算量 · 慕尼黑 / 汉诺威 / 拉斯维加斯当地全包单价 · 一键导出 A4 提案 PDF',
    contactLead: '全球展台全包交付联系',
    previewProposalBtn: '预览 A4 提案单',
    closePreviewBtn: '返回 3D 工作台',
    exportPdfBtn: '打印 / 导出 A4 PDF',
    langToggleLabel: 'EN',
    leftTitle: '展台参数与品牌配置',
    leftSubtitle: '滑动任意尺寸立即重算 3D 结构与工程物料单',
    footprintSection: '1. 展位面积与开口规格 (Pascal MCP 模板)',
    venueSection: '2. 目标海外展馆与计价币种',
    brandingSection: '3. 参展品牌标识与发光主色',
    brandNameLabel: '品牌 / 企业名称',
    taglineLabel: '门头与主屏标语',
    brandColorLabel: '品牌发光主色',
    floorFinishSection: '4. 100mm 架空地台饰面',
    structureAvSection: '5. 高空铝桁架与 P2.5 LED 巨幕',
    trussToggleLabel: '启用 300x300mm 铝合金高空门头桁架',
    trussHeightLabel: '桁架净空高度',
    ledWidthLabel: 'P2.5 LED 屏幕宽度 (0.5m 模组步进)',
    ledHeightLabel: 'P2.5 LED 屏幕高度 (0.5m 模组步进)',
    furnitureSection: '6. 展具与商务洽谈区数量',
    receptionLabel: '发光前台接待桌',
    pedestalLabel: '发光核心展品柱台',
    vipTableLabel: 'VIP 洽谈圆桌 (1桌4椅)',
    resetDefaultsBtn: '恢复模板默认',
    copyShareUrlBtn: '复制 3D 分享链接',
    copiedToast: '已复制配置链接',
    cameraPresetsLabel: '视角预设',
    cameraLabels: {
      hero_aisle: '3/4 主通道全景',
      front_reception: 'LED 主屏与前台正视',
      top_plan: '平面动线俯视图',
      vip_lounge: 'VIP 商务洽谈区',
    },
    dimensionsToggle: '几何尺寸标尺',
    whiteboxToggle: 'Pascal 白模质检',
    materialsToggle: '展会真实材质',
    splitCurtainToggle: '3D vs 实景渲染对比帘',
    splitLive3dBadge: '实时参数化 3D 场景',
    splitAiRenderBadge: '1920x1080 展会实景参考',
    renderRefIntersolar: '慕尼黑 Intersolar 54m²',
    renderRefCes: '拉斯维加斯 CES 108m²',
    viewportHint: '左键旋转 · 右键平移 · 滚轮缩放 · 所有构件源自 @pascal-app/cli MCP 真实节点',
    mcpVerifiedBadge: '90 次 Pascal MCP 建模调用 · 0 碰撞校验通过',
    rightTitle: '实时几何 BOM 算量与全包报价',
    turnkeyEstimateLabel: '海外主场全包落地预估总价',
    agencyBenchmarkLabel: '传统效果图公司 + 多层转包木结构均价',
    savingsBadgePrefix: '模块化直供立省',
    kpiTruss: '6082-T6 铝桁架总长',
    kpiLed: 'P2.5 压铸铝箱体 / 分辨率',
    kpiPower: '峰值电负荷 / 推荐展馆主电',
    kpiFreight: '航空箱物流体积 / 搭建工时',
    bomTableTitle: '工程物料与当地人工明细表 (BOM)',
    showFormulasLabel: '展开几何算量公式',
    hideFormulasLabel: '收起几何算量公式',
    categoryLabels: {
      rigging: '高空桁架与吊装门头',
      flooring: '架空走线地台与斜坡收边',
      av_led: 'P2.5 高清 LED 巨幕与播控',
      millwork: '模块化展墙、前台与洽谈家具',
      electrical: '展馆主电三级配电与灯光',
      logistics_labor: '海外进馆物流、当地工会搭建与安检',
    },
    qrTitle: '扫码在手机端实时漫游该 3D 展台',
    qrHint: '离线 ISO 18004 矢量二维码 · 编码当前全部配置参数',
    downloadCsvBtn: '下载 CSV 算量清单',
    whatsappCta: '通过 WhatsApp 发送全包询价单',
    emailCta: '发送邮件获取正式合同报价',
    proposalDocBadge: 'A4 海外参展全包工程技术提案单 · TURNKEY EXPO BOOTH PROPOSAL',
    proposalTitle: '海外展会 3D 模块化展台配置与全包工程报价书',
    proposalPreparedFor: '参展品牌客户',
    proposalDateLabel: '方案生成日期',
    proposalVenueLabel: '交付展馆与币种',
    proposalFootprintLabel: '展位净尺寸与面积',
    proposalOpenSidesSuffix: '面开口特装展台',
    proposalLive3dCaption: '实时参数化 3D BIM / Pascal MCP 轴测图',
    proposalRenderCaption: '目标展馆灯光材质落地效果参考',
    proposalComplianceTitle: '展馆电气主电、结构安全与阻燃合规指标',
    proposalColSku: 'SKU 编码',
    proposalColItem: '分项工程与规格说明',
    proposalColFormula: '几何算量依据',
    proposalColQty: '数量',
    proposalColUnitRate: '单价',
    proposalColSubtotal: '小计',
    proposalTotalRow: '全包交钥匙预估总价 (含搭建、联调、物流与撤展)',
    proposalQrScanTitle: '手机扫码查看实时 3D 互动展台',
    proposalQrScanDesc: '微信或系统相机扫码即可在浏览器 360° 旋转验收此展台尺寸与 BOM 明细。',
    proposalSupplierFooter: '全球出海展台直供交付团队 · 慕尼黑 / 汉诺威 / 拉斯维加斯本地仓储与持证搭建',
  },
  en: {
    appBadge: 'PASCAL MCP x TURNKEY EXPO ENGINE',
    appTitle: '10-Minute Overseas Expo Booth 3D Configurator & Geometric BOM Quoter',
    appSubtitle: 'Deterministic Geometry Math · Munich / Hanover / Las Vegas Turnkey Rates · Instant A4 PDF Proposal',
    contactLead: 'Turnkey Expo Supplier Desk',
    previewProposalBtn: 'Preview A4 Proposal Sheet',
    closePreviewBtn: 'Back to 3D Studio',
    exportPdfBtn: 'Print / Save A4 PDF',
    langToggleLabel: '中文',
    leftTitle: 'Booth & Brand Configurator',
    leftSubtitle: 'Move any control to recompute 3D geometry and engineering BOM live',
    footprintSection: '1. Booth Footprint (Pascal MCP Templates)',
    venueSection: '2. Target Expo Venue & Tariff Currency',
    brandingSection: '3. Exhibitor Brand Identity & Accent',
    brandNameLabel: 'Brand / Company Name',
    taglineLabel: 'Fascia & LED Keynote Tagline',
    brandColorLabel: 'Illuminated Brand Accent Color',
    floorFinishSection: '4. 100mm Raised Platform Finish',
    structureAvSection: '5. Overhead Box Truss & P2.5 LED Wall',
    trussToggleLabel: 'Enable 300x300mm 6082-T6 Overhead Truss Rig',
    trussHeightLabel: 'Clear Truss Rig Height',
    ledWidthLabel: 'P2.5 LED Wall Width (0.5m Cabinet Step)',
    ledHeightLabel: 'P2.5 LED Wall Height (0.5m Cabinet Step)',
    furnitureSection: '6. Millwork & VIP Deal Zone Quantities',
    receptionLabel: 'Illuminated Reception Counters',
    pedestalLabel: 'Backlit Hero Product Pedestals',
    vipTableLabel: 'VIP Negotiation Tables (Table + 4 Chairs)',
    resetDefaultsBtn: 'Reset Template',
    copyShareUrlBtn: 'Copy Shareable 3D Link',
    copiedToast: 'Share link copied',
    cameraPresetsLabel: 'Camera Views',
    cameraLabels: {
      hero_aisle: '3/4 Aisle Hero',
      front_reception: 'LED & Reception Front',
      top_plan: 'Top Plan & Clearances',
      vip_lounge: 'VIP Deal Zone',
    },
    dimensionsToggle: 'Dimension Rulers',
    whiteboxToggle: 'Pascal Whitebox',
    materialsToggle: 'Expo Materials',
    splitCurtainToggle: '3D vs AI Trade-Show Render Curtain',
    splitLive3dBadge: 'Live Parametric 3D Scene',
    splitAiRenderBadge: '1920x1080 Hall Render Reference',
    renderRefIntersolar: 'Intersolar Munich 54m²',
    renderRefCes: 'CES Las Vegas 108m²',
    viewportHint: 'Left-drag orbit · Right-drag pan · Scroll zoom · Built from verified @pascal-app/cli MCP scene nodes',
    mcpVerifiedBadge: '90 Pascal MCP Tool Calls · 0 Collisions Verified',
    rightTitle: 'Live Geometric BOM & Turnkey Quote',
    turnkeyEstimateLabel: 'Estimated Turnkey Stand Total',
    agencyBenchmarkLabel: 'Traditional 3ds Max Agency & Custom Carpentry Benchmark',
    savingsBadgePrefix: 'Modular Direct Savings',
    kpiTruss: '6082-T6 Box Truss',
    kpiLed: 'P2.5 LED Matrix & Pixels',
    kpiPower: 'Peak Load & Hall Mains Drop',
    kpiFreight: 'Crate Volume & Crew Labor',
    bomTableTitle: 'Itemized Engineering BOM & Local Labor',
    showFormulasLabel: 'Show Geometric Formulas',
    hideFormulasLabel: 'Hide Geometric Formulas',
    categoryLabels: {
      rigging: 'Overhead Box Truss & Lightbox Fascia',
      flooring: '100mm Raised Platform & LED Ramp Trim',
      av_led: 'P2.5 Direct-View LED Video Wall & Media Server',
      millwork: 'Acoustic Tension Walls, Reception & VIP Furniture',
      electrical: 'CEE Hall Power Distribution & Track Spotlights',
      logistics_labor: 'Show-Site Drayage, Local Crew & Structural Sign-Off',
    },
    qrTitle: 'Scan to walk this 3D booth live on mobile',
    qrHint: 'Offline ISO 18004 vector QR · Encodes exact live configuration URL',
    downloadCsvBtn: 'Download CSV BOM',
    whatsappCta: 'Send Turnkey Quote via WhatsApp',
    emailCta: 'Dispatch Formal RFQ via Email',
    proposalDocBadge: 'A4 EXECUTIVE TURNKEY EXHIBITION STAND PROPOSAL',
    proposalTitle: 'Turnkey Overseas Exhibition Booth 3D Specification & Engineering BOM',
    proposalPreparedFor: 'Prepared For Exhibitor',
    proposalDateLabel: 'Proposal Date',
    proposalVenueLabel: 'Target Venue & Currency',
    proposalFootprintLabel: 'Stand Footprint & Area',
    proposalOpenSidesSuffix: '-Side Open Stand',
    proposalLive3dCaption: 'Parametric 3D Pascal MCP Stand View',
    proposalRenderCaption: 'Photorealistic Hall Lighting & Material Reference',
    proposalComplianceTitle: 'Electrical Mains, Structural Rigging & Fire Compliance Summary',
    proposalColSku: 'SKU',
    proposalColItem: 'Component & Turnkey Scope',
    proposalColFormula: 'Geometric Formula',
    proposalColQty: 'Qty',
    proposalColUnitRate: 'Unit Price',
    proposalColSubtotal: 'Subtotal',
    proposalTotalRow: 'Turnkey Stand Total (Hardware, Rental AV, Drayage, Build & Dismantle)',
    proposalQrScanTitle: 'Scan to Walk This 3D Booth Live on Mobile',
    proposalQrScanDesc: 'Point any phone camera here to orbit the interactive 3D stand and inspect live BOM quantities.',
    proposalSupplierFooter: 'Turnkey Global Exhibition Supplier · Local Warehousing & Certified Crews in Munich, Hanover & Las Vegas',
  },
}
