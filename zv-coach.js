
/*
 * ZANVO — ZVCoach v1.0.0
 * Standalone Vanilla JavaScript module
 * No dependencies | No framework | No API secrets
 *
 * Server endpoint:
 * POST /api/zv-coach
 *
 * Request:
 * {
 *   action: "chat" | "correct",
 *   text: "...",
 *   language: "ku" | "en"
 * }
 *
 * Response:
 * {
 *   success: true,
 *   answer: "...",
 *   correction: "...",
 *   explanation: "..."
 * }
 */

(function (window, document) {
  "use strict";

  if (window.ZVCoach) return;

  const CONFIG = Object.freeze({
    version: "1.0.0",

    endpoint: "/api/zv-coach",

    timeout: 15000,

    defaultLanguage: "ku",

    quotaKey: "zv_coach_v1_quota",

    plans: {
      free: {
        daily: 20,
        perMinute: 5,
        label: "Free"
      },

      premium: {
        daily: 300,
        perMinute: 20,
        label: "Premium — $6/month"
      }
    },

    modalId: "zv-coach-modal",

    launcherId: "zv-coach-launcher"
  });

  const state = {
    language: CONFIG.defaultLanguage,

    plan: "free",

    context: {},

    mounted: false,

    destroyed: false,

    modal: null,

    launcher: null,

    modalController: null,

    launcherController: null,

    speech: null,

    memoryQuota: null
  };

  const $ = (tag, className, text) => {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  };

  function getLanguage() {
    return state.language === "en" ? "en" : "ku";
  }

  function t(ku, en) {
    return getLanguage() === "ku" ? ku : en;
  }

  function getPlanLimits() {
    return CONFIG.plans[
      state.plan === "premium" ? "premium" : "free"
    ];
  }

  /*
   * Quota is only a client-side UX safeguard.
   * The server MUST enforce its own quota.
   * Only this module's own namespaced key is accessed.
   */

  function readQuota() {
    const today = new Date().toISOString().slice(0, 10);

    try {
      const raw = localStorage.getItem(CONFIG.quotaKey);

      const saved = raw ? JSON.parse(raw) : null;

      if (saved && saved.date === today) {
        return saved;
      }
    } catch (_) {}

    return {
      date: today,
      daily: 0,
      requests: []
    };
  }

  function saveQuota(quota) {
    state.memoryQuota = quota;

    try {
      localStorage.setItem(
        CONFIG.quotaKey,
        JSON.stringify(quota)
      );
    } catch (_) {
      // Continue with in-memory quota.
    }
  }

  function checkQuota() {
    const limits = getPlanLimits();
    const quota = readQuota();
    const now = Date.now();

    quota.requests = quota.requests.filter(
      timestamp => now - timestamp < 60000
    );

    if (quota.daily >= limits.daily) {
      return {
        allowed: false,
        reason: "daily",
        message: t(
          "سنووری ڕۆژانەی بەکارهێنانت تەواو بووە. دەتوانیت سبەی دووبارە بەکاری بهێنیت یان پلانی Premium هەڵبژێریت.",
          "Your daily limit has been reached. Try again tomorrow or choose Premium."
        )
      };
    }

    if (quota.requests.length >= limits.perMinute) {
      return {
        allowed: false,
        reason: "minute",
        message: t(
          "تکایە چاوەڕێیەکی کورت بکە و دووبارە هەوڵ بدە.",
          "Please wait a moment before making another request."
        )
      };
    }

    return {
      allowed: true,
      quota
    };
  }

  function consumeQuota() {
    const result = checkQuota();

    if (!result.allowed) return result;

    result.quota.daily += 1;
    result.quota.requests.push(Date.now());

    saveQuota(result.quota);

    return { allowed: true };
  }

  function getQuotaInfo() {
    const quota = readQuota();
    const limits = getPlanLimits();

    return {
      plan: state.plan,
      used: quota.daily,
      dailyLimit: limits.daily,
      remaining: Math.max(0, limits.daily - quota.daily),
      perMinute: limits.perMinute
    };
  }

  /*
   * Offline correction fallback.
   * Intentionally limited: this is not a full grammar engine.
   */

  function offlineCorrection(input) {
    const original = String(input || "").trim();

    if (!original) {
      return null;
    }

    const normalized = original
      .replace(/[.!?]+$/, "")
      .trim()
      .toLowerCase();

    const rules = [
      {
        test: /^i go to school yesterday$/,
        correction: "I went to school yesterday.",
        explanation:
          "وشەی yesterday بۆ ڕابردووە. بۆیە go دەبێتە went."
      },

      {
        test: /^i goes to school$/,
        correction: "I go to school.",
        explanation:
          "لەگەڵ I فەرمی go بەکاردێت، نەک goes."
      },

      {
        test: /^he go to school$/,
        correction: "He goes to school.",
        explanation:
          "لە کاتی ئێستادا، لەگەڵ he کردارەکە بە s کۆتایی دێت."
      },

      {
        test: /^she go to school$/,
        correction: "She goes to school.",
        explanation:
          "لەگەڵ she لە کاتی ئێستادا goes بەکاردێت."
      },

      {
        test: /^i am go to school$/,
        correction: "I am going to school.",
        explanation:
          "دوای am لە کاتی بەردەوامدا going بەکاردێت."
      },

      {
        test: /^he don't like it$/,
        correction: "He doesn't like it.",
        explanation:
          "لەگەڵ he، she و it وشەی doesn't بەکاردێت."
      }
    ];

    const match = rules.find(rule => rule.test.test(normalized));

    if (!match) return null;

    return {
      success: true,
      offline: true,
      original,
      correction: match.correction,
      explanation: match.explanation
    };
  }

  /*
   * Safe API request.
   */

  async function requestAI(action, text, options = {}) {
    if (state.destroyed) {
      throw new Error("ZVCoach has been destroyed.");
    }

    const input = String(text || "").trim();

    if (!input) {
      throw new Error(
        t("تکایە دەقێک بنووسە.", "Please enter some text.")
      );
    }

    if (input.length > 3000) {
      throw new Error(
        t(
          "دەقەکە زۆر درێژە. تکایە کورتتری بکەوە.",
          "Text is too long. Please shorten it."
        )
      );
    }

    if (!navigator.onLine) {
      if (action === "correct") {
        const fallback = offlineCorrection(input);

        if (fallback) return fallback;
      }

      throw new Error(
        t(
          "ئینتەرنێت بەردەست نییە. تکایە دوای پەیوەستبوون دووبارە هەوڵ بدە.",
          "You are offline. Please reconnect and try again."
        )
      );
    }

    const quotaCheck = checkQuota();

    if (!quotaCheck.allowed) {
      const error = new Error(quotaCheck.message);
      error.code = "QUOTA_LIMIT";
      throw error;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(
      () => controller.abort(),
      CONFIG.timeout
    );

    if (options.signal) {
      if (options.signal.aborted) {
        clearTimeout(timeoutId);
        throw new DOMException("Aborted", "AbortError");
      }

      options.signal.addEventListener(
        "abort",
        () => controller.abort(),
        { once: true }
      );
    }

    try {
      const response = await fetch(CONFIG.endpoint, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },

        credentials: "same-origin",

        signal: controller.signal,

        body: JSON.stringify({
          action,
          text: input,
          language: getLanguage(),

          context: {
            app: "Zanvo",
            module: "ZVCoach",
            version: CONFIG.version
          }
        })
      });

      if (response.status === 429) {
        const error = new Error(
          t(
            "داواکارییەکان زۆرن. کەمێک چاوەڕێ بکە.",
            "Too many requests. Please wait."
          )
        );

        error.code = "SERVER_RATE_LIMIT";
        throw error;
      }

      if (!response.ok) {
        throw new Error("AI_SERVER_ERROR_" + response.status);
      }

      const data = await response.json();

      if (!data || data.success !== true) {
        throw new Error(
          data?.message || "Invalid AI response."
        );
      }

      /*
       * Count successful requests only.
       */

      consumeQuota();

      return {
        ...data,
        offline: false
      };

    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error(
          t(
            "کاتی داواکاری تەواو بوو. دووبارە هەوڵ بدە.",
            "Request timed out. Please try again."
          )
        );
      }

      if (action === "correct" && !navigator.onLine) {
        const fallback = offlineCorrection(input);

        if (fallback) return fallback;
      }

      throw error;

    } finally {
      clearTimeout(timeoutId);
    }
  }

  /*
   * Public sentence correction function.
   */

  async function correctSentence(sentence, options = {}) {
    const input = String(sentence || "").trim();

    const offline = !navigator.onLine
      ? offlineCorrection(input)
      : null;

    if (offline) return offline;

    const result = await requestAI(
      "correct",
      input,
      options
    );

    return {
      success: true,

      original: input,

      correction: String(
        result.correction || result.answer || ""
      ),

      explanation: String(
        result.explanation || ""
      ),

      offline: Boolean(result.offline)
    };
  }

  /*
   * Public chat function.
   */

  async function chat(message, options = {}) {
    return requestAI("chat", message, options);
  }

  /*
   * Safe speech synthesis.
   */

  function speak(text, language = getLanguage()) {
    const value = String(text || "").trim();

    if (!value) return false;

    if (!("speechSynthesis" in window)) {
      return false;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(value);

      utterance.lang = language === "ku" ? "ckb-IQ" : "en-US";

      utterance.rate = 0.9;
      utterance.pitch = 1;

      utterance.onerror = () => {
        state.speech = null;
      };

      utterance.onend = () => {
        state.speech = null;
      };

      state.speech = utterance;

      window.speechSynthesis.speak(utterance);

      return true;

    } catch (_) {
      state.speech = null;
      return false;
    }
  }

  function stopSpeech() {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}

    state.speech = null;
  }

  /*
   * UI styles.
   */

  function injectStyles() {
    if (document.getElementById("zv-coach-styles")) return;

    const style = $("style");
    style.id = "zv-coach-styles";

    style.textContent = `
      #${CONFIG.launcherId} {
        position: fixed;
        right: 18px;
        bottom: 22px;
        z-index: 9998;
        border: 0;
        border-radius: 50px;
        padding: 13px 20px;
        background: #6658ed;
        color: white;
        font: 600 14px system-ui, sans-serif;
        cursor: pointer;
        box-shadow: 0 5px 25px #0003;
      }

      #${CONFIG.modalId} {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
        background: #0009;
        font-family: system-ui, sans-serif;
      }

      #${CONFIG.modalId}.zvc-open {
        display: flex;
      }

      .zvc-panel {
        width: min(100%, 470px);
        max-height: 85dvh;
        overflow-y: auto;
        border-radius: 20px;
        background: #171923;
        color: #fff;
        padding: 20px;
        box-sizing: border-box;
        box-shadow: 0 15px 60px #0005;
      }

      .zvc-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
      }

      .zvc-brand {
        font-size: 19px;
        font-weight: 800;
      }

      .zvc-subtitle {
        color: #a9a9bb;
        font-size: 12px;
        margin-top: 3px;
      }

      .zvc-close {
        border: 0;
        color: white;
        background: #303342;
        border-radius: 10px;
        padding: 9px 13px;
        cursor: pointer;
      }

      .zvc-input {
        width: 100%;
        min-height: 105px;
        resize: vertical;
        box-sizing: border-box;
        background: #252837;
        color: white;
        border: 1px solid #393d50;
        border-radius: 12px;
        padding: 13px;
        font: 14px system-ui, sans-serif;
        outline: none;
      }

      .zvc-input:focus {
        border-color: #887bff;
      }

      .zvc-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
      }

      .zvc-button {
        flex: 1;
        min-width: 100px;
        border: 0;
        border-radius: 10px;
        padding: 12px;
        background: #6658ed;
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      .zvc-button.secondary {
        background: #303342;
      }

      .zvc-button:disabled {
        opacity: .5;
        cursor: wait;
      }

      .zvc-result {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        line-height: 1.8;
        background: #252837;
        border-radius: 12px;
        padding: 14px;
        margin-top: 14px;
        font-size: 14px;
      }

      .zvc-result:empty {
        display: none;
      }

      .zvc-label {
        font-size: 12px;
        color: #aaaac0;
        margin: 15px 0 7px;
      }

      .zvc-footer {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        color: #aaaac0;
        font-size: 11px;
        margin-top: 16px;
      }

      .zvc-status {
        color: #c9c4ff;
        font-size: 12px;
        min-height: 18px;
        margin-top: 10px;
      }

      .zvc-lang {
        background: #303342;
        color: white;
        border: 0;
        padding: 7px;
        border-radius: 8px;
      }

      @media (max-width: 480px) {
        .zvc-panel {
          padding: 16px;
          border-radius: 17px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /*
   * Modal lifecycle.
   */

  function close() {
    stopSpeech();

    if (state.modalController) {
      state.modalController.abort();
      state.modalController = null;
    }

    if (state.modal) {
      state.modal.remove();
      state.modal = null;
    }
  }

  function showResult(container, text) {
    container.textContent = String(text || "");
  }

  function open() {
    if (state.destroyed || !state.mounted) return;

    close();

    const controller = new AbortController();
    state.modalController = controller;

    const signal = controller.signal;

    const modal = $("div");
    modal.id = CONFIG.modalId;
    modal.className = "zvc-open";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "ZVCoach");

    const panel = $("div", "zvc-panel");

    const header = $("div", "zvc-header");

    const brandGroup = $("div");

    brandGroup.append(
      $("div", "zvc-brand", "ZVCoach"),
      $("div", "zvc-subtitle", "Your Zanvo Learning Assistant")
    );

    const headerActions = $("div");

    const language = $("select", "zvc-lang");

    [
      { value: "ku", label: "کوردی" },
      { value: "en", label: "English" }
    ].forEach(item => {
      const option = $("option", "", item.label);
      option.value = item.value;
      language.appendChild(option);
    });

    language.value = getLanguage();

    const closeButton = $("button", "zvc-close", "✕");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close");

    headerActions.append(language, closeButton);
    header.append(brandGroup, headerActions);

    const label = $("div", "zvc-label",
      t("ڕستە یان پرسیارەکەت بنووسە", "Write your sentence or question")
    );

    const input = $("textarea", "zvc-input");
    input.placeholder = t(
      "بۆ نموونە: I go to school yesterday",
      "Example: I go to school yesterday"
    );

    const actions = $("div", "zvc-actions");

    const correctButton = $("button", "zvc-button",
      t("ڕاستکردنەوە", "Correct")
    );

    const chatButton = $("button", "zvc-button secondary",
      t("پرسیارکردن", "Ask AI")
    );

    const voiceButton = $("button", "zvc-button secondary",
      t("بخوێنەوە 🔊", "Speak 🔊")
    );

    [correctButton, chatButton, voiceButton].forEach(button => {
      button.type = "button";
    });

    actions.append(correctButton, chatButton, voiceButton);

    const status = $("div", "zvc-status");

    const result = $("div", "zvc-result");
    result.setAttribute("aria-live", "polite");

    const footer = $("div", "zvc-footer");

    const planInfo = getQuotaInfo();

    const quotaText = $("span", "",
      `${planInfo.plan.toUpperCase()} · ${planInfo.remaining}/${planInfo.dailyLimit}`
    );

    const premiumText = $("span", "",
      state.plan === "premium" ? "$6/month" : "Premium available"
    );

    footer.append(quotaText, premiumText);

    panel.append(
      header,
      label,
      input,
      actions,
      status,
      result,
      footer
    );

    modal.appendChild(panel);
    document.body.appendChild(modal);

    state.modal = modal;

    const setBusy = busy => {
      correctButton.disabled = busy;
      chatButton.disabled = busy;
    };

    const run = async action => {
      const value = input.value.trim();

      if (!value) {
        showResult(
          status,
          t("تکایە دەقێک بنووسە.", "Please enter text.")
        );
        return;
      }

      setBusy(true);
      status.textContent = t(
        "تکایە چاوەڕێ بکە...",
        "Please wait..."
      );

      try {
        const data = action === "correct"
          ? await correctSentence(value, { signal })
          : await chat(value, { signal });

        if (signal.aborted) return;

        if (action === "correct") {
          const output = [
            t("ڕستەی ڕاست:", "Correct sentence:"),
            data.correction,
            "",
            t("هۆکار:", "Explanation:"),
            data.explanation
          ].join("\n");

          showResult(result, output);

        } else {
          showResult(
            result,
            data.answer || data.message || ""
          );
        }

        status.textContent = data.offline
          ? t("Offline fallback بەکارهاتووە.", "Offline fallback used.")
          : t("تەواو بوو.", "Completed.");

        const info = getQuotaInfo();

        quotaText.textContent =
          `${info.plan.toUpperCase()} · ${info.remaining}/${info.dailyLimit}`;

      } catch (error) {
        if (signal.aborted) return;

        showResult(status, error.message || "Unknown error");

      } finally {
        if (!signal.aborted) {
          setBusy(false);
        }
      }
    };

    correctButton.addEventListener(
      "click",
      () => run("correct"),
      { signal }
    );

    chatButton.addEventListener(
      "click",
      () => run("chat"),
      { signal }
    );

    voiceButton.addEventListener(
      "click",
      () => {
        const text = result.textContent || input.value;

        if (!speak(text)) {
          status.textContent = t(
            "سیستەمی دەنگ لەم ئامێرەدا بەردەست نییە.",
            "Speech is unavailable on this device."
          );
        }
      },
      { signal }
    );

    closeButton.addEventListener(
      "click",
      close,
      { signal }
    );

    language.addEventListener(
      "change",
      () => {
        state.language = language.value;
      },
      { signal }
    );

    modal.addEventListener(
      "click",
      event => {
        if (event.target === modal) close();
      },
      { signal }
    );

    document.addEventListener(
      "keydown",
      event => {
        if (event.key === "Escape") close();
      },
      { signal }
    );

    input.focus();
  }

  /*
   * Mount launcher and module.
   */

  function mount(options = {}) {
    if (state.destroyed) return false;

    if (state.mounted) return true;

    if (options.endpoint) {
      CONFIG.endpoint = String(options.endpoint);
    }

    if (options.language === "en" || options.language === "ku") {
      state.language = options.language;
    }

    if (options.plan === "premium") {
      state.plan = "premium";
    }

    if (options.context && typeof options.context === "object") {
      state.context = { ...options.context };
    }

    injectStyles();

    const existing = document.getElementById(CONFIG.launcherId);

    if (existing) {
      state.launcher = existing;
    } else {
      const launcher = $("button", "", "✦ ZVCoach");

      launcher.id = CONFIG.launcherId;
      launcher.type = "button";
      launcher.setAttribute("aria-label", "Open ZVCoach");

      document.body.appendChild(launcher);

      state.launcher = launcher;
    }

    state.launcherController = new AbortController();

    state.launcher.addEventListener(
      "click",
      open,
      { signal: state.launcherController.signal }
    );

    state.mounted = true;

    return true;
  }

  /*
   * Update in-memory context without modifying SRS.
   */

  function setContext(context) {
    if (!context || typeof context !== "object") return false;

    state.context = { ...context };

    return true;
  }

  function setLanguage(language) {
    if (language !== "ku" && language !== "en") {
      return false;
    }

    state.language = language;

    return true;
  }

  function setPlan(plan) {
    if (plan !== "free" && plan !== "premium") {
      return false;
    }

    state.plan = plan;

    return true;
  }

  /*
   * Full cleanup.
   */

  function destroy() {
    close();

    if (state.launcherController) {
      state.launcherController.abort();
      state.launcherController = null;
    }

    if (state.launcher) {
      state.launcher.remove();
      state.launcher = null;
    }

    const style = document.getElementById("zv-coach-styles");

    if (style) style.remove();

    stopSpeech();

    state.mounted = false;
    state.destroyed = true;
    state.context = {};

    delete window.ZVCoach;
  }

  /*
   * Public API.
   */

  window.ZVCoach = Object.freeze({
    version: CONFIG.version,

    mount,
    open,
    close,
    destroy,

    chat,
    correctSentence,

    speak,
    stopSpeech,

    setContext,
    setLanguage,
    setPlan,

    getQuotaInfo,

    getLanguage
  });

  /*
   * Automatically mount after DOM is ready.
   */

  function autoMount() {
    if (!state.destroyed) mount();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      autoMount,
      { once: true }
    );
  } else {
    autoMount();
  }

})(window, document);
