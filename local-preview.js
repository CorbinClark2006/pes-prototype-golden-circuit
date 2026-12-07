(function () {
  function isServerForm(form) {
    return form.method.toLowerCase() === "post";
  }

  function addNotice(form) {
    if (!isServerForm(form) || form.dataset.localPreviewNotice) return;
    form.dataset.localPreviewNotice = "true";

    var notice = document.createElement("p");
    notice.setAttribute("role", "status");
    notice.style.cssText = "padding:12px 16px;border:1px solid #d5b44b;background:#fff8df;color:#1b2432;border-radius:6px;margin:12px 0;font:14px/1.5 sans-serif";
    notice.textContent = "Your request could not be sent. Please email sales@powerelectricsupply.com or call 972-620-2600 for assistance.";
    form.prepend(notice);
  }

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement) || !isServerForm(form)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    addNotice(form);
    form.querySelector('[role="status"]').scrollIntoView({ block: "nearest" });
  }, true);
}());
