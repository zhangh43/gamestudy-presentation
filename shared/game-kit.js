(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function feedback(id, message, state = '') {
    $(id).textContent = message;
    $(id).dataset.state = state;
  }
  function button(label, action, className = 'answer') {
    const node = document.createElement('button');
    node.type = 'button'; node.className = className; node.textContent = label;
    node.addEventListener('click', () => action(node));
    return node;
  }
  function review(id, lines) {
    $(id).replaceChildren(...lines.map(line => {
      const item = document.createElement('li'); item.textContent = line; return item;
    }));
    $(id).hidden = lines.length === 0;
  }
  function quiz(prefix, items, closing) {
    let round = 0, solved = false;
    function load() {
      const item = items[round]; solved = false;
      $(`${prefix}-progress`).textContent = `第 ${round + 1} / ${items.length} 题`;
      $(`${prefix}-question`).textContent = item.question;
      $(`${prefix}-clues`).replaceChildren(...item.clues.map(text => {
        const node = document.createElement('span'); node.textContent = text; return node;
      }));
      $(`${prefix}-next`).hidden = true;
      $(`${prefix}-answers`).hidden = false;
      $(`${prefix}-clues`).hidden = false;
      review(`${prefix}-review`, []);
      $(`${prefix}-answers`).replaceChildren(...item.options.map(value => button(value, node => {
        if (solved) return;
        if (value !== item.answer) {
          node.classList.add('wrong');
          feedback(`${prefix}-feedback`, item.hint, 'error'); return;
        }
        solved = true;
        $(`${prefix}-answers`).querySelectorAll('button').forEach(option => { option.disabled = true; option.classList.remove('wrong'); });
        node.classList.add('correct');
        const final = round === items.length - 1;
        $(`${prefix}-next`).hidden = final;
        $(`${prefix}-progress`).textContent = final ? `${items.length} 题完成` : `第 ${round + 1} / ${items.length} 题 · 已完成`;
        feedback(`${prefix}-feedback`, `${item.explanation}${final ? ` ${closing}` : ''}`, 'correct');
        if (final) {
          $(`${prefix}-question`).textContent = '一轮完成，回顾关键线索';
          $(`${prefix}-answers`).hidden = true;
          $(`${prefix}-clues`).hidden = true;
          review(`${prefix}-review`, items.map(entry => entry.recap));
        }
        (final ? $(`${prefix}-reset`) : $(`${prefix}-next`)).focus({preventScroll: true});
      })));
      feedback(`${prefix}-feedback`, item.instruction || '读一读线索，再作答。答错可以重试。');
    }
    $(`${prefix}-next`).addEventListener('click', () => {
      if (!solved || round >= items.length - 1) return;
      round++; load(); $(`${prefix}-answers`).firstElementChild.focus({preventScroll: true});
    });
    $(`${prefix}-reset`).addEventListener('click', () => { round = 0; load(); });
    load();
  }
  function trail(prefix, entries, options, opening, closing) {
    let count = 0;
    const buttons = options.map(value => button(value, node => {
      if (count >= entries.length || node.disabled) return;
      const expected = entries[count];
      if (value !== expected.label) {
        node.classList.add('wrong'); feedback(`${prefix}-feedback`, expected.hint, 'error'); return;
      }
      node.disabled = true; node.classList.add('correct');
      buttons.forEach(option => option.classList.remove('wrong'));
      count++; draw();
      feedback(`${prefix}-feedback`, `${expected.explanation}${count === entries.length ? ` ${closing}` : ''}`, 'correct');
      if (count === entries.length) {
        buttons.forEach(option => { option.disabled = true; });
        $(`${prefix}-answers`).hidden = true;
        $(`${prefix}-reset`).focus({preventScroll: true});
      }
    }));
    function draw() {
      $(`${prefix}-progress`).textContent = `已完成 ${count} / ${entries.length}`;
      $(`${prefix}-trail`).replaceChildren(...entries.slice(0, count).map((entry, index) => {
        const item = document.createElement('div'); item.className = 'trail-card';
        const label = document.createElement('strong'); label.textContent = `${index + 1}. ${entry.label}`;
        const note = document.createElement('small'); note.textContent = entry.note;
        item.append(label, note); return item;
      }));
      $(`${prefix}-trail`).hidden = count === 0;
    }
    $(`${prefix}-answers`).replaceChildren(...buttons);
    $(`${prefix}-reset`).addEventListener('click', () => {
      count = 0; buttons.forEach(option => { option.disabled = false; option.classList.remove('correct', 'wrong'); });
      $(`${prefix}-answers`).hidden = false;
      draw(); feedback(`${prefix}-feedback`, opening);
    });
    draw(); feedback(`${prefix}-feedback`, opening);
  }
  window.LessonGames = {$, feedback, button, quiz, trail};
})();
