const fs = require('fs');
const esbuild = require('esbuild');
const katex = require('katex');

const res = esbuild.buildSync({
  entryPoints: ['src/data/signalsQuestions.ts'],
  bundle: true,
  format: 'cjs',
  write: false,
});

const code = res.outputFiles[0].text;
const mod = { exports: {} };
const fn = new Function('module', 'exports', 'require', code);
fn(mod, mod.exports, require);

const questions = mod.exports.signalsAndSystemsQuestions;
console.log('Successfully loaded questions:', questions.length);

let totalMathBlocks = 0;
let errors = [];
let controlCharIssues = [];
let oddDollarIssues = [];
let orphanedLatex = [];

function checkText(text, qId, field) {
  if (!text) return;

  // Check odd dollar count
  // Replace escaped \$ first if any
  const cleaned = text.replace(/\\\$/g, '');
  const dollarCount = (cleaned.match(/\$/g) || []).length;
  if (dollarCount % 2 !== 0) {
    oddDollarIssues.push({
      qId,
      field,
      count: dollarCount,
      text: text.substring(0, 100)
    });
  }

  // Check for control characters
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127) {
      controlCharIssues.push({
        qId,
        field,
        code,
        char: JSON.stringify(text[i]),
        context: text.substring(Math.max(0, i - 15), Math.min(text.length, i + 15))
      });
    }
  }

  // Check block math $$ ... $$
  const blockRegex = /\$\$([\s\S]*?)\$\$/g;
  let textWithoutMath = text.replace(blockRegex, (match, math) => {
    totalMathBlocks++;
    try {
      katex.renderToString(math.trim(), { displayMode: true, throwOnError: true });
    } catch (err) {
      errors.push({
        qId,
        field,
        type: 'block',
        math,
        error: err.message
      });
    }
    return ' ';
  });

  // Check inline math $ ... $
  const inlineRegex = /\$([^\$\n]+?)\$/g;
  textWithoutMath = textWithoutMath.replace(inlineRegex, (match, math) => {
    totalMathBlocks++;
    try {
      katex.renderToString(math.trim(), { displayMode: false, throwOnError: true });
    } catch (err) {
      errors.push({
        qId,
        field,
        type: 'inline',
        math,
        error: err.message
      });
    }
    return ' ';
  });

  // Now inspect textWithoutMath: are there orphaned LaTeX commands like \frac, \omega, \delta outside $...$?
  const orphanedMatch = textWithoutMath.match(/\\[a-zA-Z]{2,}/g);
  if (orphanedMatch) {
    orphanedLatex.push({
      qId,
      field,
      commands: orphanedMatch,
      sample: textWithoutMath.substring(0, 80)
    });
  }
}

questions.forEach(q => {
  checkText(q.stem, q.id, 'stem');
  if (q.options) {
    q.options.forEach((opt, idx) => {
      checkText(opt.text, q.id, 'option_' + (opt.key || idx));
    });
  }
  checkText(q.analysis, q.id, 'analysis');
  if (q.hints) {
    q.hints.forEach((h, idx) => checkText(h, q.id, 'hint_' + idx));
  }
  if (q.subQuestions) {
    q.subQuestions.forEach((sq, sidx) => {
      checkText(sq.title || sq.stem, q.id, 'subQ_' + sidx + '_title');
      if (sq.options) {
        sq.options.forEach((sopt, soidx) => {
          checkText(sopt.text, q.id, 'subQ_' + sidx + '_opt_' + soidx);
        });
      }
      checkText(sq.analysis, q.id, 'subQ_' + sidx + '_analysis');
    });
  }
});

console.log('Total Math expressions checked:', totalMathBlocks);
console.log('Total KaTeX render errors:', errors.length);
console.log('Total control character issues:', controlCharIssues.length);
console.log('Total odd dollar count issues:', oddDollarIssues.length);
console.log('Total orphaned LaTeX commands outside $:', orphanedLatex.length);

if (oddDollarIssues.length > 0) {
  console.log('\n--- Odd dollar issues ---');
  oddDollarIssues.forEach(item => {
    console.log(`[Q: ${item.qId} in ${item.field}] count: ${item.count}, sample: ${item.text}`);
  });
}

if (orphanedLatex.length > 0) {
  console.log('\n--- Orphaned LaTeX commands ---');
  orphanedLatex.forEach(item => {
    console.log(`[Q: ${item.qId} in ${item.field}] commands: ${item.commands.join(', ')}`);
  });
}
