const terms = {
  coupon: 6,
  knockIn: 60,
  early: [
    { id: "6", month: "6개월", standard: 90 },
    { id: "12", month: "12개월", standard: 85 },
    { id: "18", month: "18개월", standard: 80 },
  ],
  maturity: { id: "Maturity", month: "만기", standard: 75 },
};

const priceInputs = {
  6: document.querySelector("#price6"),
  12: document.querySelector("#price12"),
  18: document.querySelector("#price18"),
  Maturity: document.querySelector("#priceMaturity"),
};

const valueLabels = {
  6: document.querySelector("#price6Value"),
  12: document.querySelector("#price12Value"),
  18: document.querySelector("#price18Value"),
  Maturity: document.querySelector("#priceMaturityValue"),
};

const bars = {
  6: document.querySelector("#bar6"),
  12: document.querySelector("#bar12"),
  18: document.querySelector("#bar18"),
  Maturity: document.querySelector("#barMaturity"),
};

const resultBadge = document.querySelector("#resultBadge");
const resultTitle = document.querySelector("#resultTitle");
const resultText = document.querySelector("#resultText");
const lossText = document.querySelector("#lossText");
const checklistInputs = document.querySelectorAll(".checklist input");
const checkCount = document.querySelector("#checkCount");
const checkAdviceTitle = document.querySelector("#checkAdviceTitle");
const checkAdviceText = document.querySelector("#checkAdviceText");

function clampBar(value) {
  return Math.max(0, Math.min(100, Number(value)));
}

function readPrices() {
  return {
    6: Number(priceInputs[6].value),
    12: Number(priceInputs[12].value),
    18: Number(priceInputs[18].value),
    Maturity: Number(priceInputs.Maturity.value),
  };
}

function setResult({ badge, title, text, loss, tone }) {
  resultBadge.textContent = badge;
  resultTitle.textContent = title;
  resultText.textContent = text;
  lossText.textContent = loss;
  resultBadge.style.background = tone;
}

function updateBars(prices) {
  Object.entries(prices).forEach(([id, value]) => {
    valueLabels[id].textContent = value;
    bars[id].style.width = `${clampBar(value)}%`;
    bars[id].style.background = value <= terms.knockIn ? "var(--red)" : "var(--blue)";
  });
}

function findEarlyRedemption(prices) {
  return terms.early.find((event) => prices[event.id] >= event.standard);
}

function updateSimulator() {
  const prices = readPrices();
  const lowestPrice = Math.min(prices[6], prices[12], prices[18], prices.Maturity);
  const touchedKnockIn = lowestPrice <= terms.knockIn;
  const earlyEvent = findEarlyRedemption(prices);

  updateBars(prices);

  if (earlyEvent) {
    setResult({
      badge: "조기상환 성공",
      title: `${earlyEvent.month}에 기준을 넘었습니다`,
      text: `${earlyEvent.month} 가격이 ${prices[earlyEvent.id]}입니다. 기준 ${earlyEvent.standard}보다 높으므로 이 예시에서는 원금과 수익을 받고 끝납니다.`,
      loss: `예상 결과: 원금 + 수익 예시 연 ${terms.coupon}%`,
      tone: "var(--green)",
    });
    return;
  }

  if (prices.Maturity >= terms.maturity.standard) {
    setResult({
      badge: "만기 조건 충족",
      title: "중간 조기상환은 아니지만 마지막 기준은 넘었습니다",
      text: `중간 평가에서는 조기상환 기준을 넘지 못했습니다. 하지만 마지막 가격 ${prices.Maturity}가 기준 ${terms.maturity.standard}보다 높아서 이 예시에서는 원금과 수익을 받을 수 있습니다.`,
      loss: `예상 결과: 원금 + 수익 예시 연 ${terms.coupon}%`,
      tone: "var(--blue)",
    });
    return;
  }

  if (!touchedKnockIn) {
    setResult({
      badge: "조건 추가 확인",
      title: "수익 기준은 넘지 못했지만 위험선 아래로는 가지 않았습니다",
      text: `가장 낮은 가격은 ${lowestPrice}입니다. 위험선 ${terms.knockIn}보다 높습니다. 일부 ELS는 이런 경우 원금 상환이 가능하지만, 실제 상품은 설명서를 꼭 봐야 합니다.`,
      loss: "예상 결과: 상품 조건에 따라 원금 상환 가능",
      tone: "#b88913",
    });
    return;
  }

  setResult({
    badge: "손실 가능성 점검",
    title: "위험선 아래로 내려갔고 마지막 기준도 충족하지 못했습니다",
    text: `가장 낮은 가격이 ${lowestPrice}로 위험선 ${terms.knockIn} 이하입니다. 마지막 가격 ${prices.Maturity}도 기준 ${terms.maturity.standard}보다 낮습니다. 이 예시에서는 손실이 날 수 있으므로 조건을 더 자세히 봐야 합니다.`,
    loss: `예상 상환액: 원금의 ${prices.Maturity}%`,
    tone: "var(--red)",
  });
}

Object.values(priceInputs).forEach((input) => {
  input.addEventListener("input", updateSimulator);
});

function updateChecklistAdvice() {
  const total = checklistInputs.length;
  const checked = [...checklistInputs].filter((input) => input.checked).length;

  checkCount.textContent = `${checked}/${total} 확인`;

  if (checked <= 2) {
    checkAdviceTitle.textContent = "아직은 상품 설명서를 더 봐야 합니다";
    checkAdviceText.textContent = "ELS는 수익률보다 조건을 먼저 봐야 합니다. 예금이 아니라는 점, 원금 손실 가능성, 기준 가격부터 다시 확인해 보세요.";
    return;
  }

  if (checked <= 5) {
    checkAdviceTitle.textContent = "기본 구조는 이해하기 시작했습니다";
    checkAdviceText.textContent = "좋아요. 이제 조기상환 기준, 손실 가능성이 커지는 가격, 만기 조건까지 이어서 확인하면 더 안전하게 판단할 수 있습니다.";
    return;
  }

  checkAdviceTitle.textContent = "조건을 꽤 꼼꼼히 확인했습니다";
  checkAdviceText.textContent = "체크를 많이 했더라도 실제 투자를 결정했다는 뜻은 아닙니다. 마지막에는 상품설명서와 공식 자료를 보고, 이해 안 되는 조건은 반드시 다시 물어봐야 합니다.";
}

checklistInputs.forEach((input) => {
  input.addEventListener("change", updateChecklistAdvice);
});

document.querySelectorAll(".quiz-card").forEach((card) => {
  card.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const isCorrect = button.dataset.choice === card.dataset.answer;
      card.classList.toggle("correct", isCorrect);
      card.classList.toggle("wrong", !isCorrect);
    });
  });
});

document.querySelector("#printBtn").addEventListener("click", () => {
  window.print();
});

updateSimulator();
updateChecklistAdvice();
