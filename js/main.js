/**
 * main.js - 烟花展示网站主逻辑
 */

// ========================
// 粒子特效
// ========================
function initParticles() {
  const container = document.getElementById('particles');
  const colors = ['#ff6b35','#ffb347','#ff4785','#c471ed','#7b68ee','#3498db','#2ecc71'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 5 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * 40}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 3 + 2}s;
      animation-delay: ${Math.random() * 4}s;
    `;
    container.appendChild(p);
  }
}

// ========================
// 渲染卡片网格
// ========================
function getTagClass(tag) {
  const map = { classic:'tag-classic', festival:'tag-festival', romantic:'tag-romantic', colorful:'tag-colorful' };
  return map[tag] || 'tag-classic';
}

function renderCards(data) {
  const container = document.getElementById('gridContainer');
  container.innerHTML = '';

  if (data.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="emoji">🎆</span>
        <p>暂无该分类的烟花，请换个试试~</p>
      </div>`;
    return;
  }

  data.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${index * 0.07}s`;
    card.dataset.id = item.id;

    card.innerHTML = `
      <div class="card-img-wrap">
        <img
          class="card-img"
          src="${item.cover}"
          alt="${item.name}"
          loading="lazy"
          onerror="this.src='https://picsum.photos/seed/${item.id}/400/300?grayscale'"
        />
        <div class="card-play"></div>
      </div>
      <div class="card-color-bar" style="background:${item.color}"></div>
      <div class="card-body">
        <div class="card-top">
          <span class="card-name">${item.name}</span>
          <span class="tag ${getTagClass(item.tag)}">${item.tagLabel}</span>
        </div>
        <p class="card-desc">${item.desc}</p>
      </div>
    `;

    card.addEventListener('click', () => openModal(item));
    container.appendChild(card);
  });
}

// ========================
// 筛选逻辑
// ========================
function initFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const tag = btn.dataset.tag;
      const filtered = tag === 'all'
        ? FIREWORKS_DATA
        : FIREWORKS_DATA.filter(item => item.tag === tag);
      renderCards(filtered);
    });
  });
}

// ========================
// 弹窗 / 视频播放
// ========================
const overlay  = document.getElementById('modalOverlay');
const videoEl  = document.getElementById('fireworksVideo');
const loadingEl= document.getElementById('videoLoading');
const titleEl  = document.getElementById('modalTitle');
const tagEl    = document.getElementById('modalTag');
const descEl   = document.getElementById('modalDesc');

function openModal(item) {
  // 填充信息
  titleEl.textContent = item.name;
  descEl.textContent  = item.desc;
  tagEl.textContent   = item.tagLabel;
  tagEl.className     = `modal-tag ${getTagClass(item.tag)}`;

  // 加载视频
  loadingEl.classList.remove('hidden');
  videoEl.poster = item.cover;
  videoEl.src    = item.video;
  videoEl.load();

  // 显示弹窗
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  // 监听视频就绪
  function onCanPlay() {
    loadingEl.classList.add('hidden');
    videoEl.removeEventListener('canplay', onCanPlay);
  }
  videoEl.addEventListener('canplay', onCanPlay);

  // 超时也隐藏 loading
  setTimeout(() => loadingEl.classList.add('hidden'), 4000);
}

function closeModal() {
  overlay.classList.remove('active');
  document.body.style.overflow = '';
  // 暂停并清空视频，释放资源
  videoEl.pause();
  videoEl.src = '';
  loadingEl.classList.remove('hidden');
}

// 关闭按钮
document.getElementById('modalClose').addEventListener('click', closeModal);

// 点击遮罩关闭
overlay.addEventListener('click', e => {
  if (e.target === overlay) closeModal();
});

// 滑动关闭（手机下拉手势）
let touchStartY = 0;
overlay.querySelector('.modal').addEventListener('touchstart', e => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

overlay.querySelector('.modal').addEventListener('touchend', e => {
  const delta = e.changedTouches[0].clientY - touchStartY;
  if (delta > 80) closeModal(); // 下滑 80px 关闭
}, { passive: true });

// ========================
// 回到顶部
// ========================
const backTopBtn = document.getElementById('backTop');
window.addEventListener('scroll', () => {
  backTopBtn.classList.toggle('visible', window.scrollY > 300);
});
backTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ========================
// 初始化
// ========================
initParticles();
renderCards(FIREWORKS_DATA);
initFilter();

// 阻止 iOS 橡皮筋滚动穿透
document.addEventListener('touchmove', e => {
  if (overlay.classList.contains('active') && !overlay.querySelector('.modal').contains(e.target)) {
    e.preventDefault();
  }
}, { passive: false });
