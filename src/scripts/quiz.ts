// Nothing is saved or sent: the score lives only while the page is open.
import { level } from '../lib/quiz';

const root = document.getElementById('quiz')!;
const msg = JSON.parse(root.dataset.messages!) as Record<string, string> & { levels: string[] };
const questions = [...root.querySelectorAll<HTMLElement>('.quiz-question')];
const progress = document.getElementById('quiz-progress') as HTMLProgressElement;
const score = document.getElementById('quiz-score')!;
const done = document.getElementById('quiz-done')!;
const text = (key: string, values: Record<string, string | number>) => msg[key]!.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));

let current = 0;
let results: boolean[] = [];

const updateScore = () => (score.textContent = text('score', { score: results.filter(Boolean).length, answered: results.length }));

function show(index: number, focus = true) {
  current = index;
  questions.forEach((q, i) => (q.hidden = i !== index));
  done.hidden = true;
  score.hidden = progress.hidden = false;
  progress.value = index + 1;
  updateScore();
  if (focus) questions[index]!.querySelector('h2')!.focus();
}

function finish() {
  questions.forEach((q) => (q.hidden = true));
  score.hidden = progress.hidden = true;
  const right = results.filter(Boolean).length;
  const percent = Math.round((right / questions.length) * 100);
  document.getElementById('quiz-result')!.textContent = text('result', { score: right, count: questions.length, percent });
  document.getElementById('quiz-level')!.textContent = msg.levels[level(percent)]!;
  done.querySelectorAll('.review strong').forEach((el, i) => (el.textContent = results[i] ? msg.reviewRight! : msg.reviewWrong!));
  done.hidden = false;
  done.querySelector('h2')!.focus();
}

questions.forEach((section) => {
  const answer = Number(section.dataset.answer);
  const options = [...section.querySelectorAll<HTMLButtonElement>('.quiz-option')];
  const feedback = section.querySelector<HTMLElement>('.feedback')!;
  options.forEach((option, index) =>
    option.addEventListener('click', () => {
      if (!feedback.hidden) return;
      results.push(index === answer);
      options.forEach((o, i) => {
        o.disabled = true;
        const mark = o.querySelector<HTMLElement>('.mark')!;
        const labels = [i === index && msg.yours, i === answer && msg.right].filter(Boolean);
        mark.textContent = labels.join(' · ');
        mark.hidden = !labels.length;
        if (i === answer) o.dataset.state = 'right';
        else if (i === index) o.dataset.state = 'wrong';
      });
      feedback.querySelector('.verdict')!.textContent =
        index === answer ? msg.correct! : text('wrong', { answer: options[answer]!.querySelector('.option-text')!.textContent! });
      feedback.hidden = false;
      updateScore();
      feedback.focus();
    }),
  );
  section.querySelector('.next')!.addEventListener('click', () => (current < questions.length - 1 ? show(current + 1) : finish()));
});

document.getElementById('quiz-again')!.addEventListener('click', () => {
  results = [];
  for (const section of questions) {
    section.querySelector<HTMLElement>('.feedback')!.hidden = true;
    section.querySelectorAll<HTMLButtonElement>('.quiz-option').forEach((o) => {
      o.disabled = false;
      delete o.dataset.state;
      o.querySelector<HTMLElement>('.mark')!.hidden = true;
    });
  }
  show(0);
});

root.hidden = false;
show(0, false);
