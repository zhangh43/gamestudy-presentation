(() => {
  'use strict';
  const {$, feedback, button, quiz} = window.LessonGames;
  const missions = [
    {text: '从起点向北 2 格，再向东 1 格。', x: 3, y: 0, explain: '北在上，东在右：先上移 2 格，再右移 1 格。'},
    {text: '从起点向西 2 格，再向南 1 格。', x: 0, y: 3, explain: '西在左，南在下：先左移 2 格，再下移 1 格。'},
    {text: '从起点向南 1 格，再向东 2 格。', x: 4, y: 3, explain: '先下移 1 格，再右移 2 格；每关都从中央起点出发。'}
  ];
  const symbols = new Map([['0,0', '🌳'], ['4,0', '🏫'], ['0,4', '🌊'], ['4,4', '🌳']]);
  let round = 0, solved = false;
  function loadMap() {
    solved = false; $('map-progress').textContent = `第 ${round + 1} / ${missions.length} 关`;
    $('map-question').textContent = missions[round].text; $('map-next').hidden = true;
    $('map-grid').replaceChildren(...Array.from({length: 25}, (_, index) => {
      const x = index % 5, y = Math.floor(index / 5), origin = x === 2 && y === 2;
      const cell = button(origin ? '●' : symbols.get(`${x},${y}`) || '·', node => {
        if (solved) return;
        const mission = missions[round];
        if (x !== mission.x || y !== mission.y) {
          node.classList.add('wrong'); feedback('map-feedback', '还没找到。看指北箭头，从中央蓝色起点重新数格子。', 'error'); return;
        }
        solved = true; node.classList.add('correct'); node.textContent = '★';
        $('map-grid').querySelectorAll('button').forEach(option => { option.disabled = true; option.classList.remove('wrong'); });
        const final = round === missions.length - 1;
        $('map-next').hidden = final;
        feedback('map-feedback', `找到宝藏！${mission.explain}${final ? ' 三关完成！试着交换东西方向，设计一条新路线。' : ''}`, 'correct');
        (final ? $('map-reset') : $('map-next')).focus({preventScroll: true});
      }, `map-cell${origin ? ' origin' : ''}`);
      cell.dataset.x = x; cell.dataset.y = y;
      cell.setAttribute('aria-label', `第 ${y + 1} 行第 ${x + 1} 列${origin ? '，起点' : ''}`); return cell;
    }));
    feedback('map-feedback', '点击路线的终点；每关都从中央蓝色起点出发。');
  }
  $('map-next').addEventListener('click', () => { if (solved && round < missions.length - 1) { round++; loadMap(); } });
  $('map-reset').addEventListener('click', () => { round = 0; loadMap(); });
  loadMap();
  quiz('weather', [
    {question: '“今天下午有阵雨。”', clues: ['观察范围：今天下午', '任务：判断天气还是气候'], options: ['天气', '气候'], answer: '天气', hint: '看时间范围：“今天下午”描述的是短时间状态。', explanation: '这是天气，描述某个地方短时间内的大气状况。', recap: '今天下午有阵雨 → 天气。'},
    {question: '“某地多年观测表明：夏季通常炎热多雨。”', clues: ['观察范围：多年', '关键词：通常'], options: ['天气', '气候'], answer: '气候', hint: '这说的是多年形成的通常特征，范围超过某一天。', explanation: '这是气候，描述一个地方长期的大气特征。', recap: '多年夏季通常炎热多雨 → 气候。'},
    {question: '“明天早晨气温降到 8℃。”', clues: ['观察范围：明天早晨', '提示：预报也有时间范围'], options: ['天气', '气候'], answer: '天气', hint: '即使是预报，“明天早晨”仍是短时间。', explanation: '这是天气预报。描述未来，也可以是短时间的天气。', recap: '明早气温降到 8℃ → 天气。'},
    {question: '“某地长期观测表明：全年降水通常很少。”', clues: ['观察范围：长期', '关键词：全年通常'], options: ['天气', '气候'], answer: '气候', hint: '这说的是长期观测后的通常特征，而非一次降雨。', explanation: '这是气候。某一天的雨，不能单独代表一个地方的气候。', recap: '长期全年降水通常很少 → 气候。'}
  ], '遮住选项，说说你用哪个时间词作判断。');
})();
