import "./file";

const renderFile = (id = "translations") => `
  <div class="bcl-file">
    <button data-bs-toggle="collapse" aria-controls="${id}">Translations</button>
    <div class="collapse show" id="${id}">
      <a href="/document.pdf">English</a>
      <button data-bs-toggle="collapse" aria-controls="${id}">Close translations</button>
    </div>
  </div>
`;

const hide = (panel) =>
  panel.dispatchEvent(
    new Event("hide.bs.collapse", { bubbles: true, cancelable: true }),
  );

describe("File translation focus", () => {
  beforeEach(() => {
    document.body.innerHTML = `${renderFile()}<button id="outside">Outside</button>`;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  test.each(["button", "a"])(
    "returns focus from a panel's %s to its top control before hiding",
    (selector) => {
      const panel = document.getElementById("translations");
      panel.querySelector(selector).focus();

      hide(panel);

      expect(document.activeElement).toBe(
        document.querySelector(".bcl-file > button"),
      );
    },
  );

  test("preserves focus outside the closing panel", () => {
    const outside = document.getElementById("outside");
    outside.focus();

    hide(document.getElementById("translations"));

    expect(document.activeElement).toBe(outside);
  });

  test("preserves focus when closing is cancelled", () => {
    const panel = document.getElementById("translations");
    const bottom = panel.querySelector("button");
    panel.addEventListener("hide.bs.collapse", (event) => event.preventDefault());
    bottom.focus();

    hide(panel);

    expect(document.activeElement).toBe(bottom);
  });

  test("restores focus to the correct file for dynamically inserted panels", () => {
    document.body.insertAdjacentHTML("beforeend", renderFile("another-file"));
    const panel = document.getElementById("another-file");
    panel.querySelector("button").focus();

    hide(panel);

    expect(document.activeElement).toBe(
      panel.closest(".bcl-file").querySelector("button"),
    );
  });

  test("does not focus a disabled top control", () => {
    const panel = document.getElementById("translations");
    const bottom = panel.querySelector("button");
    document.querySelector(".bcl-file > button").disabled = true;
    bottom.focus();

    hide(panel);

    expect(document.activeElement).toBe(bottom);
  });

  test("leaves other collapsible components alone", () => {
    document.body.innerHTML = renderFile().replace('class="bcl-file"', 'class="other"');
    const panel = document.getElementById("translations");
    const bottom = panel.querySelector("button");
    bottom.focus();

    hide(panel);

    expect(document.activeElement).toBe(bottom);
  });
});
