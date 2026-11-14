# -*- coding: utf-8 -*-
import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

# 1. 注册中文字体
FONT_NAME_BOLD = 'SimHei'
FONT_NAME_REGULAR = 'YaHei'
pdfmetrics.registerFont(TTFont('SimHei', 'C:/Windows/Fonts/simhei.ttf'))
pdfmetrics.registerFont(TTFont('YaHei', 'C:/Windows/Fonts/msyh.ttc'))

# 页眉页脚 Canvas 类
class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, total_pages):
        self.saveState()
        # 封面不绘制页眉页脚
        if self._pageNumber > 1:
            # 顶部页眉
            self.setFont('YaHei', 8.5)
            self.setFillColor(colors.HexColor('#64748b'))
            self.drawString(54, 800, "广东工业大学 809/837 信号与系统 · 核心高分专项指南")
            self.drawRightString(541, 800, "特征函数法（特征输入法）深度剖析与秒杀实战")
            self.setStrokeColor(colors.HexColor('#cbd5e1'))
            self.setLineWidth(0.6)
            self.line(54, 792, 541, 792)

            # 底部页脚
            self.line(54, 45, 541, 45)
            self.setFont('YaHei', 8.5)
            self.setFillColor(colors.HexColor('#64748b'))
            self.drawString(54, 32, "大观园 · 信号与系统考研辅导知识库")
            page_text = f"第 {self._pageNumber} 页 / 共 {total_pages} 页"
            self.drawRightString(541, 32, page_text)
        self.restoreState()

def create_pdf(output_path):
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # 自定义样式
    title_style = ParagraphStyle(
        'DocTitle',
        fontName=FONT_NAME_BOLD,
        fontSize=22,
        leading=28,
        textColor=colors.HexColor('#0f172a'),
        alignment=1, # 居中
        spaceAfter=10
    )

    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        fontName=FONT_NAME_BOLD,
        fontSize=13,
        leading=18,
        textColor=colors.HexColor('#2563eb'),
        alignment=1,
        spaceAfter=20
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        fontName=FONT_NAME_BOLD,
        fontSize=14,
        leading=20,
        textColor=colors.HexColor('#1e3a8a'),
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        fontName=FONT_NAME_BOLD,
        fontSize=11.5,
        leading=17,
        textColor=colors.HexColor('#0369a1'),
        spaceBefore=10,
        spaceAfter=5,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        fontName=FONT_NAME_REGULAR,
        fontSize=9.5,
        leading=15,
        textColor=colors.HexColor('#1e293b'),
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        fontName=FONT_NAME_REGULAR,
        fontSize=9.5,
        leading=15,
        textColor=colors.HexColor('#1e293b'),
        leftIndent=15,
        spaceAfter=4
    )

    formula_style = ParagraphStyle(
        'Formula_Custom',
        fontName=FONT_NAME_BOLD,
        fontSize=10,
        leading=16,
        textColor=colors.HexColor('#0f172a'),
        alignment=1, # 居中
        spaceBefore=4,
        spaceAfter=6
    )

    callout_style = ParagraphStyle(
        'Callout_Text',
        fontName=FONT_NAME_REGULAR,
        fontSize=9,
        leading=14.5,
        textColor=colors.HexColor('#334155')
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        fontName=FONT_NAME_BOLD,
        fontSize=9,
        leading=13,
        textColor=colors.white,
        alignment=1
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        fontName=FONT_NAME_REGULAR,
        fontSize=8.5,
        leading=12.5,
        textColor=colors.HexColor('#1e293b')
    )

    table_cell_center = ParagraphStyle(
        'TableCellCenter',
        fontName=FONT_NAME_REGULAR,
        fontSize=8.5,
        leading=12.5,
        textColor=colors.HexColor('#1e293b'),
        alignment=1
    )

    story = []

    # ==========================
    # 封面 / 标题区域
    # ==========================
    story.append(Spacer(1, 10))
    story.append(Paragraph("广东工业大学 809/837 信号与系统", title_style))
    story.append(Paragraph("核心高分专项指南 ——“特征函数法（特征输入法）”深度剖析与秒杀实战手册", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563eb'), spaceBefore=0, spaceAfter=15))

    # 考情核心提示 Callout 框
    tip_text = """<b>【核心结论与考情定位】：</b><br/>
广工信号与系统专业课（809/837）<b>不仅需要用到特征函数法（特征输入法），而且这是历年真题中出现频率极高、分值极重（近6年几乎每年均考查15~20分大题）、命题人极度青睐的提速得分“利器”！</b><br/>
在官方规划重点中明文列为：<b>“重点4 s域变换 (5) 特征输入法（23年大题）及 (9) 特征输入法与正弦稳态（必会）”</b>。熟练掌握本法可将传统拉氏展开15分钟的运算直接压缩到1分钟“秒杀”，彻底避免通分求根失误！"""
    tip_table = Table([[Paragraph(tip_text, callout_style)]], colWidths=[487])
    tip_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#eff6ff')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#bfdbfe')),
        ('PADDING', (0, 0), (-1, -1), 10),
        ('ROUNDEDCORNERS', [6, 6, 6, 6])
    ]))
    story.append(tip_table)
    story.append(Spacer(1, 14))

    # ==========================
    # 第一章：考情直击
    # ==========================
    story.append(Paragraph("一、考情直击：广工历年真题中的“特征函数法”分布", h1_style))
    story.append(Paragraph(
        "翻阅广东工业大学 2020~2025 年真题试卷结构，可以发现一个非常突出的命题规律：<b>“给定一个系统函数 H(s) 或微分方程，分别求在几种不同信号激励下的输出响应”</b>几乎每年必考！以下为近 6 年真题直接涉及特征输入法的考查分布统计：",
        body_style
    ))

    # 历年真题统计表格
    data_years = [
        [Paragraph("年份", table_header_style), Paragraph("题号与题型", table_header_style), Paragraph("真题考查形式与具体题目描述", table_header_style), Paragraph("分值", table_header_style)],
        [Paragraph("2021年", table_cell_center), Paragraph("大题第10题", table_cell_center), Paragraph("不同信号输入求对应响应：依次输入直流分量、实指数信号及正弦信号，求系统输出。", table_cell_style), Paragraph("15分", table_cell_center)],
        [Paragraph("2022年", table_cell_center), Paragraph("大题第7题", table_cell_center), Paragraph("不同信号输入经过系统求对应响应：输入为衰减指数与复指数信号，利用特征函数法快速求零状态特解。", table_cell_style), Paragraph("15分", table_cell_center)],
        [Paragraph("2023年", table_cell_center), Paragraph("填空第1题<br/>大题第4题", table_cell_center), Paragraph("<b>重点规划点名大题！</b>系统输入特征正弦信号与直流信号，要求利用频响特性 H(jω) 求解正弦稳态响应。", table_cell_style), Paragraph("20分", table_cell_center)],
        [Paragraph("2024年", table_cell_center), Paragraph("大题第5题<br/>大题第7题", table_cell_center), Paragraph("不同输入下的输出响应，以及周期方波信号经过系统后的谐波滤波与稳态响应求解。", table_cell_style), Paragraph("20分", table_cell_center)],
        [Paragraph("2025年", table_cell_center), Paragraph("大题第5题", table_cell_center), Paragraph("利用卷积性质与特征函数法，计算不同复指数和三角信号激励通过系统后的稳态输出。", table_cell_style), Paragraph("20分", table_cell_center)],
    ]
    t_years = Table(data_years, colWidths=[55, 75, 305, 52])
    t_years.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')]),
        ('PADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(t_years)
    story.append(Spacer(1, 14))

    # ==========================
    # 第二章：理论本源
    # ==========================
    story.append(Paragraph("二、理论本源：为什么称复指数信号为 LTI 系统的“特征函数”？", h1_style))
    story.append(Paragraph(
        "在高等代数（线性代数）中，如果一个线性算子 <i>A</i> 作用于非零向量 <i>x</i> 产生的结果仅仅是该向量的常数倍伸缩，即 <b>A x = λ x</b>，则称 <i>x</i> 为特征向量，λ 为特征值。<br/>"
        "在信号与系统中，线性时不变（LTI）系统的时域变换本质也是一个线性算子。<b>复指数信号 e<sup>st</sup>（连续）与 z<sup>k</sup>（离散）就是 LTI 系统天然的特征函数（Eigenfunctions），而系统函数 H(s) 或 H(z) 在对应特征频率点的值，就是它的特征值！</b>",
        body_style
    ))

    # 数学推导框
    proof_text = """<b>【连续时间系统的严格数学证明】：</b><br/>
设连续 LTI 系统的单位冲激响应为 h(t)。当输入为纯复指数信号 f(t) = e<sup>s<sub>0</sub>t</sup>（s<sub>0</sub> 为任意复常数）时，根据时域卷积积分：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;y(t) = h(t) * f(t) = ∫<sub>-∞</sub><sup>∞</sup> h(τ) f(t - τ) dτ = ∫<sub>-∞</sub><sup>∞</sup> h(τ) e<sup>s<sub>0</sub>(t - τ)</sup> dτ<br/>
将与积分变量无关的 e<sup>s<sub>0</sub>t</sup> 提至积分号外：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;y(t) = e<sup>s<sub>0</sub>t</sup> · [ ∫<sub>-∞</sub><sup>∞</sup> h(τ) e<sup>-s<sub>0</sub>τ</sup> dτ ]<br/>
括号中的积分正是拉普拉斯变换（双边）的定义式，即系统函数在 s = s<sub>0</sub> 处的值 <b>H(s<sub>0</sub>)</b>！<br/>
因此恒有：<b>y(t) = H(s<sub>0</sub>) · e<sup>s<sub>0</sub>t</sup></b>。<br/>
<b>【物理本质】：</b>系统输出波形的形状完全没有发生任何改变，仍然是原来的复指数函数 e<sup>s<sub>0</sub>t</sup>，仅仅在幅度和初相上被常数 H(s<sub>0</sub>) 进行了线性加权调制！"""
    proof_table = Table([[Paragraph(proof_text, callout_style)]], colWidths=[487])
    proof_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f1f5f9')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('PADDING', (0, 0), (-1, -1), 9),
        ('ROUNDEDCORNERS', [6, 6, 6, 6])
    ]))
    story.append(proof_table)
    story.append(Spacer(1, 14))

    # ==========================
    # 第三章：5 大秒杀模型与速查公式
    # ==========================
    story.append(Paragraph("三、核心武器库：广工考研 5 大典型特征输入模型与秒杀公式", h1_style))
    story.append(Paragraph("在广工真题大题中，题目通常会给出一组包含不同形态的激励信号。利用特征函数法，无需每次通分部分分式展开，直接套用下述 5 大模型：", body_style))

    # 5 大模型表格
    models_data = [
        [Paragraph("输入激励类型", table_header_style), Paragraph("典型时域表达式 f(t) / x[k]", table_header_style), Paragraph("对应特征根", table_header_style), Paragraph("输出稳态响应秒杀公式 y<sub>ss</sub>(t) / y<sub>ss</sub>[k]", table_header_style)],
        [
            Paragraph("<b>模型 1：直流激励</b>", table_cell_style),
            Paragraph("f(t) = A (常数直流)", table_cell_style),
            Paragraph("s = 0", table_cell_center),
            Paragraph("<b>y(t) = A · H(0)</b><br/>(直流增益直接乘以输入)", table_cell_style)
        ],
        [
            Paragraph("<b>模型 2：实指数激励</b>", table_cell_style),
            Paragraph("f(t) = A e<sup>-at</sup>", table_cell_style),
            Paragraph("s = -a", table_cell_center),
            Paragraph("<b>y(t) = A · H(-a) · e<sup>-at</sup></b><br/>(直接代入 s = -a 计算实数代数值)", table_cell_style)
        ],
        [
            Paragraph("<b>模型 3：正弦稳态激励</b><br/>(最最高频！)", table_cell_style),
            Paragraph("f(t) = A cos(ω<sub>0</sub>t + θ)", table_cell_style),
            Paragraph("s = jω<sub>0</sub>", table_cell_center),
            Paragraph("<b>y<sub>ss</sub>(t) = A |H(jω<sub>0</sub>)| cos(ω<sub>0</sub>t + θ + φ)</b><br/>其中 φ = ∠H(jω<sub>0</sub>)（幅频乘输入，相频加初相）", table_cell_style)
        ],
        [
            Paragraph("<b>模型 4：离散序列激励</b>", table_cell_style),
            Paragraph("x[k] = A cos(Ω<sub>0</sub>k + θ)<br/>或 x[k] = A · a<sup>k</sup>", table_cell_style),
            Paragraph("z = e<sup>jΩ<sub>0</sub></sup><br/>或 z = a", table_cell_center),
            Paragraph("<b>y<sub>ss</sub>[k] = A |H(e<sup>jΩ<sub>0</sub></sup>)| cos(Ω<sub>0</sub>k + θ + φ)</b><br/>或 y[k] = A · H(a) · a<sup>k</sup>", table_cell_style)
        ],
        [
            Paragraph("<b>模型 5：周期复合激励</b><br/>(方波/三角波)", table_cell_style),
            Paragraph("f(t) = ∑ F<sub>n</sub> e<sup>j n ω<sub>0</sub> t</sup><br/>(先展开为傅里叶级数)", table_cell_style),
            Paragraph("s<sub>n</sub> = j n ω<sub>0</sub>", table_cell_center),
            Paragraph("<b>y<sub>ss</sub>(t) = ∑ F<sub>n</sub> H(j n ω<sub>0</sub>) e<sup>j n ω<sub>0</sub> t</sup></b><br/>(每一阶谐波乘以对应频率的 H(j n ω<sub>0</sub>))", table_cell_style)
        ],
    ]
    t_models = Table(models_data, colWidths=[90, 115, 65, 217])
    t_models.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0369a1')),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f0f9ff')]),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_models)
    story.append(Spacer(1, 14))

    # ==========================
    # 第四章：广工真题经典大题实战还原
    # ==========================
    story.append(PageBreak()) # 另起一页排版真题
    story.append(Paragraph("四、广工历年典型大题真题实战演练与标准答题模板", h1_style))
    story.append(Paragraph("以下两道大题均严格脱胎于广工 809/837 历年真题（满分 20 分），请务必仔细体会特征函数法带来的极速解题体验与得分要点：", body_style))

    # 例题 1 标题
    story.append(Paragraph("【典型真题大题 1】（广工 2023 年 837 真题第 4 题原型，分值 20 分）", h2_style))
    q1_stem = """已知某连续 LTI 系统的微分方程为：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<b>y''(t) + 3y'(t) + 2y(t) = f'(t) + 3f(t)</b><br/>
(1) 求该系统的系统函数 H(s)，分析系统的因果稳定性，并画出其零极点分布图；（6分）<br/>
(2) 当系统在以下不同激励作用下时，分别求系统的响应（或稳态响应）：（14分）<br/>
&nbsp;&nbsp;&nbsp;&nbsp;① f<sub>1</sub>(t) = 4 （直流激励）；<br/>
&nbsp;&nbsp;&nbsp;&nbsp;② f<sub>2</sub>(t) = 2 e<sup>-3t</sup> （实指数激励）；<br/>
&nbsp;&nbsp;&nbsp;&nbsp;③ f<sub>3</sub>(t) = 10 cos(2t + π/6) （正弦稳态激励）。"""
    story.append(Paragraph(q1_stem, body_style))
    story.append(Spacer(1, 4))

    q1_sol = """<b>【规范标准解答】：</b><br/>
<b>解：(1) 求系统函数 H(s) 与稳定性分析</b><br/>
对微分方程两边取拉普拉斯变换（设初始状态为零）：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;s<sup>2</sup> Y(s) + 3s Y(s) + 2 Y(s) = s F(s) + 3 F(s)<br/>
&nbsp;&nbsp;&nbsp;&nbsp;(s<sup>2</sup> + 3s + 2) Y(s) = (s + 3) F(s)<br/>
所以系统传递函数为：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<b>H(s) = (s + 3) / (s<sup>2</sup> + 3s + 2) = (s + 3) / [(s + 1)(s + 2)]</b><br/>
- 系统的零点为：z = -3；<br/>
- 系统的极点为：p<sub>1</sub> = -1，p<sub>2</sub> = -2。<br/>
<b>因果稳定性分析：</b>因为两个极点均严格位于 s 平面的左半开平面（Re(p) &lt; 0），所以该因果系统是渐近稳定的。（此步必写，否则后续正弦稳态不得分！）<br/>
<br/>
<b>(2) 利用【特征函数法】极速求解各激励下的响应：</b><br/>
<b>① 对于直流激励 f<sub>1</sub>(t) = 4：</b><br/>
直流信号对应特征根 s<sub>0</sub> = 0。系统的直流增益为：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;H(0) = (0 + 3) / (0 + 2) = 3/2 = 1.5<br/>
根据特征输入法：y<sub>1</sub>(t) = 4 · H(0) = 4 × 1.5 = <b>6</b>。<br/>
<br/>
<b>② 对于实指数激励 f<sub>2</sub>(t) = 2 e<sup>-3t</sup>：</b><br/>
对应特征根 s<sub>0</sub> = -3。此时：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;H(-3) = (-3 + 3) / [(-3 + 1)(-3 + 2)] = 0 / [(-2)(-1)] = 0<br/>
（因为 s = -3 恰好是系统的传输零点！系统对该频率的指数信号产生完全吸收陷波阻断！）<br/>
根据特征输入法：y<sub>2</sub>(t) = 2 · H(-3) · e<sup>-3t</sup> = 2 × 0 = <b>0</b>。<br/>
<br/>
<b>③ 对于正弦激励 f<sub>3</sub>(t) = 10 cos(2t + π/6)：</b><br/>
正弦角频率 ω<sub>0</sub> = 2 rad/s，对应特征根 s<sub>0</sub> = j2。计算频率响应 H(j2)：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;H(j2) = (j2 + 3) / [(j2)<sup>2</sup> + 3(j2) + 2] = (3 + j2) / (-4 + j6 + 2) = (3 + j2) / (-2 + j6) = (3 + j2) / [2(-1 + j3)]<br/>
- 计算幅频特性 |H(j2)|：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;|H(j2)| = √(3<sup>2</sup> + 2<sup>2</sup>) / √( (-2)<sup>2</sup> + 6<sup>2</sup> ) = √13 / √40 = √(13/40) ≈ 0.570<br/>
- 计算相频特性 ∠H(j2)：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;∠(3 + j2) = arctan(2/3) ≈ 33.69°<br/>
&nbsp;&nbsp;&nbsp;&nbsp;∠(-2 + j6) = 180° - arctan(6/2) = 180° - 71.57° = 108.43°<br/>
&nbsp;&nbsp;&nbsp;&nbsp;φ = ∠H(j2) = 33.69° - 108.43° = -74.74°<br/>
根据正弦稳态公式：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;y<sub>ss3</sub>(t) = 10 |H(j2)| cos(2t + π/6 + φ)<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<b>y<sub>ss3</sub>(t) = √(130) cos(2t + 30° - 74.74°) = √(130) cos(2t - 44.74°)</b>。"""

    q1_table = Table([[Paragraph(q1_sol, callout_style)]], colWidths=[487])
    q1_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#94a3b8')),
        ('PADDING', (0, 0), (-1, -1), 9),
        ('ROUNDEDCORNERS', [6, 6, 6, 6])
    ]))
    story.append(q1_table)
    story.append(Spacer(1, 14))

    # 例题 2 标题（周期激励结合特征法）
    story.append(Paragraph("【典型真题大题 2】（广工 2024 年 809 真题第 7 题原型：周期信号激励与谐波滤波）", h2_style))
    q2_stem = """已知某稳定的一阶低通滤波系统，其冲激响应为 h(t) = 10 e<sup>-10t</sup> u(t)。现输入一个周期为 T = 2π 秒的对称方波信号 f(t)，其傅里叶级数展开式为：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;f(t) = (4/π) [ sin(t) + (1/3)sin(3t) + (1/5)sin(5t) + ... ]<br/>
(1) 求该系统的频率响应 H(jω)；（5分）<br/>
(2) 利用特征函数法与线性叠加定理，求解系统对基波分量 f<sub>基</sub>(t) = (4/π)sin(t) 的稳态输出 y<sub>1</sub>(t)；（8分）<br/>
(3) 分析当谐波次数 n 越来越高时，高次谐波输出幅度的衰减规律。（7分）"""
    story.append(Paragraph(q2_stem, body_style))
    story.append(Spacer(1, 4))

    q2_sol = """<b>【规范标准解答】：</b><br/>
<b>解：(1) 求系统频率响应 H(jω)</b><br/>
对 h(t) = 10 e<sup>-10t</sup> u(t) 取傅里叶变换：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<b>H(jω) = 10 / (10 + jω)</b><br/>
- 系统的幅频特性为：|H(jω)| = 10 / √(100 + ω<sup>2</sup>)；<br/>
- 系统的相频特性为：θ(ω) = -arctan(ω/10)。<br/>
<br/>
<b>(2) 求基波分量的稳态响应 y<sub>1</sub>(t)</b><br/>
基波信号为正弦信号，角频率 ω<sub>1</sub> = 1 rad/s，初相为 0°。<br/>
根据特征函数法：<br/>
- 幅度增益：|H(j1)| = 10 / √(100 + 1<sup>2</sup>) = 10 / √101 ≈ 0.995；<br/>
- 相位延迟：θ(1) = -arctan(1/10) = -arctan(0.1) ≈ -5.71°；<br/>
因此基波分量的稳态输出为：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<b>y<sub>1</sub>(t) = (4/π) · |H(j1)| · sin(t + θ(1)) = (40 / (π√101)) sin(t - 5.71°)</b>。<br/>
<br/>
<b>(3) 高次谐波衰减规律分析</b><br/>
对于第 n 次奇次谐波，角频率为 ω<sub>n</sub> = n，输入幅度为 A<sub>n</sub> = 4 / (nπ)。<br/>
经系统滤波后的输出谐波幅度为：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;B<sub>n</sub> = A<sub>n</sub> · |H(jn)| = (4 / (nπ)) · [10 / √(100 + n<sup>2</sup>)]<br/>
当 n 很大时（n &gt;&gt; 10），√(100 + n<sup>2</sup>) ≈ n，此时谐波幅度满足：<br/>
&nbsp;&nbsp;&nbsp;&nbsp;<b>B<sub>n</sub> ≈ 40 / (π n<sup>2</sup>) ∝ 1/n<sup>2</sup></b><br/>
因此高次谐波幅度以 <b>1/n<sup>2</sup>（每十倍频程衰减 40 dB）</b>的速度急剧衰减，高频分量被低通滤波器完全滤除，系统输出呈现光滑平缓的连续周期振荡。"""
    q2_table = Table([[Paragraph(q2_sol, callout_style)]], colWidths=[487])
    q2_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#94a3b8')),
        ('PADDING', (0, 0), (-1, -1), 9),
        ('ROUNDEDCORNERS', [6, 6, 6, 6])
    ]))
    story.append(q2_table)
    story.append(Spacer(1, 14))

    # ==========================
    # 第五章：三大致命扣分陷阱
    # ==========================
    story.append(Paragraph("五、避坑指南：广工阅卷三大致命“扣分陷阱”", h1_style))
    story.append(Paragraph("特征函数法虽然计算极快，但在广工真题阅卷中，如果忽略了以下三个关键前提，会导致整道大题直接被判 0 分：", body_style))

    traps_data = [
        [Paragraph("陷阱类别", table_header_style), Paragraph("典型命题陷阱特征", table_header_style), Paragraph("后果与正确规避防范策略", table_header_style)],
        [
            Paragraph("<b>陷阱 1：<br/>忽视稳定性前提</b>", table_cell_style),
            Paragraph("题目给出 H(s) = 1/(s - 2)，输入 f(t) = cos(2t)，问稳态响应。", table_cell_style),
            Paragraph("<b>【致命错误】：</b>直接代入 s = j2 算得幅相输出！<br/><b>【正解】：</b>该系统极点 p = +2 在右半平面，系统<b>不稳定</b>！时域响应包含发散项 e<sup>2t</sup>，<b>根本不存在稳态响应</b>！答题必须先判断因果稳定性，否则全扣。", table_cell_style)
        ],
        [
            Paragraph("<b>陷阱 2：<br/>共振重根极点陷阱</b>", table_cell_style),
            Paragraph("系统极点为 p = -2，但输入激励为 f(t) = e<sup>-2t</sup> u(t)。", table_cell_style),
            Paragraph("<b>【致命错误】：</b>直接令 s = -2 代入 H(s)，导致分母为 0（H(-2) → ∞）！<br/><b>【正解】：</b>输入特征根恰好等于系统极点，发生<b>共振重根</b>！此时特征解形式变为 <b>P t e<sup>-2t</sup></b>，必须用微分方程特解法重新确定系数 P。", table_cell_style)
        ],
        [
            Paragraph("<b>陷阱 3：<br/>混淆全响应与稳态</b>", table_cell_style),
            Paragraph("输入激励为 f(t) = cos(ω<sub>0</sub>t) <b>u(t)</b>（带阶跃有始信号）。", table_cell_style),
            Paragraph("<b>【概念区分】：</b>特征输入法 y<sub>ss</sub>(t) 求出的是<b>强迫分量（稳态分量）</b>！如果题目问“全响应”且未说明求稳态，全响应还需加上由极点决定的自由衰减瞬态分量 y<sub>tr</sub>(t)。", table_cell_style)
        ],
    ]
    t_traps = Table(traps_data, colWidths=[90, 160, 237])
    t_traps.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#b91c1c')),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#fef2f2')]),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_traps)
    story.append(Spacer(1, 14))

    # ==========================
    # 第六章：考前自测冲刺题
    # ==========================
    story.append(Paragraph("六、考前自测：全真模拟冲刺题（附自测评分）", h1_style))
    self_test = """<b>【全真模拟自测试题】：</b><br/>
设因果离散 LTI 系统的系统函数为：<b>H(z) = (z + 1) / (z<sup>2</sup> - 0.7z + 0.1)</b>。<br/>
(1) 判定该离散系统的稳定性；<br/>
(2) 当输入为正弦序列 x[k] = 2 cos( (π/2)k ) 时，利用离散特征函数法求稳态响应 y<sub>ss</sub>[k]；<br/>
(3) 当输入为恒定序列 x[k] = 5 时，求其稳态响应。<br/>
<br/>
<b>【快速答案】：</b><br/>
(1) 极点为 z<sub>1</sub> = 0.5, z<sub>2</sub> = 0.2，均在单位圆内，系统因果稳定；<br/>
(2) 令 z = e<sup>jπ/2</sup> = j，代入 H(j) = (1 + j) / (-1 - 0.7j + 0.1) = (1 + j) / (-0.9 - 0.7j)，模长 |H(j)| = √2 / √1.30 ≈ 1.240，稳态响应 y<sub>ss</sub>[k] = 2.48 cos((π/2)k + φ)；<br/>
(3) 令 z = 1，H(1) = 2 / 0.4 = 5，输出响应为 y = 5 × 5 = 25。"""
    test_table = Table([[Paragraph(self_test, callout_style)]], colWidths=[487])
    test_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#ecfdf5')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#a7f3d0')),
        ('PADDING', (0, 0), (-1, -1), 9),
        ('ROUNDEDCORNERS', [6, 6, 6, 6])
    ]))
    story.append(test_table)

    # 构建生成 PDF
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"PDF generated successfully at: {output_path}")

if __name__ == '__main__':
    target_path = r"e:\专业课大观园\广东工业大学809信号与系统_特征函数法深度剖析与秒杀实战手册.pdf"
    create_pdf(target_path)
