// Register service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(console.error);
}

const input = document.getElementById('object-input');
const btn = document.getElementById('explain-btn');
const emptyState = document.getElementById('empty-state');
const loading = document.getElementById('loading');
const errorMsg = document.getElementById('error-message');
const resultCard = document.getElementById('result-card');
const resultTitle = document.getElementById('result-title');
const resultBody = document.getElementById('result-body');

// Example chips
document.getElementById('examples').addEventListener('click', (e) => {
  if (e.target.classList.contains('example-chip')) {
    input.value = e.target.textContent;
    explain();
  }
});

// Submit on Enter
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') explain();
});

btn.addEventListener('click', explain);

function setLoading(on) {
  btn.disabled = on;
  input.disabled = on;
  loading.classList.toggle('visible', on);
  if (on) {
    emptyState.style.display = 'none';
    resultCard.classList.remove('visible');
    errorMsg.classList.remove('visible');
  }
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.add('visible');
  resultCard.classList.remove('visible');
  loading.classList.remove('visible');
}

async function explain() {
  const query = input.value.trim();
  if (!query) {
    input.focus();
    return;
  }

  setLoading(true);

  try {
    const res = await fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ object: query }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed.' }));
      showError(err.error || 'Something went wrong.');
      setLoading(false);
      return;
    }

    // Show result card and start streaming
    resultTitle.textContent = `How a ${query} is made`;
    resultBody.textContent = '';
    resultBody.classList.add('streaming');
    resultCard.classList.add('visible');
    loading.classList.remove('visible');

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // keep incomplete last line

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') break;

        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            showError(parsed.error);
            return;
          }
          if (parsed.text) {
            accumulated += parsed.text;
            resultBody.textContent = accumulated;
            // Scroll to bottom as text arrives
            resultBody.scrollIntoView({ block: 'end', behavior: 'smooth' });
          }
        } catch {
          // ignore malformed chunks
        }
      }
    }
  } catch (err) {
    showError('Connection failed. Is the server running?');
  } finally {
    resultBody.classList.remove('streaming');
    setLoading(false);
    btn.disabled = false;
    input.disabled = false;
  }
}
