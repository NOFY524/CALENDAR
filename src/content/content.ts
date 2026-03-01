// src/content/content.ts

import { send_message } from "../shared/message";

const HOST_ID = "calendar-extension-host";
const BUTTON_ID = "calendar-hover-button";

function createShadowButton(): void {
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  Object.assign(host.style, {
    position: "fixed",
    right: "0",
    top: "0",
    width: "0",
    height: "0",
    zIndex: "999999",
    overflow: "visible",
  });

  const shadowRoot = host.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    button {
      position: fixed;
      right: -48px;
      top: 50%;
      transform: translateY(-50%);
      width: 48px;
      height: 48px;
      border-radius: 8px 0 0 8px;
      border: none;
      background-color: #4A90E2;
      color: white;
      font-size: 20px;
      cursor: pointer;
      transition: right 0.2s ease;
      box-shadow: -2px 2px 8px rgba(0, 0, 0, 0.2);
    }

    button:hover {
      background-color: #357ABD;
    }
  `;

  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.innerText = "📅";
  button.title = "Click to open calendar";

  shadowRoot.appendChild(style);
  shadowRoot.appendChild(button);
  document.body.appendChild(host);

  document.addEventListener("mousemove", (e: MouseEvent) => {
    const threshold = window.innerWidth - 60;
    button.style.right = e.clientX >= threshold ? "0px" : "-48px";
  });

  button.addEventListener("click", async () => {
    let result = await send_message({type: "OPEN_SIDE_PANEL"});
    console.log(result);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", createShadowButton);
} else {
  createShadowButton();
}