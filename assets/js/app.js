
// ========================================
// 共通処理
// ========================================

const $ = (id) => document.getElementById(id);

const screens = document.querySelectorAll(".screen");

function route() {
  const id = (location.hash || "#home").slice(1);

  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === id);
  });

  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();

document.querySelectorAll("[data-home]").forEach((button) => {
  button.addEventListener("click", () => {
    location.hash = "home";
  });
});


// ========================================
// 偏りを抑えたランダム抽選
// ========================================

function randomInt(max) {
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const array = new Uint32Array(1);

  let value;

  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);

  return value % max;
}


// ========================================
// ルーレット回転処理
// ========================================

function animateWheel(element, finalOffset = null) {
  return new Promise((resolve) => {

    // 前回の回転角度をリセット
    element.style.transition = "none";
    element.style.transform = "rotate(0deg)";

    // ブラウザにリセットを反映させる
    void element.offsetWidth;

    // 最低8周、最大12周
    const rotations = 8 + randomInt(5);

    // 指定された停止角度があれば使用
    const offset = finalOffset !== null
      ? finalOffset
      : randomInt(360);

    const finalAngle = rotations * 360 + offset;

    requestAnimationFrame(() => {
      element.style.transition =
        "transform 4.2s cubic-bezier(.12,.72,.12,1)";

      element.style.transform =
        `rotate(${finalAngle}deg)`;
    });

    // 回転アニメーション終了後に次の処理へ
    setTimeout(resolve, 4350);
  });
}


// ========================================
// 結果の保存
// ========================================

const outcomes = {
  go: null,
  drink: null,
  who: null
};

function setShareEnabled(id, enabled) {
  $(id).disabled = !enabled;
}


// ========================================
// ルーレット1
// 飲みに行く？行かない？
// ========================================

$("go-spin").addEventListener("click", async () => {
  const button = $("go-spin");

  button.disabled = true;
  setShareEnabled("go-share", false);

  $("go-result").textContent = "抽選中…";

  // 「飲みに行く」の区画中央を上の矢印に合わせる
  await animateWheel($("go-wheel"), 0);

  // 結果は必ず飲みに行く
  outcomes.go = "飲みに行く";

  $("go-result").textContent = "飲みに行く！";

  setShareEnabled("go-share", true);

  button.disabled = false;
});


// ========================================
// ルーレット2
// 何を飲む？
// ========================================

const drinks = [
  "シャンパン",
  "アネホ",
  "ハブ",
  "鏡月"
];

$("drink-spin").addEventListener("click", async () => {
  const button = $("drink-spin");

  button.disabled = true;
  setShareEnabled("drink-share", false);

  $("drink-result").textContent = "抽選中…";

  // 4種類から等確率で抽選
  const selectedIndex = randomInt(drinks.length);
  const selectedDrink = drinks[selectedIndex];

  // 各区画の中央角度
  // CSSの conic-gradient(from -90deg) に対応
  const centerAngles = [
    -88.2,  // シャンパン
    -59.4,  // アネホ
    -5.4,   // ハブ
    145.8   // 鏡月
  ];

  // 当選区画の中央を上の矢印に合わせる
  const stopAngle =
    (360 - centerAngles[selectedIndex] + 360) % 360;

  await animateWheel(
    $("drink-wheel"),
    stopAngle
  );

  outcomes.drink = selectedDrink;

  $("drink-result").textContent =
    `今夜は「${selectedDrink}」！`;

  setShareEnabled("drink-share", true);

  button.disabled = false;
});


// ========================================
// ルーレット3
// 誰が飲む？
// ========================================

let players = [];

const wheelColors = [
  "#c49a4e",
  "#76517f",
  "#b85e43",
  "#477f83",
  "#a66b8c",
  "#667d49",
  "#47709a",
  "#a18a53",
  "#9b5c5c",
  "#657080",
  "#8b714f",
  "#6e638f"
];


// ----------------------------------------
// HTMLエスケープ
// ----------------------------------------

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[char];
  });
}


// ----------------------------------------
// 名前入力欄の生成
// ----------------------------------------

function createNameFields() {
  const count = Number($("count").value);

  $("names").innerHTML = "";

  for (let i = 0; i < count; i++) {
    const input = document.createElement("input");

    input.type = "text";
    input.className = "name-input";
    input.maxLength = 16;

    // 初期値は空欄
    input.value = "";

    // 入力例だけ表示
    input.placeholder = `${i + 1}人目の名前`;

    $("names").appendChild(input);
  }
}

$("count").addEventListener("change", createNameFields);

// 初期表示
createNameFields();


// ----------------------------------------
// 円周上の座標計算
// ----------------------------------------

function polarPoint(cx, cy, radius, degrees) {
  const radians = degrees * Math.PI / 180;

  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians)
  };
}


// ----------------------------------------
// 参加者ルーレットの描画
// ----------------------------------------

function createParticipantWheel(names) {
  const count = names.length;
  const anglePerPerson = 360 / count;

  let svg = `
    <svg viewBox="0 0 300 300"
         role="img"
         aria-label="参加者ルーレット">
  `;

  names.forEach((name, index) => {
    const startAngle = -90 + index * anglePerPerson;
    const endAngle = startAngle + anglePerPerson;

    const start = polarPoint(150, 150, 140, startAngle);
    const end = polarPoint(150, 150, 140, endAngle);

    const largeArc = anglePerPerson > 180 ? 1 : 0;

    const color = wheelColors[index % wheelColors.length];

    // 扇形の描画
    svg += `
      <path
        d="
          M 150 150
          L ${start.x} ${start.y}
          A 140 140 0 ${largeArc} 1 ${end.x} ${end.y}
          Z
        "
        fill="${color}"
        stroke="#17161a"
        stroke-width="2"
      />
    `;

    // 名前の表示位置
    const middleAngle = startAngle + anglePerPerson / 2;

    const textPosition = polarPoint(
      150,
      150,
      94,
      middleAngle
    );

    // 名前が逆さまになりにくいように角度調整
    let textRotation = middleAngle + 90;

    if (textRotation > 90 && textRotation < 270) {
      textRotation += 180;
    }

    // 長い名前は文字を少し小さくする
    let fontSize = 14;

    if (name.length > 9) {
      fontSize = 10;
    } else if (name.length > 6) {
      fontSize = 12;
    }

    svg += `
      <text
        x="${textPosition.x}"
        y="${textPosition.y}"
        fill="#ffffff"
        font-size="${fontSize}"
        font-weight="700"
        text-anchor="middle"
        dominant-baseline="middle"
        transform="
          rotate(
            ${textRotation}
            ${textPosition.x}
            ${textPosition.y}
          )
        "
      >
        ${escapeHTML(name)}
      </text>
    `;
  });

  svg += "</svg>";

  // 中央のGOボタン
  svg += `
    <div class="wheel-center">GO</div>
  `;

  $("who-wheel").innerHTML = svg;
}


// ----------------------------------------
// 参加者設定を確定
// ----------------------------------------

$("prepare").addEventListener("click", () => {
  const inputs = [
    ...$("names").querySelectorAll("input")
  ];

  players = inputs.map((input, index) => {
    const name = input.value.trim();

    // 空欄の場合だけ自動的に番号を割り当てる
    return name || `${index + 1}人目`;
  });

  // 設定画面を隠す
  $("setup").classList.add("hidden");

  // ルーレット画面を表示
  $("game").classList.remove("hidden");

  // 参加者一覧を表示
  $("chips").innerHTML = players.map((name, index) => {
    const color = wheelColors[index % wheelColors.length];

    return `
      <span
        class="participant-chip"
        data-index="${index}"
        style="border-color:${color}"
      >
        ${escapeHTML(name)}
      </span>
    `;
  }).join("");

  // 盤面を生成
  createParticipantWheel(players);

  $("who-result").textContent = "誰が当たるかな？";

  outcomes.who = null;

  setShareEnabled("who-share", false);
});


// ----------------------------------------
// 参加者の変更
// ----------------------------------------

$("edit").addEventListener("click", () => {
  $("game").classList.add("hidden");

  $("setup").classList.remove("hidden");
});


// ----------------------------------------
// 参加者ルーレットの抽選
// ----------------------------------------

$("who-spin").addEventListener("click", async () => {
  const button = $("who-spin");

  button.disabled = true;

  setShareEnabled("who-share", false);

  $("who-result").textContent = "抽選中…";

  // 当選者を等確率で決定
  const winnerIndex = randomInt(players.length);

  const anglePerPerson = 360 / players.length;

  // 当選者の区画中央の角度
  const middleAngle =
    -90 + (winnerIndex + 0.5) * anglePerPerson;

  // 当選者の区画中央を上の矢印に合わせる
  const stopAngle =
    (270 - middleAngle + 360) % 360;

  await animateWheel(
    $("who-wheel"),
    stopAngle
  );

  const winner = players[winnerIndex];

  outcomes.who = winner;

  $("who-result").textContent =
    `${winner} が当たり！`;

  // 当選者のチップを強調
  document.querySelectorAll(".participant-chip").forEach((chip, index) => {
    chip.classList.toggle(
      "winner",
      index === winnerIndex
    );
  });

  setShareEnabled("who-share", true);

  button.disabled = false;
});


// ========================================
// Instagramストーリー画像の生成
// ========================================

async function createStory(kind) {
  const result = outcomes[kind];

  if (!result) {
    return;
  }

  const titles = {
    go: "今夜の決断",
    drink: "今夜のお酒",
    who: "飲む人、決定！"
  };

  const subtitles = {
    go: "ルーレットの結果",
    drink: "ルーレットが選んだお酒",
    who: "次に飲むのはこの人"
  };

  // 1080×1920のストーリーサイズ
  const canvas = document.createElement("canvas");

  canvas.width = 1080;
  canvas.height = 1920;

  const ctx = canvas.getContext("2d");

  // 背景
  const gradient = ctx.createLinearGradient(
    0, 0, 1080, 1920
  );

  gradient.addColorStop(0, "#29212c");
  gradient.addColorStop(1, "#101014");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1920);

  // 枠
  ctx.strokeStyle = "#d9b76d";
  ctx.lineWidth = 3;

  ctx.strokeRect(60, 60, 960, 1800);

  // ロゴ
  ctx.textAlign = "center";

  ctx.fillStyle = "#d9b76d";
  ctx.font = "bold 30px sans-serif";

  ctx.fillText("飲みの運命", 540, 360);

  // タイトル
  ctx.fillStyle = "#f8f6f1";
  ctx.font = "bold 66px sans-serif";

  ctx.fillText(titles[kind], 540, 650);

  // サブタイトル
  ctx.fillStyle = "#aaaaaa";
  ctx.font = "36px sans-serif";

  ctx.fillText(subtitles[kind], 540, 760);

  // 結果
  ctx.fillStyle = "#f4d99a";
  ctx.font = "bold 88px sans-serif";

  // 長い結果は折り返す
  const lines = [];
  let line = "";

  for (const char of result) {
    if (ctx.measureText(line + char).width > 900) {
      lines.push(line);
      line = char;
    } else {
      line += char;
    }
  }

  if (line) {
    lines.push(line);
  }

  lines.forEach((text, index) => {
    const y =
      1050 + (index - (lines.length - 1) / 2) * 120;

    ctx.fillText(text, 540, y);
  });

  // 下部メッセージ
  ctx.fillStyle = "#999999";
  ctx.font = "26px sans-serif";

  ctx.fillText("今夜もほどほどに。", 540, 1640);

  // PNG化
  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });

  if (!blob) {
    alert("画像の作成に失敗しました。");
    return;
  }

  const file = new File(
    [blob],
    "nomi-no-unmei.png",
    { type: "image/png" }
  );

  // 共有機能に対応している場合
  if (
    navigator.canShare &&
    navigator.canShare({ files: [file] }) &&
    navigator.share
  ) {
    try {
      await navigator.share({
        files: [file],
        title: "飲みの運命",
        text: result
      });

      return;

    } catch (error) {
      // ユーザーが共有をキャンセルした場合
      if (error.name === "AbortError") {
        return;
      }
    }
  }

  // 共有できない場合は画像を保存
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "nomi-no-unmei-story.png";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  alert(
    "画像を保存しました。Instagramのストーリーズから画像を選択してください。"
  );
}


// ========================================
// ストーリー共有ボタン
// ========================================

$("go-share").addEventListener("click", () => {
  createStory("go");
});

$("drink-share").addEventListener("click", () => {
  createStory("drink");
});

$("who-share").addEventListener("click", () => {
  createStory("who");
});
