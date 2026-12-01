document.querySelectorAll('[data-prompt]').forEach(button => {
  button.addEventListener('click', async () => {
    const prompt = document.getElementById(button.dataset.prompt);
    const status = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(prompt.textContent);
      status.textContent = '已复制，可以粘贴到项目中。';
    } catch {
      // 学校的 HTTP 站点和部分浏览器不开放剪贴板。选中原文后仍可手动复制。
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '提示词已选中，请使用浏览器的复制命令。';
    }
  });
});
