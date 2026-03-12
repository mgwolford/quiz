(() => {
  let responses = [];

  const intro = document.querySelector(".quiz-intro");
  const questions = Array.from(document.querySelectorAll(".quiz-question"));
  const results = Array.from(document.querySelectorAll(".quiz-result"));

  // Hide all questions and results at load (intro is visible)
  questions.forEach((q) => q.setAttribute("hidden", ""));
  results.forEach((r) => r.setAttribute("hidden", ""));

  function show(el) {
    el.removeAttribute("hidden");
  }

  function hide(el) {
    el.setAttribute("hidden", "");
  }

  // Helper: setup button active states and accessibility (works with native <button> or link)
  function setupButton(button, onClickHandler) {
    if (!button) return;

    button.setAttribute("tabindex", "0");
    if (button.tagName !== "BUTTON") {
      button.setAttribute("role", "button");
    }

    let lastTouchTime = 0;

    const addActive = () => button.classList.add("active");
    const removeActive = () => {
      setTimeout(() => button.classList.remove("active"), 100);
    };

    button.addEventListener("mousedown", addActive);
    button.addEventListener("mouseup", removeActive);
    button.addEventListener("mouseleave", () => button.classList.remove("active"));

    button.addEventListener(
      "touchstart",
      (e) => {
        lastTouchTime = Date.now();
        addActive(e);
      },
      { passive: false }
    );
    button.addEventListener(
      "touchend",
      (e) => {
        e.preventDefault();
        removeActive();
        onClickHandler(e);
      },
      { passive: false }
    );
    button.addEventListener("touchcancel", () => button.classList.remove("active"));

    button.addEventListener("click", (e) => {
      const timeSinceTouch = Date.now() - lastTouchTime;
      if (timeSinceTouch > 499) {
        onClickHandler(e);
      } else {
        e.preventDefault();
        lastTouchTime = 0;
        return;
      }
    });

    button.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        button.classList.add("active");
        onClickHandler(e);
        setTimeout(() => button.classList.remove("active"), 150);
      }
    });
  }

  // Start quiz button
  const startBtn = document.querySelector(".quiz-intro .quiz-start-btn");
  if (startBtn) {
    setupButton(startBtn, startQuiz);
  }

  function startQuiz() {
    hide(intro);
    show(questions[0]);
    scrollToTop();
  }

  function nextQuestion(questionIndex) {
    hide(questions[questionIndex - 1]);
    show(questions[questionIndex]);
    scrollToTop();
  }

  // Quiz answer buttons
  questions.forEach((question, questionIndex) => {
    const options = question.querySelectorAll(".quiz-option");
    options.forEach((option, optionIndex) => {
      const handleClick = () => {
        responses.push(optionIndex + 1);
        const isLastQuestion = questionIndex >= questions.length - 1;
        if (isLastQuestion) {
          showResult();
        } else {
          nextQuestion(questionIndex + 1);
        }
      };
      setupButton(option, handleClick);
    });
  });

  function showResult() {
    hide(questions[questions.length - 1]);
    const modeResult = mode(responses);
    if (modeResult.length === 1) {
      // mode returns 1-based answer index; data-result is 0-based (0–4)
      const resultIndex = String(modeResult[0] - 1);
      const resultEl = results.find((r) => r.getAttribute("data-result") === resultIndex);
      if (resultEl) show(resultEl);
    } else {
      const tieResult = results.find((r) => r.getAttribute("data-result") === "5");
      if (tieResult) show(tieResult);
    }
    scrollToTop();
  }

  function mode(arr) {
    if (arr.filter((x, index) => arr.indexOf(x) === index).length === arr.length) {
      return arr;
    }
    return mode(
      arr
        .sort((x, index) => x - index)
        .map((x, index) => (arr.indexOf(x) !== index ? x : null))
        .filter((x) => x != null)
    );
  }

  function scrollToTop() {
    window.scroll({ top: 0, left: 0, behavior: "smooth" });
  }
})();
