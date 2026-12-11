export interface VideoSegment {
  videoFile: string;
  timestamp: string;
  topic: string;
  isQuickWin?: boolean;       // 免看课速成
  quickWinTip?: string;       // 保姆级速成口诀/公式提示
}

export interface StudyStage {
  id: string;
  title: string;
  badge: 'quickwin' | 'video' | 'sprint' | 'review';
  videoFile?: string;
  timestamp?: string;
  durationHint: string;
  quickWinNote?: string;
  questionIds: string[];
}

export interface StudyDayPlan {
  day: number;
  title: string;
  subtitle: string;
  examWeight: string;         // 考频/分值权重
  videoWatchTime: string;     // 预计看课时长
  skipNote?: string;          // 避坑跳过提示
  offlineTasks?: string[];    // 线下纸质大题/画图/证明补充任务
  stages: StudyStage[];
}

export interface QuestionVideoMeta {
  day: number;
  stageTitle: string;
  videoFile: string;
  timestamp: string;
  isQuickWin?: boolean;
  quickWinTip?: string;
}

export const STUDY_PLAN_DAYS: StudyDayPlan[] = [
  {
    day: 1,
    title: 'Day 1 · 零基础速成送分题',
    subtitle: '7大免看课速成题型 + 因果稳定充要条件，直接拿下 45–65 分基础盘',
    examWeight: '809/837 必考 45–65 分',
    videoWatchTime: '仅看 18 分钟（其余免看课）',
    skipNote: '01 专题一 00:00–00:12（开场）与 01:37–02:12（重复总结）可直接跳过；速成口诀看懂即可不看前段视频。',
    offlineTasks: [
      '抄写并背诵 FT / LT / ZT「三大变换保命公式卡」',
      '动手画图：2025 809 画图第1、2题（20分）+ 2024 809 计算1（20分）'
    ],
    stages: [
      {
        id: 'd1-s1',
        title: 'Step 1 · 冲激函数筛选与尺度变换（免看课速成）',
        badge: 'quickwin',
        videoFile: '01 专题一 信号应用与系统判断.mp4',
        timestamp: '01:09:00 – 01:16:00（卡壳回看）',
        durationHint: '免看课 · 15分钟刷完',
        quickWinNote: '口诀：① 尺度提取 δ(at+b) = (1/|a|)δ(t+b/a)；② 筛选代入先看 t0 是否在积分区间内；③ 冲激偶 ∫f(t)δ\'(t-t0)dt = -f\'(t0)。',
        questionIds: [
          'ss-c1-18',
          'ss-c1-20',
          'ss-c1-07',
          'ss-c1-05',
          'ss-c1-06',
          'ss-c1-04',
          'ss-c1-15',
          'ss-c1-16',
          'ss-c1-19',
          'ss-c1-17',
          'ss-c1-39'
        ]
      },
      {
        id: 'd1-s2',
        title: 'Step 2 · 连续/离散信号周期判定（免看课速成）',
        badge: 'quickwin',
        videoFile: '01 专题一 信号应用与系统判断.mp4',
        timestamp: '00:46:00 – 00:49:00（卡壳回看）',
        durationHint: '免看课 · 5分钟刷完',
        quickWinNote: '口诀：连续 T=2π/ω0，和信号取最小公倍数（分子lcm÷分母gcd）；离散 N=(2π/Ω0)·m 必须能凑出正整数，含π直接非周期！',
        questionIds: [
          'ss-c1-02',
          'ss-c1-01',
          'ss-c1-03'
        ]
      },
      {
        id: 'd1-s3',
        title: 'Step 3 · 能量/功率 + 系统线性/时变/因果稳定判定',
        badge: 'video',
        videoFile: '01 专题一 信号应用与系统判断.mp4',
        timestamp: '01:18:00 – 01:36:00（必看）',
        durationHint: '看课 18 分钟 + 刷题 20 分钟',
        quickWinNote: '一眼看穿：常数偏置/非线性函数→非线性；系数含t或f(2t)/f(-t)→时变；用到未来时刻→非因果。能量/功率：cos/sin 功率 A²/2，直流 A²。',
        questionIds: [
          'ss-c1-10',
          'ss-c1-22',
          'ss-c1-09',
          'ss-c1-08',
          'ss-c1-12',
          'ss-c1-21',
          'ss-c1-13',
          'ss-c1-14'
        ]
      }
    ]
  },
  {
    day: 2,
    title: 'Day 2 · 卷积求解与系统时域关系',
    subtitle: '专题二核心：离散竖式卷积、冲激性质、连续分段卷积画图',
    examWeight: '809/837 必考 15–25 分',
    videoWatchTime: '约 1 小时 15 分钟',
    skipNote: '02 专题二 00:00–00:15（引入）与 01:41–02:04（偏难题）跳过；考纲明确「反卷积不用看」。',
    offlineTasks: [
      '纸上完整画图：2023 809 计算第2题（矩形卷积画图 15分）',
      '2021 837 分析第2题（离散复合系统 h(k)）'
    ],
    stages: [
      {
        id: 'd2-s1',
        title: 'Step 1 · 离散有限长竖式卷积与冲激卷积性质（速成）',
        badge: 'quickwin',
        videoFile: '02 专题二 卷积求解及方法选择.mp4',
        timestamp: '00:16:00 – 00:34:00',
        durationHint: '看课 18 分钟 + 刷题 15 分钟',
        quickWinNote: '口诀：有限长卷积用「不进位竖式乘法」，起始下标=两序列起始下标之和；f(t)*δ(t-t0)=f(t-t0)；级联=卷积，并联=相加。',
        questionIds: [
          'ss-c2-07',
          'ss-c2-01',
          'ss-c2-09',
          'ss-c2-04',
          'ss-c2-08',
          'ss-c2-14'
        ]
      },
      {
        id: 'd2-s2',
        title: 'Step 2 · 连续/离散分段卷积、图解法与微积分性质',
        badge: 'video',
        videoFile: '02 专题二 卷积求解及方法选择.mp4',
        timestamp: '00:34:00–00:54:00 & 01:00:00–01:12:00 & 01:24:00–01:40:00',
        durationHint: '看课 48 分钟 + 刷题 30 分钟',
        quickWinNote: '重点看例【2-8】分段连续卷积与例【2-15】【2-23】图形卷积；门函数自卷积为等腰三角波，宽变2倍。',
        questionIds: [
          'ss-c2-13',
          'ss-c2-03',
          'ss-c2-11',
          'ss-c1-41',
          'ss-c2-05',
          'ss-c2-10',
          'ss-c2-06'
        ]
      }
    ]
  },
  {
    day: 3,
    title: 'Day 3 · 三大变换正逆变换与收敛域',
    subtitle: '专题三核心：FT 对称性/帕塞瓦尔、LT 收敛域/初终值/有始周期、ZT 双边收敛域',
    examWeight: '809/837 必考 25–35 分',
    videoWatchTime: '约 1 小时 05 分钟',
    skipNote: '03 专题三 00:00–00:44（杂题引入）和 01:28–01:47（对数逆变换）跳过；01:22–01:27「有始周期信号LT」为考纲要求必须看！',
    offlineTasks: [
      '背诵 809 证明模板：时域卷积定理 + 单边 LT 时域微分 + FT 对称性证明',
      '2024 809 计算第4题（FT 性质综合 20分）'
    ],
    stages: [
      {
        id: 'd3-s1',
        title: 'Step 1 · 傅里叶变换多性质、对称性与帕塞瓦尔定理',
        badge: 'video',
        videoFile: '03 专题三 三大变换的逆变换.mp4',
        timestamp: '01:57:00 – 02:16:00',
        durationHint: '看课 19 分钟 + 刷题 30 分钟',
        quickWinNote: '对称性：f(t)↔F(jω) ⇒ F(jt)↔2πf(-ω)；能量守恒 E = ∫|f(t)|²dt = (1/2π)∫|F(jω)|²dω；自相关 R(τ)↔|F(jω)|²。',
        questionIds: [
          'ss-c3-06',
          'ss-c3-07',
          'ss-c3-08',
          'ss-c3-14',
          'ss-c3-09',
          'ss-c3-10',
          'ss-c3-03',
          'ss-c3-13',
          'ss-c3-18',
          'ss-c3-16',
          'ss-c3-38',
          'ss-c1-45'
        ]
      },
      {
        id: 'd3-s2',
        title: 'Step 2 · 拉氏变换、ROC、初终值定理与有始周期 LT',
        badge: 'video',
        videoFile: '03 专题三 三大变换的逆变换.mp4',
        timestamp: '00:45:00 – 01:27:00（含 01:22–01:27 有始周期 LT）',
        durationHint: '看课 42 分钟 + 刷题 25 分钟',
        quickWinNote: '含 e^(-as) 先遮住算逆变换再右移 a；有始周期 F(s)=F1(s)/(1-e^(-sT))；终值定理必须先确认 sF(s) 极点全在左半平面！',
        questionIds: [
          'ss-c4-07',
          'ss-c4-06',
          'ss-c4-16',
          'ss-c4-04',
          'ss-c4-08',
          'ss-c4-01',
          'ss-c4-03',
          'ss-c4-10'
        ]
      },
      {
        id: 'd3-s3',
        title: 'Step 3 · Z 变换双边收敛域、部分分式与长除法',
        badge: 'video',
        videoFile: '03 专题三 三大变换的逆变换.mp4',
        timestamp: '00:45:00–01:15:00 & 01:48:00–01:55:00',
        durationHint: '看课 7 分钟（长除法）+ 刷题 25 分钟',
        quickWinNote: '右边序列 |z|>|a|（圆外域），左边序列 |z|<|a|（圆内域），双边序列圆环域；展开时先把 F(z)/z 拆部分分式再乘回 z！',
        questionIds: [
          'ss-c5-03',
          'ss-c5-04',
          'ss-c5-06',
          'ss-c5-08',
          'ss-c5-07',
          'ss-c5-12',
          'ss-c5-14',
          'ss-c5-17'
        ]
      }
    ]
  },
  {
    day: 4,
    title: 'Day 4 · 连续/离散系统全响应（全卷分值之王）',
    subtitle: '专题四核心：单边 LT/ZT 求零输入、零状态、全响应与 0-/0+ 边界跳变',
    examWeight: '每年必考 20–40 分大题！',
    videoWatchTime: '约 1 小时 05 分钟',
    skipNote: '04 专题四 00:00–00:17 与 01:55–02:32（小众衍生）可跳过；统一优先掌握单边 LT / ZT 求解模板。',
    offlineTasks: [
      '纸上完整演算：2025 809 计算1 & 2（各20分）+ 2024 809 计算3 & 5',
      '2023 837 计算4（多组输入输出反推初始状态）'
    ],
    stages: [
      {
        id: 'd4-s1',
        title: 'Step 1 · 连续系统微分方程 s 域全响应与初值跳变',
        badge: 'video',
        videoFile: '04 专题四 系统响应求解及条件影响.mp4',
        timestamp: '00:18:00–00:40:00 & 01:04:00–01:12:00',
        durationHint: '看课 30 分钟 + 刷题 30 分钟',
        quickWinNote: '模板：y"(t)→s²Y(s)-sy(0-)-y\'(0-)，把含初值项归入 Yzi(s)，含 F(s) 项归入 Yzs(s)，各自部分分式逆变换即可！',
        questionIds: [
          'ss-c2-15',
          'ss-c1-42',
          'ss-c4-38',
          'ss-c4-11',
          'ss-c4-14',
          'ss-c4-13',
          'ss-c4-15',
          'ss-c4-31'
        ]
      },
      {
        id: 'd4-s2',
        title: 'Step 2 · 离散差分方程 Z 域全响应与多组条件反推',
        badge: 'video',
        videoFile: '04 专题四 系统响应求解及条件影响.mp4',
        timestamp: '01:13:00–01:26:00 & 01:36:00–01:52:00',
        durationHint: '看课 29 分钟 + 刷题 25 分钟',
        quickWinNote: '模板：y(n-1)→z^(-1)Y(z)+y(-1)，y(n-2)→z^(-2)Y(z)+z^(-1)y(-1)+y(-2)；记住初始状态不变时，两组全响应相减可消掉零输入！',
        questionIds: [
          'ss-c2-02',
          'ss-c2-12',
          'ss-c5-05',
          'ss-c5-31'
        ]
      }
    ]
  },
  {
    day: 5,
    title: 'Day 5 · 系统框图、梅森公式、稳定性与最小相移',
    subtitle: '专题五 + 专题六梅森公式：特征函数稳态、罗斯/朱利判稳、全通最小相移',
    examWeight: '809/837 必考 25–45 分',
    videoWatchTime: '约 2 小时 05 分钟',
    skipNote: '07 专题六 01:10:00–02:29:00（状态变量矩阵 ABCD、能控能观、MIMO）广工 809/837 均不考，整段跳过省 80 分钟！',
    offlineTasks: [
      '2024 837 画图题（最小相移 + 全通分解 15分）',
      '2024 837 分析第2题（反馈系数 k 稳定范围）+ 2025 809 证明第4题（正弦稳态证明）'
    ],
    stages: [
      {
        id: 'd5-s1',
        title: 'Step 1 · 特征函数法、正弦稳态响应与无失真传输',
        badge: 'video',
        videoFile: '05 专题五 系统表示形式的相互转换.mp4',
        timestamp: '00:19:00–00:34:00 & 00:54:00–01:17:00',
        durationHint: '看课 38 分钟 + 刷题 20 分钟',
        quickWinNote: 'cos(ω0t) 通过稳定 LTI 系统稳态输出 = |H(jω0)|cos(ω0t + φ(ω0))；无失真充要条件：|H(jω)|=K，φ(ω)=-ωt0。',
        questionIds: [
          'ss-c3-02',
          'ss-c3-04',
          'ss-c3-11',
          'ss-c4-32',
          'ss-c3-12',
          'ss-c3-05'
        ]
      },
      {
        id: 'd5-s2',
        title: 'Step 2 · 零极点分布、罗斯/朱利判稳与滤波特性',
        badge: 'video',
        videoFile: '05 专题五 系统表示形式的相互转换.mp4',
        timestamp: '01:36:00 – 02:18:00',
        durationHint: '看课 42 分钟 + 刷题 25 分钟',
        quickWinNote: '二阶离散稳定朱利速记（A(z)=z²+a1z+a0）：|a0|<1 且 1+a1+a0>0 且 1-a1+a0>0；滤波类型看 ω=0 与 ω=∞ 处的 |H(jω)|。',
        questionIds: [
          'ss-c4-09',
          'ss-c4-05',
          'ss-c4-12',
          'ss-c5-01',
          'ss-c5-10',
          'ss-c5-15',
          'ss-c5-16',
          'ss-c5-18',
          'ss-c5-09'
        ]
      },
      {
        id: 'd5-s3',
        title: 'Step 3 · 全通/最小相移系统 + 梅森公式 S 级必考大题',
        badge: 'video',
        videoFile: '05 专题五（02:21–02:44）+ 07 专题六（00:10–00:35）',
        timestamp: '专题五 02:21–02:44 & 专题六 00:10–00:35',
        durationHint: '看课 48 分钟 + 刷题 25 分钟',
        quickWinNote: '连续全通：零极点关于虚轴对称；离散全通：零极点互为共轭倒数；梅森公式：H = ΣPkΔk / Δ（2020–2022 809 连考三年 15 分大题！）。',
        questionIds: [
          'ss-c4-02',
          'ss-c7-26',
          'ss-c4-17',
          'ss-c5-13',
          'ss-c6-01',
          'ss-c6-06',
          'ss-c6-09',
          'ss-c6-18',
          'ss-c6-05'
        ]
      }
    ]
  },
  {
    day: 6,
    title: 'Day 6 · 周期信号傅里叶级数、对称性与频谱',
    subtitle: '专题八核心：波形→傅氏级数（20分必考大题）+ 2026新考向周期信号过系统',
    examWeight: '809/837 必考 15–20 分大题',
    videoWatchTime: '约 1 小时 35 分钟',
    skipNote: '09 专题八 02:04–02:26（复杂变元逆构造）可跳过，但务必补看 02:27–02:31 例【8-17】（2026 809 压轴考点！）。',
    offlineTasks: [
      '纸上完整演算：2024 809 计算第2题（20分三角级数）+ 2025 809 计算第3题（20分）',
      '2024 837 计算第3题（指数傅里叶级数）+ 2021 837 计算第1题'
    ],
    stages: [
      {
        id: 'd6-s1',
        title: 'Step 1 · 傅里叶级数对称性、功率谱与周期信号过 LTI 系统',
        badge: 'video',
        videoFile: '09 专题八 周期信号的傅里叶级数傅里叶变换.mp4',
        timestamp: '00:10–00:45 & 00:52–01:24 & 01:34–01:58 & 02:27–02:31',
        durationHint: '看课 95 分钟 + 线下 3 道真题大题',
        quickWinNote: '速算绝招：单周期 FT 除以周期得 Fn = (1/T0)F0(jnω0)；偶对称 bn=0，奇对称 an=0，奇谐对称仅含奇次谐波；过系统各项乘 H(jnω0)。',
        questionIds: [
          'ss-c3-01',
          'ss-c3-15'
        ]
      }
    ]
  },
  {
    day: 7,
    title: 'Day 7 · 抽样定理与恢复 + 调制解调与希尔伯特',
    subtitle: '专题九 + 专题十：奈奎斯特速算（必考填空）+ 837 压轴调制解调/斩波大题',
    examWeight: '809 填空必考 / 837 压轴 20–25 分',
    videoWatchTime: '约 1 小时 55 分钟',
    skipNote: '10 专题九 01:58–02:46 与 11 专题十 00:52–01:48 & 02:22–02:47 可跳过，直击核心频谱搬移！',
    offlineTasks: [
      '2024 837 分析第1题（希尔伯特单边带 SSB）',
      '2023 837 画图题（15分）+ 分析第1题（25分斩波放大器）+ 2021 837 分析第1题'
    ],
    stages: [
      {
        id: 'd7-s1',
        title: 'Step 1 · 奈奎斯特频率与抽样恢复（速成 + 核心框图）',
        badge: 'quickwin',
        videoFile: '10 专题九 信号抽样与恢复.mp4',
        timestamp: '00:31:00–01:04:00 & 01:22:00–01:55:00',
        durationHint: '速成口诀 5 分钟 + 核心看课 60 分钟 + 刷 12 题',
        quickWinNote: '最高频 ωm 规律：相加取 max，相乘相加（n次方乘n），卷积取 min，f(at+b) 乘 |a|；奈奎斯特频率 fN = 2fm = ωm/π，Tmax = 1/fN。',
        questionIds: [
          'ss-c7-04',
          'ss-c7-01',
          'ss-c7-02',
          'ss-c7-06',
          'ss-c7-05',
          'ss-c7-08',
          'ss-c7-12',
          'ss-c7-07',
          'ss-c7-09',
          'ss-c7-10',
          'ss-c7-03',
          'ss-c7-11'
        ]
      },
      {
        id: 'd7-s2',
        title: 'Step 2 · AM / DSB / SSB 调制解调与希尔伯特变换',
        badge: 'video',
        videoFile: '11 专题十 调制与解调.mp4',
        timestamp: '00:04:00–00:42:00 & 01:49:00–02:15:00',
        durationHint: '看课 60 分钟 + 刷题与画频谱图',
        quickWinNote: '乘 cos(ω0t) = 频谱左右搬移 ±ω0 且幅度减半；希尔伯特 H(ω)=-j·sgn(ω)（正频乘 -j，负频乘 +j）。',
        questionIds: [
          'ss-c3-17',
          'ss-c3-31'
        ]
      }
    ]
  },
  {
    day: 8,
    title: 'Day 8 · 电路 s 域分析 + DTFT 与梳状滤波器',
    subtitle: '专题七 + 专题十一：837 常考 & 809 考纲预警回归的 RLC 换路电路 + DTFT 基础',
    examWeight: '837 高频 15–25 分 / 809 回归预警',
    videoWatchTime: '约 1 小时 40 分钟',
    skipNote: '08 专题七 01:30–02:04（运放/互感）与 02:40–02:58（状态方程）跳过；12 专题十一 00:52–01:49（全部 DSP 内容）整段跳过！',
    offlineTasks: [
      '2022 837 分析第1题（25分 RLC 换路）+ 分析第2题（无失真 RC 电路）',
      '2023 837 计算第2题（15分无失真 RC 电路）+ 2022 837 画图题（梳状滤波器）'
    ],
    stages: [
      {
        id: 'd8-s1',
        title: 'Step 1 · 节点电压法 + RLC 电路 s 域模型与换路全响应',
        badge: 'video',
        videoFile: '06 电路拓扑（00:28–00:55）+ 08 专题七（00:12–00:56）',
        timestamp: '第06节 00:28–00:55 & 第08节 00:12–00:56',
        durationHint: '看课 70 分钟 + 刷题 25 分钟',
        quickWinNote: '换路前稳态：电容开路求 uc(0-)，电感短路求 iL(0-)；s域模型：电容 1/(sC) 串 uc(0-)/s，电感 sL 串 -L·iL(0-)（注意方向！）。',
        questionIds: [
          'ss-c4-18',
          'ss-c7-22',
          'ss-c7-23'
        ]
      },
      {
        id: 'd8-s2',
        title: 'Step 2 · DTFT 基本性质与离散梳状滤波器',
        badge: 'video',
        videoFile: '12 专题十一（00:04–00:34）+ 07 专题六（00:54–01:07）',
        timestamp: '第12节 00:04–00:34 & 第07节 00:54–01:07',
        durationHint: '看课 40 分钟 + 刷题 15 分钟',
        quickWinNote: 'DTFT 以 2π 为周期，令 z=e^(jΩ) 即由 H(z) 得频响 H(e^(jΩ))；梳状滤波器 H(z)=1-z^(-N) 在单位圆上均匀分布 N 个零点。',
        questionIds: [
          'ss-c5-11',
          'ss-c5-02'
        ]
      }
    ]
  },
  {
    day: 9,
    title: 'Day 9 · 全真真题套卷串刷冲刺',
    subtitle: '严格限时串刷 2025 广工 809 & 2024 广工 837 已入库核心真题，检验速度与准确率',
    examWeight: '全真模考实战',
    videoWatchTime: '仅按错题时间戳精准回看',
    skipNote: '做完立刻用「仅看错题复盘」筛选器，只针对做错的题点击对应视频时间戳回看，绝不从头重看视频！',
    offlineTasks: [
      '上午 3 小时限时纸质模考：2025 广工 809 完整试卷（2025真题和答案.pdf）',
      '下午 3 小时限时纸质模考：2024 广工 837 完整试卷（2024年广工837真题.pdf）'
    ],
    stages: [
      {
        id: 'd9-s1',
        title: '模考 A 组 · 2025 广工 809 真题核心题串刷',
        badge: 'sprint',
        videoFile: '按各题对应专题精准回看',
        timestamp: '全真限时 · 建议 35 分钟完成',
        durationHint: '11 道 2025 809 真题',
        questionIds: [
          'ss-c1-18',
          'ss-c1-12',
          'ss-c2-13',
          'ss-c7-04',
          'ss-c3-09',
          'ss-c3-10',
          'ss-c3-11',
          'ss-c4-10',
          'ss-c4-11',
          'ss-c1-22',
          'ss-c4-12',
          'ss-c2-04',
          'ss-c5-07',
          'ss-c4-15',
          'ss-c5-05'
        ]
      },
      {
        id: 'd9-s2',
        title: '模考 B 组 · 2024 广工 837 真题核心题串刷',
        badge: 'sprint',
        videoFile: '按各题对应专题精准回看',
        timestamp: '全真限时 · 建议 25 分钟完成',
        durationHint: '9 道 2024 837 真题',
        questionIds: [
          'ss-c1-01',
          'ss-c1-05',
          'ss-c2-01',
          'ss-c3-01',
          'ss-c3-03',
          'ss-c3-02',
          'ss-c3-04',
          'ss-c3-05',
          'ss-c5-02'
        ]
      }
    ]
  },
  {
    day: 10,
    title: 'Day 10 · 考前押题保温与错题清零',
    subtitle: '2024 809 + 2023/2022 837 高频母题复盘 + 4 大证明题模板终极默写',
    examWeight: '考前最后一道防线',
    videoWatchTime: '0 分钟新课（全用来错题复盘）',
    skipNote: '今天绝不碰偏题怪题！把「错题本」清空、默写一遍三大变换公式卡与 4 大证明题模板，即可稳稳上考场。',
    offlineTasks: [
      '默写「三大变换保命公式卡」+ 二阶朱利判据 + 4 大证明题推导模板',
      '盖住答案重做 Day 1–Day 9 所有错题一遍'
    ],
    stages: [
      {
        id: 'd10-s1',
        title: '终极复盘 · 2024 809 & 2023/2022 837 高频母题保温',
        badge: 'review',
        videoFile: '回看错题对应时间戳',
        timestamp: '保温热身 · 30 分钟',
        durationHint: '14 道高价值高频母题',
        quickWinNote: '考前检查 4 大易错坑：① 正负号与 2π 系数；② ZT 收敛域方向（圆外因果/圆内反因果）；③ 0- 与 0+ 跳变；④ 终值定理先验极点位置！',
        questionIds: [
          'ss-c2-07',
          'ss-c4-08',
          'ss-c2-08',
          'ss-c3-14',
          'ss-c4-07',
          'ss-c1-20',
          'ss-c4-09',
          'ss-c2-15',
          'ss-c5-06',
          'ss-c4-13',
          'ss-c4-32',
          'ss-c3-31',
          'ss-c6-18',
          'ss-c7-26'
        ]
      }
    ]
  }
];

/**
 * Build a reverse lookup map: questionId -> primary Day & video timestamp metadata
 * (Uses the earliest teaching day 1..8 first so Day 9/10 sprint repeats keep their original lesson timestamp!)
 */
export const QUESTION_VIDEO_MAP: Record<string, QuestionVideoMeta> = (() => {
  const map: Record<string, QuestionVideoMeta> = {};
  for (const dayPlan of STUDY_PLAN_DAYS) {
    for (const stage of dayPlan.stages) {
      for (const qId of stage.questionIds) {
        if (!map[qId]) {
          map[qId] = {
            day: dayPlan.day,
            stageTitle: stage.title,
            videoFile: stage.videoFile || '参考对应专题强化课',
            timestamp: stage.timestamp || '综合复盘',
            isQuickWin: stage.badge === 'quickwin',
            quickWinTip: stage.quickWinNote
          };
        }
      }
    }
  }
  return map;
})();
