export function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(options).forEach(([key, value]) => {
    if (value == null) return;
    if (key === "text") node.textContent = value;
    else if (key === "className") node.className = value;
    else if (key.startsWith("data") || key.startsWith("aria")) {
      const attribute = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      node.setAttribute(attribute, String(value));
    } else if (key === "type") node.type = value;
    else node[key] = value;
  });
  children.filter(Boolean).forEach((child) => node.append(child));
  return node;
}

export function action(label, actionName, handler, options = {}, children = []) {
  const control = el("button", {
    className: "button",
    type: "button",
    dataAction: actionName,
    text: label,
    ...options,
  }, children);
  control.addEventListener("click", handler);
  return control;
}

