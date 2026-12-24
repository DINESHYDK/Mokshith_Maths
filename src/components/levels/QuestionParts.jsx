import { isRight } from '../../engine/index.js';
import { ThumbNumpad } from '../gameplay/ThumbNumpad.jsx';
import { MathText } from '../ui/MathText.jsx';
import { MathVisual } from './MathVisual.jsx';

/** The question and the answer buttons, shared by map rounds and Arcade matches. */

const RIGHT_WRONG = [
  { value: 'yes', label: 'She is right' },
  { value: 'no', label: 'Not right' },
];

const optionsOf = (q) => (q.input === 'truefalse' ? RIGHT_WRONG : q.options?.map((o) => ({ value: o, label: q.ask ? q.ask.replace('?', o) : o })));

/** An answer the way he saw it on the button. */
export const sayAnswer = (q, value) => optionsOf(q)?.find((o) => o.value === value)?.label ?? value;

export const accepts = (q, value) => value === q.answer || (q.input === 'pad' && Boolean(q.keys) && isRight(q, value));

/**
 * Adds one key to what he has typed. Null means the key does nothing.
 * `check` is true when the answer should be checked now: at once when it is right. A wrong one waits until
 * every digit is in, or for the tick when he may be typing a longer form, like 6/8 for 3/4.
 */
export function typeKey(q, before, key) {
  const room = q.keys ? Math.max(6, q.answer.length + 1) : q.answer.length;
  if (q.input !== 'pad' || before.length >= room) return null;
  if (key === q.keys && (before.includes(key) || (!before && key !== '.'))) return null;
  const typed = before + key;
  const check = q.keys ? isRight(q, typed) || (q.keys === '.' && typed.length >= q.answer.length && !typed.endsWith('.')) : typed.length === q.answer.length;
  return { typed, check };
}

export function QuestionBody({ q, typed, status, bodyRef }) {
  const sum = q.eq ?? (q.input === 'pad' ? q.ask ?? '?' : null);
  const slot = (
    <span className={`lv-slot lv-slot--${status}`} style={{ minWidth: `${Math.max(1.6, Math.max(q.answer.length, typed.length) * 0.72 + 0.7)}em` }} aria-label={typed ? `Your answer: ${typed}` : 'Answer'}>
      {typed || '?'}
    </span>
  );
  return (
    <div className="lv-question" ref={bodyRef}>
      {q.text ? <p className={q.eq ? 'lv-question__small' : 'lv-question__text'}><MathText>{q.text}</MathText></p> : null}
      <MathVisual visual={q.visual} />
      {sum ? (
        <p className={`lv-eq ${sum.length > 17 ? 'lv-eq--long lv-eq--wrap' : sum.length > 13 ? 'lv-eq--long' : ''}`}><MathText slot={q.input === 'pad' ? slot : null}>{sum}</MathText></p>
      ) : null}
    </div>
  );
}

/** `tries` are the answers already ruled out, as he saw them. */
export function AnswerPad({ q, typed, status, tries, onKey, onBackspace, onSubmit, onPick }) {
  if (q.input === 'pad') return <ThumbNumpad onDigit={onKey} onBackspace={onBackspace} onSubmit={onSubmit} canSubmit={typed.length > 0} extraKey={q.keys} />;
  const options = optionsOf(q);
  const longest = Math.max(...options.map((o) => o.label.length));
  return (
    <div className={`lv-options ${options.length === 4 ? 'lv-options--four' : ''} ${longest > 11 ? 'lv-options--tiny' : longest > 7 ? 'lv-options--small' : ''}`}>
      {options.map((o) => (
        <button key={o.value} type="button" className={`lv-option ${status === 'right' && o.value === q.answer ? 'lv-option--right' : ''}`} disabled={tries.includes(o.label)} onClick={() => onPick(o.value)}>
          <span><MathText>{o.label}</MathText></span>
        </button>
      ))}
    </div>
  );
}
