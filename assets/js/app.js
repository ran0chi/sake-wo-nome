const roulette = document.getElementById("roulette");
const spinButton = document.getElementById("spin-button");
const againButton = document.getElementById("again-button");
const result = document.getElementById("result");
const statusText = document.getElementById("status");
const drawCount = document.getElementById("draw-count");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");
let drawNumber = 1;
let rotation = 0;
let spinning = false;

const messages = [
  "統計的に見て、今夜は外出に適した運気です。なお統計の詳細は非公開です。",
  "あなたの潜在意識は、すでに今夜の予定を決めているようです。",
  "運命はあなたの背中を押しています。押す方向については諸説あります。",
  "本日の星回りは良好です。帰宅時刻については星も把握していません。"
];

function openModal(title, text) {
  modalTitle.textContent = title;
  modalText.textContent = text;
  modal.classList.remove("hidden");
}
function closeModal() {
  modal.classList.add("hidden");
}
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-ok").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

function spin() {
  if (spinning) return;
  spinning = true;
  spinButton.disabled = true;
  result.classList.add("hidden");
  statusText.textContent = "運命を照会しています……公平な抽選を実施中……";

  // 2択に見えるが、着地点は常に「飲みに行く」側に固定。
  // ルーレットの回転演出だけをランダムに変えている。
  const extraTurns = 5 + Math.floor(Math.random() * 4);
  rotation += extraTurns * 360 + 35;
  roulette.style.transform = `rotate(${rotation}deg)`;

  window.setTimeout(() => {
    statusText.textContent = "抽選が完了しました。運命が確定しました。";
    document.querySelector(".result-title").textContent = "飲みに行く";
    document.getElementById("result-message").textContent = messages[Math.floor(Math.random() * messages.length)];
    result.classList.remove("hidden");
    drawCount.textContent = `DRAW NO. ${String(drawNumber).padStart(4, "0")}`;
    drawNumber += 1;
    spinButton.disabled = false;
    spinning = false;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, 4400);
}
spinButton.addEventListener("click", spin);
againButton.addEventListener("click", spin);

const featureResponses = {
  review: ["再審査結果：原判定を支持します。", "審査委員会による慎重な協議の結果、当初の判定に誤りは認められませんでした。\n結論：飲みに行く。"],
  drink: ["本日のラッキー酒", "本日のラッキー酒は「水」です。\n最初の一杯も、その後の水分補給も大切に。"],
  excuse: ["言い訳生成結果", "「今日は少しだけ顔を出す予定です。\nなお、帰宅時刻については現時点で確約できる状況にありません。」"],
  return: ["帰宅時刻予測", "予測結果：未定\n精度：自信ありげな表情に反比例\n備考：終電・交通手段を先に確認してください。"],
  reason: ["行かない理由・審査結果", "ご入力いただいた理由を慎重に審査しました。\n結論：その理由はもっともです。今日は行かない選択も尊重されます。\n\n※このシステムは飲みに行くことを強制しません。"],
  economy: ["架空の経済効果・試算結果", "あなたが街に出た場合の架空の経済波及効果：推定 8,640円\n算出根拠：雰囲気\n信頼区間：かなり広い"]
};

document.querySelectorAll("[data-feature]").forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.feature;
    if (key === "reason") {
      const reason = document.getElementById("reason-input").value.trim();
      if (!reason) {
        openModal("入力内容をご確認ください", "まずは「行かない理由」を入力してください。");
        return;
      }
      openModal(featureResponses.reason[0], `入力内容：「${reason}」\n\n${featureResponses.reason[1]}`);
      return;
    }
    openModal(featureResponses[key][0], featureResponses[key][1]);
  });
});

document.getElementById("certificate-button").addEventListener("click", () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = 1080;
  canvas.height = 1350;
  ctx.fillStyle = "#090b10";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = "#d8b66d";
  ctx.lineWidth = 3;
  ctx.strokeRect(55, 55, 970, 1240);
  ctx.strokeStyle = "#8d713e";
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, 936, 1206);
  ctx.textAlign = "center";
  ctx.fillStyle = "#d8b66d";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("OFFICIAL DESTINY CERTIFICATE", 540, 190);
  ctx.fillStyle = "#f4f1e9";
  ctx.font = "bold 54px serif";
  ctx.fillText("今夜の運命", 540, 380);
  ctx.fillStyle = "#f1d99c";
  ctx.font = "bold 88px serif";
  ctx.fillText("飲みに行く", 540, 650);
  ctx.fillStyle = "#aeb4bd";
  ctx.font = "27px sans-serif";
  ctx.fillText("厳正なる抽選の結果、上記の通り決定しました。", 540, 790);
  ctx.fillStyle = "#d8b66d";
  ctx.font = "24px sans-serif";
  ctx.fillText(new Date().toLocaleDateString("ja-JP"), 540, 1040);
  ctx.font = "22px sans-serif";
  ctx.fillText("DESTINY DECISION SYSTEM", 540, 1160);
  ctx.fillStyle = "#8d713e";
  ctx.font = "18px sans-serif";
  ctx.fillText("本証明書はジョークです。", 540, 1215);

  const link = document.createElement("a");
  link.download = "今夜の運命_証明書.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

drawCount.textContent = `DRAW NO. ${String(drawNumber).padStart(4, "0")}`;
