/*
 * Refactoring UI Constraint Brief (Workflow B):
 * - Design System: Tailwind v3, existing slate neutral ramp + blue primary + emerald/amber/rose semantic accents, dark/light mode.
 * - Content Ranking:
 *   1. Primary: Active Day N ordered learning stages, exact video filename + timestamp badges, and ordered question list.
 *   2. Secondary: Day 1–Day 10 navigation rail with live completion progress, quick-win formula callout, skip/offline notes.
 *   3. Tertiary: Review filter pills (全部/未做/错题复盘/收藏), source tags, copy-timestamp utility.
 * - Action Hierarchy: One primary CTA ("按顺序开刷本日题目"); secondary per-question "刷题/复盘" action; tertiary filter & copy actions.
 */
import React, { useState, useMemo } from 'react';
import { Question, UserQuestionProgress } from '../types';
import { STUDY_PLAN_DAYS, QUESTION_VIDEO_MAP, StudyDayPlan } from '../data/studyPlanData';
import { getReviewPriority } from '../utils/reviewPriority';
import { MathRenderer } from './MathRenderer';
import {
  Play,
  Clock,
  CheckCircle2,
  XCircle,
  Circle,
  Zap,
  Film,
  Copy,
  Check,
  AlertTriangle,
  BookOpen,
  Star,
  Filter,
  ChevronRight,
  SkipForward,
  FileText,
  Sparkles,
  RotateCcw,
  ArrowUpDown
} from 'lucide-react';

interface StudyPlanViewProps {
  questions: Question[];
  progress: Record<string, UserQuestionProgress>;
  onStartDayPractice: (questionIds: string[], startQuestionId?: string, planLabel?: string, asRetest?: boolean) => void;
}

type ReviewFilter = 'all' | 'todo' | 'wrong' | 'favorite';

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({
  questions,
  progress,
  onStartDayPractice
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    const saved = localStorage.getItem('daguan_plan_day_v1');
    const parsed = saved ? parseInt(saved, 10) : 1;
    return parsed >= 1 && parsed <= 10 ? parsed : 1;
  });
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [sortByPriority, setSortByPriority] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    setFilter('all');
    localStorage.setItem('daguan_plan_day_v1', String(day));
  };

  // Fast O(1) lookup for questions
  const questionMap = useMemo(() => {
    const map: Record<string, Question> = {};
    questions.forEach(q => {
      map[q.id] = q;
    });
    return map;
  }, [questions]);

  // Compute per-day stats
  const dayStats = useMemo(() => {
    return STUDY_PLAN_DAYS.map(d => {
      const ids = d.stages.flatMap(s => s.questionIds).filter(id => !!questionMap[id]);
      const uniqueIds = Array.from(new Set(ids));
      let answered = 0;
      let correct = 0;
      let wrong = 0;
      uniqueIds.forEach(id => {
        const p = progress[id];
        if (p?.answered) {
          answered++;
          if (p.isCorrect) correct++;
          else if (!p.isMastered) wrong++;
        }
      });
      return {
        day: d.day,
        total: uniqueIds.length,
        answered,
        correct,
        wrong,
        percent: uniqueIds.length > 0 ? Math.round((answered / uniqueIds.length) * 100) : 0
      };
    });
  }, [questionMap, progress]);

  // Overall unique questions in the 10-day plan
  const overallStats = useMemo(() => {
    const allIds = Array.from(
      new Set(
        STUDY_PLAN_DAYS.flatMap(d => d.stages.flatMap(s => s.questionIds)).filter(id => !!questionMap[id])
      )
    );
    const answered = allIds.filter(id => progress[id]?.answered).length;
    const wrong = allIds.filter(id => progress[id]?.answered && progress[id]?.isCorrect === false && !progress[id]?.isMastered).length;
    return {
      total: allIds.length,
      answered,
      wrong,
      percent: allIds.length > 0 ? Math.round((answered / allIds.length) * 100) : 0
    };
  }, [questionMap, progress]);

  const currentPlan: StudyDayPlan = useMemo(
    () => STUDY_PLAN_DAYS.find(d => d.day === selectedDay) || STUDY_PLAN_DAYS[0],
    [selectedDay]
  );

  const currentDayAllIds = useMemo(() => {
    return currentPlan.stages
      .flatMap(s => s.questionIds)
      .filter(id => !!questionMap[id]);
  }, [currentPlan, questionMap]);

  const currentDayStat = dayStats.find(s => s.day === selectedDay) || {
    total: 0,
    answered: 0,
    correct: 0,
    wrong: 0,
    percent: 0
  };

  // Next uncompleted question for one-click start
  const nextTodoId = useMemo(() => {
    const found = currentDayAllIds.find(id => !progress[id]?.answered);
    return found || currentDayAllIds[0];
  }, [currentDayAllIds, progress]);

  const handleCopyTimestamp = (key: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const matchesFilter = (qId: string): boolean => {
    const p = progress[qId];
    if (filter === 'todo') return !p?.answered;
    if (filter === 'wrong') return Boolean(p?.answered && p?.isCorrect === false && !p?.isMastered);
    if (filter === 'favorite') return Boolean(p?.isFavorite);
    return true;
  };

  const toggleTip = (stageId: string) => {
    setExpandedTips(prev => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top Overview Banner */}
      <div className="mb-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
                <Sparkles className="w-3.5 h-3.5" />
                广工 809 & 837 双科覆盖
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Film className="w-3.5 h-3.5" />
                配套 12 节强化课精确时间戳 · 复盘直达
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              10 天强化攻坚 · 配套视频刷题与复盘路线
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              按 Day 1 – Day 10 科学排布做题顺序：每道题均标注对应强化课视频与精确时间戳，做错时可一键筛选并直达原视频段落复盘。
            </p>
          </div>

          {/* Overall Progress Summary */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">总攻坚进度</div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 dark:text-white">{overallStats.answered}</span>
                <span className="text-xs text-slate-500">/ {overallStats.total} 题 ({overallStats.percent}%)</span>
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">待复盘错题</div>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className={`text-xl font-bold ${overallStats.wrong > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {overallStats.wrong}
                </span>
                <span className="text-xs text-slate-500">题</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Layout: Left Day1-10 Rail + Right Active Day Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Rail: Day 1 - Day 10 Selector */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
            <div className="px-2.5 py-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                10 天学习日程
              </span>
              <span className="text-xs font-medium text-slate-400">点击切换</span>
            </div>

            <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {STUDY_PLAN_DAYS.map(d => {
                const stat = dayStats.find(s => s.day === d.day)!;
                const isActive = d.day === selectedDay;
                const isDone = stat.total > 0 && stat.answered === stat.total;

                return (
                  <button
                    key={d.day}
                    onClick={() => handleSelectDay(d.day)}
                    className={`shrink-0 w-44 lg:w-full text-left px-3 py-2.5 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700/80 shadow-xs'
                        : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${isActive ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'}`}>
                        Day {d.day}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {stat.wrong > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300">
                            {stat.wrong}错
                          </span>
                        )}
                        <span className={`text-[11px] font-medium ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {stat.answered}/{stat.total}
                        </span>
                      </div>
                    </div>

                    <div className={`mt-1 text-xs font-medium truncate ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                      {d.title.replace(/^Day \d+\s*·\s*/, '')}
                    </div>

                    {/* Mini progress bar */}
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDone ? 'bg-emerald-500' : isActive ? 'bg-blue-600' : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                        style={{ width: `${stat.percent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Main Panel: Selected Day Detail */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* Active Day Header Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-600 text-white">
                    DAY {currentPlan.day}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                    {currentPlan.examWeight}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    视频时长：{currentPlan.videoWatchTime}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {currentPlan.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {currentPlan.subtitle}
                </p>
              </div>

              {/* Single Primary CTA */}
              <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
                <button
                  onClick={() =>
                    onStartDayPractice(
                      currentDayAllIds,
                      nextTodoId,
                      `Day ${currentPlan.day} 强化攻坚`
                    )
                  }
                  disabled={currentDayAllIds.length === 0}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm shadow-blue-600/25 transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {currentDayStat.answered === 0
                      ? `按顺序开刷 Day ${currentPlan.day}`
                      : currentDayStat.answered < currentDayStat.total
                      ? `继续刷 Day ${currentPlan.day} (${currentDayStat.answered}/${currentDayStat.total})`
                      : `二刷复盘 Day ${currentPlan.day}`}
                  </span>
                </button>
                <span className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-right">
                  刷题工作台会自动显示每题的复盘时间戳
                </span>
              </div>
            </div>

            {/* Skip Note & Offline Paper Tasks */}
            {(currentPlan.skipNote || (currentPlan.offlineTasks && currentPlan.offlineTasks.length > 0)) && (
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentPlan.skipNote && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5 flex gap-2.5">
                    <SkipForward className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <div className="font-semibold text-slate-700 dark:text-slate-200 mb-0.5">视频避坑跳过提示</div>
                      <p className="text-slate-600 dark:text-slate-400">{currentPlan.skipNote}</p>
                    </div>
                  </div>
                )}

                {currentPlan.offlineTasks && currentPlan.offlineTasks.length > 0 && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5 flex gap-2.5">
                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <div className="font-semibold text-slate-700 dark:text-slate-200 mb-0.5">配套线下纸质大题/画图</div>
                      <ul className="space-y-0.5 text-slate-600 dark:text-slate-400 list-disc list-inside">
                        {currentPlan.offlineTasks.map((task, idx) => (
                          <li key={idx}>{task}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Filter Bar for Review */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>题目复盘筛选：</span>
              </div>
              <button
                onClick={() => setSortByPriority(s => !s)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                  sortByPriority
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="按历史错题次数与正确率自动将最需要复盘的题排到最前"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>{sortByPriority ? '已按复盘优先级排序 (P0优先)' : '按复盘优先级排序'}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `全部 (${currentDayStat.total})` },
                  { id: 'todo', label: `未做 (${Math.max(0, currentDayStat.total - currentDayStat.answered)})` },
                  { id: 'wrong', label: `仅看错题复盘 (${currentDayStat.wrong})` },
                  { id: 'favorite', label: '已收藏' }
                ] as { id: ReviewFilter; label: string }[]
              ).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stages & Ordered Questions */}
          <div className="space-y-6">
            {(() => {
              let runningOrder = 0;
              return currentPlan.stages.map(stage => {
                const validIds = stage.questionIds.filter(id => !!questionMap[id]);
                const startOrder = runningOrder;
                runningOrder += validIds.length;

                const visibleEntries = validIds
                  .map((id, idx) => ({
                    id,
                    orderNum: startOrder + idx + 1,
                    q: questionMap[id],
                    priority: getReviewPriority(progress[id])
                  }))
                  .filter(item => matchesFilter(item.id));

                if (sortByPriority) {
                  visibleEntries.sort((a, b) => b.priority.score - a.priority.score);
                }

                const isTipOpen = expandedTips[stage.id] ?? (stage.badge === 'quickwin');
                const copyText = `${stage.videoFile || ''} ${stage.timestamp || ''}`.trim();

                return (
                  <div
                    key={stage.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"
                  >
                    {/* Stage Header */}
                    <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/40">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {stage.badge === 'quickwin' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                                <Zap className="w-3 h-3" />
                                免看课速成
                              </span>
                            ) : stage.badge === 'sprint' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                                <AlertTriangle className="w-3 h-3" />
                                全真串刷
                              </span>
                            ) : stage.badge === 'review' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
                                <RotateCcw className="w-3 h-3" />
                                考前复盘
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
                                <Film className="w-3 h-3" />
                                配套强化课
                              </span>
                            )}
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {stage.durationHint}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {stage.title}
                          </h3>
                        </div>

                        {/* Video Timestamp Pill */}
                        {stage.videoFile && (
                          <div className="flex items-center gap-2 self-start md:self-center">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
                              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                              <div className="leading-tight">
                                <div className="font-semibold text-slate-800 dark:text-slate-200">
                                  {stage.videoFile}
                                </div>
                                <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-semibold">
                                  {stage.timestamp}
                                </div>
                              </div>
                              <button
                                onClick={() => handleCopyTimestamp(stage.id, copyText)}
                                title="复制视频名与时间戳"
                                className="ml-1 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              >
                                {copiedKey === stage.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quick-Win Formula Tip (Toggleable) */}
                      {stage.quickWinNote && (
                        <div className="mt-3">
                          <button
                            onClick={() => toggleTip(stage.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{isTipOpen ? '收起本节保命口诀' : '展开本节保命口诀/公式'}</span>
                          </button>
                          {isTipOpen && (
                            <div className="mt-2 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                              {stage.quickWinNote}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Ordered Questions List */}
                    {visibleEntries.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        当前筛选条件下本阶段暂无题目。
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {visibleEntries.map(({ id, orderNum, q, priority }) => {
                          const p = progress[id];
                          const isDone = Boolean(p?.answered);
                          const isWrong = Boolean(p?.answered && p?.isCorrect === false && !p?.isMastered);
                          const isCorrect = Boolean(p?.answered && (p?.isCorrect || p?.isMastered));
                          const isFav = Boolean(p?.isFavorite);
                          const meta = QUESTION_VIDEO_MAP[id];

                          return (
                            <div
                              key={`${stage.id}-${id}`}
                              className="p-4 sm:px-5 hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                            >
                              {/* Order Number + Status */}
                              <div className="flex items-center gap-2.5 shrink-0">
                                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center">
                                  {orderNum}
                                </span>
                                {isWrong ? (
                                  <span title="做错 · 待按时间戳复盘">
                                    <XCircle className="w-4 h-4 text-rose-500" />
                                  </span>
                                ) : isCorrect ? (
                                  <span title="已做对/已掌握">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  </span>
                                ) : (
                                  <span title="未作答">
                                    <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                                  </span>
                                )}
                              </div>

                              {/* Question Info */}
                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                                    {q.section || q.chapter}
                                  </span>
                                  {q.source && (
                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                      {q.source}
                                    </span>
                                  )}
                                  {isFav && (
                                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                  )}
                                </div>

                                {/* Rendered Stem Preview */}
                                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                                  <MathRenderer content={q.stem} />
                                </div>

                                {/* Per-Question Video Timestamp Tag (Especially helpful in Day 9/10 Sprint & Wrong Review!) */}
                                  {meta && (
                                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-900/60">
                                      <Clock className="w-3 h-3" />
                                      <span>复盘定位：{meta.videoFile}</span>
                                      <span className="font-mono font-bold">· {meta.timestamp}</span>
                                    </span>
                                    {priority.answerCount > 0 && (
                                      <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                                          priority.level === 'P0'
                                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
                                            : priority.level === 'P1'
                                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                                        }`}
                                      >
                                        <span>{priority.label}</span>
                                        <span>· 错{priority.wrongCount}/总{priority.answerCount}次 ({priority.accuracy}%)</span>
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Action Button */}
                              <div className="shrink-0 self-end sm:self-center">
                                <button
                                  onClick={() =>
                                    onStartDayPractice(
                                      isWrong ? [id] : currentDayAllIds,
                                      id,
                                      `Day ${currentPlan.day} 强化攻坚`,
                                      isWrong
                                    )
                                  }
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    isWrong
                                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600'
                                  }`}
                                >
                                  <span>{isWrong ? '复盘重做' : isDone ? '回顾' : '去刷题'}</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </section>
      </div>
    </div>
  );
};
