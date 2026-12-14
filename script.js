// --- 商品データ ---
const products = [
  {
    id: 1,
    name: "自家焙煎オリジナルブレンド豆 (200g)",
    price: 1480,
    image: "images/image_49644b45.jpeg",
    description:
      "ブラジルとコロンビアの厳選豆をじっくり中深煎りに仕上げました。香ばしいナッツの風味とすっきりした後味が特徴です。",
  },
  {
    id: 2,
    name: "カフェラテベース（無糖・希釈用 500ml）",
    price: 1650,
    image: "images/image_5d9f616d.jpeg",
    description:
      "牛乳で4倍に割るだけで、お店で飲む本格的なカフェラテがご自宅で簡単に楽しめます。約12杯分。",
  },
  {
    id: 3,
    name: "オリジナルロゴ入りマグカップ",
    price: 1980,
    image: "images/ダウンロード (1).jpg",
    description:
      "温かみのある赤膚焼の陶器マグカップ。毎日のコーヒータイムに寄り添うシンプルなデザインです。",
  },
  {
    id: 4,
    name: "濃厚宇治抹茶のテリーヌショコラ",
    price: 580,
    image: "images/ダウンロード.jpg",
    description:
      "京都宇治の一番茶を贅沢に使用した、生チョコのようになめらかな口溶けの濃厚スイーツです。ギフトにも最適です。",
  },
  {
    id: 5,
    name: "店内特製ごろごろクッキー",
    price: 980,
    image: "images/cookie.jpg",
    description: "生地からこだわったMahoroba特製クッキーです！",
  },
  {
    id: 6,
    name: "フィナンシェ",
    price: 980,
    image: "images/65fbee52d5fd7.jpg",
    description:
      "奈良の字卵を使ったフィナンシェ！ぜひ当店の珈琲と一緒にお楽しみください！",
  },
];

let cart = JSON.parse(localStorage.getItem("cafe_cart")) || [];

// 初期表示
renderProductList();
updateCartBadge();

// --- 画面切り替え（グラデーションの茶色に染まるシンプル版） ---
function showPage(pageName) {
  const overlay = document.getElementById("coffee-overlay");

  if (overlay) {
    overlay.classList.remove("active");
    void overlay.offsetWidth;
    overlay.classList.add("active");
  }

  // 茶色が一番濃くなった瞬間（630ミリ秒後）に裏でページを切り替える
  setTimeout(() => {
    const pages = ["page-list", "page-detail", "page-cart"];
    pages.forEach((id) => {
      document.getElementById(id).classList.add("hidden");
    });

    const targetPage = document.getElementById("page-" + pageName);
    targetPage.classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "instant" });

    if (pageName === "cart") renderCart();
  }, 630);
}

// --- 商品一覧の描画 ---
function renderProductList() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = products
    .map(
      (p) => `
    <div class="product-card">
      <img src="${p.image}" alt="${p.name}" onclick="showDetail(${p.id})">
      <div class="product-info">
        <div>
          <div class="product-title" onclick="showDetail(${p.id})">${p.name}</div>
          <div class="product-price">¥${p.price.toLocaleString()}</div>
        </div>
        <button class="btn btn-primary" onclick="addToCart(${p.id})">カートに入れる</button>
      </div>
    </div>
  `,
    )
    .join("");
}

// --- 商品詳細ページの描画 ---
function showDetail(productId) {
  const product = products.find((p) => p.id === productId);
  const detailContent = document.getElementById("detail-content");

  detailContent.innerHTML = `
    <img src="${product.image}" alt="${product.name}">
    <div class="detail-info">
      <h2>${product.name}</h2>
      <div class="detail-price">
        ¥${product.price.toLocaleString()} <span class="detail-tax">(税込)</span>
      </div>
      <p class="detail-desc">${product.description}</p>
      <button class="btn btn-primary" onclick="addToCart(${product.id})">カートに入れる</button>
      <button class="btn btn-secondary" onclick="showPage('list')">← 商品一覧に戻る</button>
    </div>
  `;
  showPage("detail");
}

// --- カートへ追加 ---
function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    const product = products.find((p) => p.id === productId);
    cart.push({ ...product, quantity: 1 });
  }
  saveCart();
  showToast("カートに商品を追加しました！");
}

// --- カート画面の描画 ---
function renderCart() {
  const cartItemsDiv = document.getElementById("cart-items");
  const cartTotalDiv = document.getElementById("cart-total");

  if (cart.length === 0) {
    cartItemsDiv.innerHTML = "<p>現在カートに商品は入っていません。</p>";
    cartTotalDiv.innerHTML = "";
    return;
  }

  let total = 0;
  cartItemsDiv.innerHTML = cart
    .map((item, index) => {
      const subtotal = item.price * item.quantity;
      total += subtotal;
      return `
      <div class="cart-item">
        <div class="cart-item-left">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <strong>${item.name}</strong><br>
            <span>¥${item.price.toLocaleString()} × ${item.quantity}点</span>
          </div>
        </div>
        <div class="cart-item-right">
          <strong>¥${subtotal.toLocaleString()}</strong><br>
          <button class="remove-btn" onclick="removeFromCart(${index})">削除</button>
        </div>
      </div>
    `;
    })
    .join("");

  const totalCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  cartTotalDiv.innerHTML = `小計 (${totalCount}点): ¥${total.toLocaleString()}`;
}

// --- カート操作 ---
function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem("cafe_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cart-count").textContent = count;
}

function checkout() {
  if (cart.length === 0) return alert("カートが空です。");
  showToast("ご注文ありがとうございます！注文が確定しました。");
  cart = [];
  saveCart();
  showPage("list");
}
// --- まほろばニュース：選択枠が右へ移動しながらスライドする処理 ---
const allNewsTracks = document.querySelectorAll(".news-slider-track");

allNewsTracks.forEach((track) => {
  // 無限に右へ流せるよう、ニュースカードを2周分（8枚）用意しておく
  const initialCards = track.querySelectorAll(".news-slide-card");
  if (initialCards.length > 0 && initialCards.length <= 4) {
    track.innerHTML += track.innerHTML;
  }

  let isMoving = false;
  let selectedPos = 0; // 現在強調しているカードの位置（0 = 左端、1 = 真ん中）

  // 指定した位置のカードに「縁強調クラス（is-selected）」をつける関数
  function updateSelection() {
    const cards = track.querySelectorAll(".news-slide-card");
    cards.forEach((card, idx) => {
      card.classList.toggle("is-selected", idx === selectedPos);
    });
  }

  // 最初は一番左（0番目）のカードを強調しておく
  updateSelection();

  function stepRight() {
    if (isMoving) return;
    const cards = track.querySelectorAll(".news-slide-card");
    if (cards.length <= 1) return;

    // ステップ1：まだ左端（0番目）が選択されていたら、スライドせずに「右隣のカード（1番目）」へ選択枠を移動！
    if (selectedPos === 0) {
      selectedPos = 1;
      updateSelection();
      return;
    }

    // ステップ2：すでに1番目（真ん中）が選択されていたら、右隣のカードへ選択を移しつつ全体をスライド！
    isMoving = true;
    const cardWidth = cards[0].getBoundingClientRect().width + 18;

    // 左端のカードを右端（最後尾）へ回して左へスライドさせることで、選択が「右のカードへ進む」動きになる
    track.style.transition = "transform 0.6s ease-in-out";
    track.style.transform = `translateX(-${cardWidth}px)`;

    // スライド中に次のカード（2番目）へ縁強調を移動
    selectedPos = 2;
    updateSelection();

    setTimeout(() => {
      // アニメーション完了後、左端のカードを末尾へ移動して位置をリセット
      track.style.transition = "none";
      track.appendChild(cards[0]);
      track.style.transform = "translateX(0)";

      // 配列が1つ左に詰まったので、強調位置も1番目に戻して維持
      selectedPos = 1;
      updateSelection();

      isMoving = false;
    }, 600);
  }

  // 2.8秒ごとに「選択が右へ移動 → スライド」を自動実行
  let timer = setInterval(stepRight, 2800);

  // マウスを乗せている間は一時停止（クリックしやすくするため）
  track.addEventListener("mouseenter", () => clearInterval(timer));
  track.addEventListener("mouseleave", () => {
    timer = setInterval(stepRight, 2800);
  });

  // 「→」ボタンとも連動
  const section = track.closest(".news-section");
  const nextBtn = section ? section.querySelector(".news-nav-btn") : null;
  if (nextBtn) {
    nextBtn.onclick = stepRight;
  }
});
// --- オンラインメニューまでスクロールしたら背景を焦げ茶色にする ---
// --- オンラインメニュー（こげ茶エリア）に入った瞬間、背景全体もこげ茶にする ---
// --- まほろばニュースが画面の真ん中に来たら、背景をこげ茶にして上部を固定＆オンラインメニューを巻き上げる ---
let isLockedAtNews = false;

window.addEventListener("scroll", () => {
  const newsSection = document.querySelector(".news-section");
  const topArea = document.querySelector(".top-sticky-area");
  const pageList = document.getElementById("page-list");

  // 商品詳細やカート画面のときは解除
  if (!newsSection || !topArea || pageList.classList.contains("hidden")) {
    document.body.classList.remove("dark-menu-mode");
    isLockedAtNews = false;
    return;
  }

  const newsRect = newsSection.getBoundingClientRect();
  // まほろばニュースの「真ん中（中心）」のY座標を計算
  const newsCenterY = newsRect.top + newsRect.height / 2;
  // 画面の高さの真ん中（50%の位置）
  const screenCenterY = window.innerHeight * 0.5;

  // ニュースの真ん中が画面の真ん中より上までスクロールされた瞬間
  if (newsCenterY <= screenCenterY) {
    if (!isLockedAtNews) {
      // 固定する瞬間の topArea の位置を記録して、ガクッと動かずその場でピタッと止める
      const currentTop = topArea.getBoundingClientRect().top;
      topArea.style.setProperty("--sticky-top", `${currentTop}px`);
      document.body.classList.add("dark-menu-mode");
      isLockedAtNews = true;
    }
  } else {
    // 上にスクロールして戻ったら固定と背景色を解除
    if (isLockedAtNews) {
      document.body.classList.remove("dark-menu-mode");
      topArea.style.removeProperty("--sticky-top");
      isLockedAtNews = false;
    }
  }
});

// --- OKボタン不要！自動で流れて薄くなる通知を出す関数 ---
// --- OKボタン不要！自動で流れて薄くなる通知（連続押し時は1つに上書き） ---
function showToast(message) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  // ★ すでに表示中の通知があれば即座に消して、下に連ならないようにする
  container.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = "cafe-toast";
  toast.textContent = message;
  container.appendChild(toast);

  // アニメーション終了後（3.2秒後）にHTML要素を削除
  setTimeout(() => {
    if (toast.parentNode === container) {
      toast.remove();
    }
  }, 3200);
}
// --- ホームページに入ったときのオープニング演出（茶色の幕＋鹿・鳥・花） ---

// --- ホームページに入ったときのオープニング演出（初回訪問時のみ再生） ---
(function () {
  const splash = document.getElementById("opening-splash");
  if (!splash) return;

  // すでにこのタブで一度見ていたら、即座に幕を消してスキップする
  if (sessionStorage.getItem("mahoroba_opening_shown")) {
    splash.remove();
    return;
  }
  // 初回表示の記録を保存（ブラウザのタブを閉じるまで有効）
  sessionStorage.setItem("mahoroba_opening_shown", "true");

  // 1. 中央のロゴテキストを追加
  const logoText = document.createElement("div");
  logoText.className = "opening-logo-text";
  logoText.textContent = "まほろば CAFE";
  splash.appendChild(logoText);

  // 2. 駆け抜ける「鹿」の優雅なシルエット
  const deer = document.createElement("div");
  deer.className = "splash-item splash-deer";
  deer.innerHTML = `
    <svg viewBox="0 0 140 110" fill="currentColor">
      <path d="M98 34 C99 24, 104 16, 111 11 M103 22 C108 20, 113 18, 116 15 M101 27 C97 23, 94 19, 93 15" 
            stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M93 35 C92 25, 95 17, 100 12 M94 23 C90 20, 87 17, 86 14" 
            stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path d="M116 38 
               C119 39, 120 42, 117 44 
               C113 46, 107 46, 103 45 
               C99 51, 96 58, 95 65 
               C103 70, 112 75, 121 77 
               C123 78, 123 81, 120 81 
               C110 80, 100 76, 91 71 
               C89 79, 91 88, 95 96 
               C96 98, 93 100, 91 98 
               C86 89, 83 79, 83 70 
               C73 72, 61 72, 50 70 
               C43 79, 34 88, 23 95 
               C21 96, 19 94, 21 92 
               C30 84, 38 76, 43 67 
               C36 73, 26 78, 15 80 
               C12 80, 12 77, 15 76 
               C25 73, 34 67, 40 60 
               C37 56, 36 51, 38 47 
               C33 45, 30 41, 33 39 
               C36 38, 40 42, 42 45 
               C54 47, 70 47, 84 44 
               C90 38, 95 33, 101 32 
               C98 28, 95 25, 97 24 
               C100 23, 104 27, 106 31 
               C110 32, 114 35, 116 38 Z"/>
    </svg>
  `;
  splash.appendChild(deer);

  // 3. 飛び交う「鳥」のシルエット（3羽・60%速度でゆったり飛び抜ける）
  const birdPositions = [
    { top: "26%", left: "-70px", delay: "0.15s", dur: "4.5s" },
    { top: "38%", left: "-100px", delay: "0.55s", dur: "4.8s" },
    { top: "20%", left: "-50px", delay: "0.9s", dur: "4.3s" },
  ];

  birdPositions.forEach((pos) => {
    const bird = document.createElement("div");
    bird.className = "splash-item splash-bird";
    bird.style.top = pos.top;
    bird.style.left = pos.left;
    bird.style.setProperty("--delay", pos.delay);
    bird.style.setProperty("--dur", pos.dur);
    bird.innerHTML = `
      <svg viewBox="0 0 64 64" fill="currentColor">
        <path d="M6 34 C18 22, 28 24, 34 32 C40 20, 50 14, 60 16 C50 24, 44 32, 42 38 C50 38, 56 42, 58 46 C48 44, 40 44, 34 42 C26 48, 16 48, 8 44 C16 42, 22 38, 24 34 C18 34, 12 34, 6 34 Z"/>
      </svg>
    `;
    splash.appendChild(bird);
  });

   // 4. 舞い散る「花」を18個ランダム生成（上から自然に広がりながらゆっくり落ちる）
  const flowerColors = ["#f4a4b8", "#fbd0d9", "#e6b450", "#fff0f5"];
  for (let i = 0; i < 18; i++) {
    const flower = document.createElement("div");
    flower.className = "splash-item splash-flower";
    const leftPos = 15 + Math.random() * 70;
    // ★ 発生位置をもう少しだけ低くする（上から10vh〜30vhあたり）
    const topPos = 10 + Math.random() * 20;

    const size = 26 + Math.random() * 20;
    const delay = Math.random() * 0.7;
    const dur = 4.8 + Math.random() * 1.4;
    const spreadDirection = leftPos < 50 ? -1 : 1;
    const sway = spreadDirection * (35 + Math.random() * 65);
    const color = flowerColors[i % flowerColors.length];

    flower.style.left = `${leftPos}vw`;
    flower.style.top = `${topPos}vh`;
    flower.style.setProperty("--size", `${size}px`);
    flower.style.setProperty("--delay", `${delay}s`);
    flower.style.setProperty("--dur", `${dur}s`);
    flower.style.setProperty("--sway", `${sway}px`);
    flower.style.setProperty("--color", color);

    flower.innerHTML = `
      <svg viewBox="0 0 64 64" fill="currentColor">
        <path d="M32 4 C37 14, 38 22, 32 28 C26 22, 27 14, 32 4 Z"/>
        <path d="M58 23 C49 30, 41 32, 34 28 C38 21, 46 19, 58 23 Z"/>
        <path d="M48 54 C39 48, 34 41, 35 33 C43 34, 48 41, 48 54 Z"/>
        <path d="M16 54 C16 41, 21 34, 29 33 C30 41, 25 48, 16 54 Z"/>
        <path d="M6 23 C18 19, 26 21, 30 28 C23 32, 15 30, 6 23 Z"/>
        <circle cx="32" cy="30" r="4" fill="#fff9f0"/>
      </svg>
    `;
    splash.appendChild(flower);
  }

  // 5. アニメーション完了後（3.8秒後）に幕をDOMから完全削除
  setTimeout(() => {
    splash.remove();
  }, 3800);
})();
