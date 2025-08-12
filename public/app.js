const api = (path, opts={}) => {
  const token = localStorage.getItem('token');
  const headers = opts.headers || {};
  if (token) headers['Authorization'] = 'Bearer ' + token;
  return fetch('/api' + path, {...opts, headers: {...headers, 'Content-Type':'application/json'}})
    .then(r => r.json());
};

const el = id => document.getElementById(id);

async function loadFeed() {
  const data = await api('/posts');
  const container = el('posts');
  container.innerHTML = '';
  data.forEach(p => {
    const div = document.createElement('div');
    div.className = 'post';
    div.innerHTML = `
      <div class="meta"><strong>${p.author ? p.author.username : 'unknown'}</strong> · ${new Date(p.createdAt).toLocaleString()}</div>
      <div class="content">${p.content}</div>
      <div class="actions">
        <button data-id="${p.id}" class="like-btn">Like (${p.likes})</button>
        <button data-id="${p.id}" class="comment-toggle">Comment</button>
      </div>
      <div class="comments"></div>
    `;
    container.appendChild(div);

    const likeBtn = div.querySelector('.like-btn');
    likeBtn.addEventListener('click', async () => {
      await api(`/posts/${p.id}/like`, { method: 'POST' });
      loadFeed();
    });

    const commentToggle = div.querySelector('.comment-toggle');
    const commentsDiv = div.querySelector('.comments');
    commentToggle.addEventListener('click', () => {
      if (commentsDiv.innerHTML) { commentsDiv.innerHTML=''; return; }
      commentsDiv.innerHTML = '<input class="c-input" placeholder="comment..."/><button class="c-send">Send</button>';
      commentsDiv.querySelector('.c-send').addEventListener('click', async () => {
        const content = commentsDiv.querySelector('.c-input').value;
        await api(`/posts/${p.id}/comments`, { method:'POST', body: JSON.stringify({ content }) });
        loadFeed();
      });
    });

    if (p.comments && p.comments.length) {
      const cList = document.createElement('ul');
      p.comments.forEach(c => {
        const li = document.createElement('li');
        li.textContent = `${c.author}: ${c.content}`;
        cList.appendChild(li);
      });
      div.appendChild(cList);
    }
  });
}

// auth UI
el('btn-register').addEventListener('click', async () => {
  const username = el('username').value, password = el('password').value;
  await fetch('/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password })});
  alert('registered — now login');
});

el('btn-login').addEventListener('click', async () => {
  const username = el('username').value, password = el('password').value;
  const res = await fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password })});
  const data = await res.json();
  if (data.token) {
    localStorage.setItem('token', data.token);
    el('btn-logout').style.display='inline-block';
    el('btn-login').style.display='none';
    el('btn-register').style.display='none';
    el('create-post').style.display='block';
    loadFeed();
  } else {
    alert('login failed');
  }
});

el('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('token');
  el('btn-logout').style.display='none';
  el('btn-login').style.display='inline-block';
  el('btn-register').style.display='inline-block';
  el('create-post').style.display='none';
});

el('btn-post').addEventListener('click', async () => {
  const content = el('post-content').value;
  await api('/posts', { method:'POST', body: JSON.stringify({ content }) });
  el('post-content').value='';
  loadFeed();
});

// initial load
loadFeed();
