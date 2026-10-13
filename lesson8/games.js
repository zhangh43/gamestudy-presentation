(() => {
  'use strict';
  const {$, feedback} = window.LessonGames;
  // 所有运动按实际帧间隔推进；暂停后丢弃旧时间戳，不补跑后台时间。
  const basket = {phase: 'idle', paused: false, last: null, elapsed: 0, power: 0, flight: 0, shots: 0, hits: 0, records: []};
  const runner = {phase: 'idle', paused: false, last: null, distance: 0, jump: null, cleared: 0, results: []};
  const hurdlePositions = [530, 1000, 1470];
  let frameId = null;
  const active = game => !game.paused && ['aiming', 'flight', 'running'].includes(game.phase);
  function schedule() {
    if (frameId === null && (active(basket) || active(runner))) frameId = requestAnimationFrame(frame);
  }
  function setBall(x, y) { $('basket-ball').setAttribute('transform', `translate(${x} ${y})`); }
  function basketControls() {
    const playing = ['aiming', 'flight'].includes(basket.phase);
    $('basket-start').hidden = playing || basket.phase === 'finished';
    $('basket-start').textContent = basket.shots ? '下一次投篮' : '开始投篮';
    $('basket-shoot').hidden = !playing;
    $('basket-shoot').disabled = basket.phase !== 'aiming' || basket.paused;
    $('basket-pause').hidden = !playing;
    $('basket-pause').textContent = basket.paused ? '继续' : '暂停';
    $('basket-progress').textContent = `命中 ${basket.hits} / 已投 ${basket.shots} · 共 5 次`;
  }
  function pauseBasket() {
    if (!active(basket)) return;
    basket.paused = true; basket.last = null; basketControls();
    $('basket-status').textContent = '已暂停，点击“继续”恢复';
  }
  $('basket-start').addEventListener('click', () => {
    if (!['idle', 'result'].includes(basket.phase) || basket.shots >= 5 || document.hidden || document.querySelectorAll('.slide')[1].hidden) return;
    basket.phase = 'aiming'; basket.paused = false; basket.elapsed = 0; basket.power = 0; basket.last = null;
    $('basket-marker').style.left = '0%'; $('basket-power').setAttribute('aria-valuenow', '0');
    setBall(90, 176); $('basket-status').textContent = '指针进入绿色区间时出手';
    feedback('basket-feedback', '42%–58% 是本游戏的命中区间。点击“出手”，或按 B。');
    basketControls(); schedule();
  });
  function shoot() {
    if (basket.phase !== 'aiming' || basket.paused) return;
    basket.phase = 'flight'; basket.flight = 0; basket.last = null; basketControls();
    $('basket-status').textContent = `本次出手：${Math.round(basket.power)}%`;
    schedule();
  }
  $('basket-shoot').addEventListener('click', shoot);
  $('basket-pause').addEventListener('click', () => {
    if (basket.paused) {
      if (document.hidden || document.querySelectorAll('.slide')[1].hidden) return;
      basket.paused = false; basket.last = null; basketControls();
      $('basket-status').textContent = basket.phase === 'aiming' ? '指针进入绿色区间时出手' : `本次出手：${Math.round(basket.power)}%`;
      schedule();
    } else pauseBasket();
  });
  function resetBasket() {
    Object.assign(basket, {phase: 'idle', paused: false, last: null, elapsed: 0, power: 0, flight: 0, shots: 0, hits: 0, records: []});
    setBall(90, 176); $('basket-marker').style.left = '0%'; $('basket-power').setAttribute('aria-valuenow', '0');
    $('basket-status').textContent = '五次机会，挑战你的出手时机';
    feedback('basket-feedback', '点击“开始投篮”。先观察，再出手；每次投篮单独开始。');
    basketControls();
  }
  $('basket-reset').addEventListener('click', resetBasket);
  function updateBasket(dt) {
    if (basket.phase === 'aiming') {
      basket.elapsed += dt;
      const phase = (basket.elapsed % 2.4) / 2.4;
      basket.power = phase < .5 ? phase * 200 : (1 - phase) * 200;
      $('basket-marker').style.left = `calc(${basket.power}% - ${basket.power / 100 * 5}px)`;
      $('basket-power').setAttribute('aria-valuenow', String(Math.round(basket.power)));
      return;
    }
    basket.flight = Math.min(1, basket.flight + dt / .85);
    const hit = basket.power >= 42 && basket.power <= 58;
    const t = basket.flight, endX = hit ? 520 : basket.power < 42 ? 340 : 615, endY = hit ? 135 : 180;
    if (hit) {
      const arc = Math.min(1, t / .8);
      setBall(90 + 430 * arc, t < .8 ? 176 - 87 * arc - 130 * Math.sin(Math.PI * arc) : 89 + 46 * (t - .8) / .2);
    } else {
      setBall(90 + (endX - 90) * t, 176 + (endY - 176) * t - 130 * Math.sin(Math.PI * t));
    }
    if (t < 1) return;
    basket.shots++; if (hit) basket.hits++;
    basket.records.push(`${Math.round(basket.power)}%${hit ? ' 命中' : ' 未中'}`);
    basket.phase = basket.shots === 5 ? 'finished' : 'result';
    basketControls();
    $('basket-status').textContent = basket.phase === 'finished' ? '五次投篮完成' : hit ? '进球！' : '再调整出手时机';
    feedback('basket-feedback', basket.phase === 'finished' ? `本轮命中 ${basket.hits} / 5。出手记录：${basket.records.join('；')}。可以重玩，比较下一轮。` : hit ? '命中！下一次试着保持这个节奏。' : `力量${basket.power < 42 ? '不足' : '过大'}。下次在 42%–58% 区间出手。`, hit ? 'correct' : 'error');
    (basket.phase === 'finished' ? $('basket-reset') : $('basket-start')).focus({preventScroll: true});
  }
  function runnerControls() {
    const playing = runner.phase === 'running';
    $('run-start').hidden = runner.phase !== 'idle';
    $('run-jump').hidden = !playing;
    $('run-jump').disabled = !playing || runner.paused || runner.jump !== null;
    $('run-pause').hidden = !playing; $('run-pause').textContent = runner.paused ? '继续' : '暂停';
    $('run-progress').textContent = `越过 ${runner.cleared} / 已遇 ${runner.results.length} · 共 3 栏`;
  }
  function drawRunner() {
    const height = runner.jump === null ? 0 : 95 * Math.sin(Math.PI * runner.jump / .9);
    $('runner-body').setAttribute('transform', `translate(100 ${185 - height})`);
    $('runner-body').dataset.height = String(Math.round(height));
    hurdlePositions.forEach((position, i) => {
      const x = position - runner.distance;
      $(`hurdle-${i}`).setAttribute('transform', `translate(${x} 185)`);
      $(`hurdle-${i}`).dataset.x = String(x);
      $(`hurdle-${i}`).setAttribute('opacity', x < -30 || x > 680 ? '0' : '1');
    });
    $('run-meter').setAttribute('width', String(Math.min(1, runner.distance / 1570) * 560));
  }
  function pauseRunner() {
    if (!active(runner)) return;
    runner.paused = true; runner.last = null; runnerControls(); $('run-status').textContent = '已暂停，点击“继续”恢复';
  }
  $('run-start').addEventListener('click', () => {
    if (runner.phase !== 'idle' || document.hidden || document.querySelectorAll('.slide')[2].hidden) return;
    runner.phase = 'running'; runner.paused = false; runner.last = null;
    $('run-status').textContent = '接近栏杆时跳跃';
    feedback('run-feedback', '点击“跳跃”或按 J；空中不能再次跳跃。碰栏后继续完成这一轮。');
    runnerControls(); schedule();
  });
  function jump() {
    if (runner.phase !== 'running' || runner.paused || runner.jump !== null) return;
    runner.jump = 0; runnerControls();
  }
  $('run-jump').addEventListener('click', jump);
  $('run-pause').addEventListener('click', () => {
    if (runner.paused) {
      if (document.hidden || document.querySelectorAll('.slide')[2].hidden) return;
      runner.paused = false; runner.last = null; runnerControls(); $('run-status').textContent = '接近栏杆时跳跃'; schedule();
    } else pauseRunner();
  });
  function resetRunner() {
    Object.assign(runner, {phase: 'idle', paused: false, last: null, distance: 0, jump: null, cleared: 0, results: []});
    hurdlePositions.forEach((_, i) => $(`hurdle-${i}`).setAttribute('stroke', '#4263eb'));
    drawRunner(); runnerControls(); $('run-status').textContent = '三道栏杆，找准跳跃时机';
    feedback('run-feedback', '点击“开始跑步”。栏杆从右向左靠近，进入黄色提示区后准备跳跃。');
  }
  $('run-reset').addEventListener('click', resetRunner);
  function updateRunner(dt) {
    const previous = runner.distance; runner.distance += 145 * dt;
    if (runner.jump !== null) { runner.jump += dt; if (runner.jump >= .9) runner.jump = null; }
    const height = runner.jump === null ? 0 : 95 * Math.sin(Math.PI * runner.jump / .9);
    hurdlePositions.forEach((position, i) => {
      const line = position - 100;
      if (previous < line && runner.distance >= line) {
        const success = height >= 55;
        if (success) runner.cleared++;
        runner.results.push(`第 ${i + 1} 栏${success ? '成功' : '碰栏'}`);
        $(`hurdle-${i}`).setAttribute('stroke', success ? '#21845e' : '#c87932');
        feedback('run-feedback', success ? `第 ${i + 1} 栏越过了！继续观察下一栏。` : `第 ${i + 1} 栏碰栏了。太早或太晚跳都会失败，下次在栏杆接近时起跳。`, success ? 'correct' : 'error');
        runnerControls();
      }
    });
    drawRunner(); runnerControls();
    if (runner.distance >= 1570) {
      runner.phase = 'finished'; runnerControls(); $('run-status').textContent = '到达终点';
      feedback('run-feedback', `本轮越过 ${runner.cleared} / 3 栏。${runner.results.join('；')}。重玩时试着调整起跳时机。`, runner.cleared === 3 ? 'correct' : '');
      $('run-reset').focus({preventScroll: true});
    }
  }
  function frame(timestamp) {
    frameId = null;
    [basket, runner].forEach(game => {
      if (!active(game)) { game.last = null; return; }
      const dt = game.last === null ? 0 : Math.min(.05, (timestamp - game.last) / 1000);
      game.last = timestamp;
      if (game === basket) updateBasket(dt); else updateRunner(dt);
    });
    schedule();
  }
  document.addEventListener('lesson:slidechange', event => {
    if (event.detail.index !== 1) pauseBasket();
    if (event.detail.index !== 2) pauseRunner();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseBasket(); pauseRunner(); } });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.target.closest('input, textarea, select, [contenteditable]')) return;
    if (event.key.toLowerCase() === 'b' && !document.querySelectorAll('.slide')[1].hidden && active(basket)) { event.preventDefault(); shoot(); }
    if (event.key.toLowerCase() === 'j' && !document.querySelectorAll('.slide')[2].hidden && active(runner)) { event.preventDefault(); jump(); }
  });
  resetBasket(); resetRunner();
})();
