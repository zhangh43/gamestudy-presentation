(() => {
  'use strict';
  const {$, feedback, trail} = window.LessonGames;
  trail('food', [
    {label: '草', note: '生产者 · 食物链的起点', hint: '先从能进行光合作用的绿色植物开始。太阳提供能量，但不是生物。', explanation: '先放草。草是生产者，接下来找以草为食的生物。'},
    {label: '蝗虫', note: '草 → 蝗虫', hint: '按题目给出的关系：蝗虫吃草。箭头由食物指向取食者。', explanation: '草 → 蝗虫，表示蝗虫取食草，物质和能量沿箭头传递。'},
    {label: '青蛙', note: '蝗虫 → 青蛙', hint: '按给定关系：青蛙吃蝗虫。不要把捕食方向反过来。', explanation: '蝗虫 → 青蛙，青蛙在这条链中取食蝗虫。'},
    {label: '蛇', note: '青蛙 → 蛇', hint: '按给定关系：蛇吃青蛙。蘑菇是分解者，不放进这条捕食链。', explanation: '连好了：草 → 蝗虫 → 青蛙 → 蛇。'}
  ], ['蛇', '蘑菇', '蝗虫', '草', '太阳', '青蛙'], '给定关系：蝗虫吃草，青蛙吃蝗虫，蛇吃青蛙。先选食物链的起点。', '这是一个简化例子；自然界中多条食物链常常交织成食物网。');
  let records = [], lastSignature = null;
  function runLab() {
    const water = $('lab-water').value, air = $('lab-air').value, temperature = $('lab-temperature').value;
    const signature = [water, air, temperature].join('|');
    if (signature === lastSignature) { feedback('lab-feedback', '这组条件已经观察过了。试着只改变一个条件，再比较结果。'); return; }
    lastSignature = signature;
    const problems = [];
    if (water === 'dry') problems.push('水分不足');
    if (air === 'low') problems.push('空气不足');
    if (temperature === 'cold') problems.push('温度不适宜');
    const success = problems.length === 0;
    const description = `${$('lab-water').selectedOptions[0].textContent} / ${$('lab-air').selectedOptions[0].textContent} / ${$('lab-temperature').selectedOptions[0].textContent}`;
    $('lab-sprout').textContent = success ? '🌱' : '🫘';
    $('lab-state').textContent = success ? '模型结果：种子萌发' : '模型结果：未萌发';
    feedback('lab-feedback', success ? '这组条件满足模型中的萌发要求。再只改变一个条件，观察结果怎样变化。' : `没有萌发：${problems.join('、')}。试着只调整其中一个条件。`, success ? 'correct' : 'error');
    records.push(`${description} → ${success ? '萌发' : `未萌发（${problems.join('、')}）`}`);
    $('lab-history').replaceChildren(...records.slice(-3).map(text => { const item = document.createElement('li'); item.textContent = text; return item; }));
    $('lab-progress').textContent = `已观察 ${records.length} 组条件`;
  }
  $('lab-run').addEventListener('click', runLab);
  $('lab-reset').addEventListener('click', () => {
    records = []; lastSignature = null;
    $('lab-water').value = 'dry'; $('lab-air').value = 'enough'; $('lab-temperature').value = 'suitable';
    $('lab-sprout').textContent = '🫘'; $('lab-state').textContent = '改变条件，观察种子';
    $('lab-history').replaceChildren(); $('lab-progress').textContent = '已观察 0 组条件';
    feedback('lab-feedback', '先观察默认条件，再只改变水分。假定种子成熟、完整、有活力且不在休眠。');
  });
  $('lab-reset').click();
})();
