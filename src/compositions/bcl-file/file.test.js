import {
  renderTwigFileAsNode,
  renderTwigFileAsHtml,
} from "@openeuropa/bcl-test-utils";
import { axe, toHaveNoViolations } from "jest-axe";
import { DrupalAttribute } from "drupal-attribute";

import demoData from "@openeuropa/bcl-file/data/data";
import demoCardData from "@openeuropa/bcl-file/data/data--card";
import legacyData from "@openeuropa/bcl-file/data/data--legacy";

const template = "@oe-bcl/bcl-file/file.html.twig";

demoData.translation.id = "language-dropdown";
demoCardData.translation.id = "language-dropdown";

const render = (params) => renderTwigFileAsNode(template, params);

expect.extend(toHaveNoViolations);

describe("OE - File", () => {
  test("renders metadata without a language or translations", async () => {
    const node = await render({
      ...demoData,
      language: "",
      language_code: "",
      download: { ...demoData.download, label: "" },
      translation: {},
    });

    expect(node.querySelector(".bcl-file").textContent).toContain(
      "(PDF - 16.2 MB)",
    );
    expect(node.textContent).toContain("First published: 01/12/2022");
    expect(node.textContent).toContain("Last updated: 01/09/2023");
    expect(node.querySelector("button")).toBeNull();
    expect(node.querySelectorAll("a")).toHaveLength(1);
  });

  test("allows the title to link separately from the language download", async () => {
    const node = await render({
      ...demoData,
      item_title_link: { path: "/document-details" },
    });
    const links = node.querySelectorAll("a");

    expect(links[0].getAttribute("href")).toBe("/document-details");
    expect(links[0].hasAttribute("download")).toBe(false);
    expect(links[1].getAttribute("href")).toBe(demoData.download.path);
    expect(links[1].textContent).toBe("English");
    expect(links[1].hasAttribute("download")).toBe(true);
  });

  test("connects both translation controls to the same panel", async () => {
    const node = await render(demoData);
    const buttons = node.querySelectorAll("button");

    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button.getAttribute("aria-controls")).toBe("language-dropdown");
      expect(button.getAttribute("data-bs-target")).toBe("#language-dropdown");
      expect(button.getAttribute("aria-expanded")).toBe("false");
    }
    expect(node.querySelector(".collapse a").textContent).toBe("български");
    expect(buttons[0].textContent).toContain("Available translations: (1)");
  });

  test("omits empty optional metadata and translation controls", async () => {
    const node = await render({
      item_title: "Document",
      download: { path: "/document.pdf" },
      translation: { items: [] },
    });

    expect(node.textContent).not.toContain("Reference number:");
    expect(node.textContent).not.toContain("First published:");
    expect(node.textContent).not.toContain("Last updated:");
    expect(node.querySelector("button")).toBeNull();
  });

  test(`renders correctly`, () => {
    expect.assertions(1);
    return expect(render(demoData)).resolves.toMatchSnapshot();
  });

  test(`renders correctly with title and link`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        title: "File test title",
        title_tag: "h6",
        title_link: {
          path: "/example.html",
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`renders correctly with new class on translation`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        translation: {
          attributes: new DrupalAttribute().addClass("new-class"),
          id: "language-dropdown",
          label: {
            label: "Other languages (3)",
          },
          items: [
            {
              language: "български",
              meta: "(16.2 MB - PDF)",
              download: {
                label: "Download",
                path: "http://www.africau.edu/images/default/sample.pdf",
              },
            },
          ],
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`passes the accessibility tests`, async () => {
    expect(
      await axe(await renderTwigFileAsHtml(template, demoData, true)),
    ).toHaveNoViolations();
  });
});

describe("OE - File production parameters", () => {
  test.each(["Get the file", "Scarica"])(
    "preserves the existing download label %s for the file and translations",
    async (label) => {
      const node = await render({
        ...legacyData,
        download: { ...legacyData.download, label },
        translation: {
          ...legacyData.translation,
          items: legacyData.translation.items.map((item) => ({
            ...item,
            download: { ...item.download, label },
          })),
        },
      });
      const downloads = [...node.querySelectorAll("a")].filter(
        (link) => link.textContent === label,
      );

      expect(downloads).toHaveLength(2);
      expect(downloads.map((link) => link.getAttribute("href"))).toEqual([
        "/document.pdf",
        "/translation_bg.docx",
      ]);
      for (const link of downloads) {
        expect(link.hasAttribute("download")).toBe(true);
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.querySelector("use").getAttribute("xlink:href")).toBe(
          "/icons.svg#download",
        );
      }
      expect(node.textContent).toContain("English");
      expect(node.textContent).toContain("(4.3 kB - PDF)");
      expect(node.textContent).toContain("translation_bg.docx");
      expect(node.textContent).toContain("български");
      expect(node.textContent).not.toContain("First published:");
      expect(node.textContent).not.toContain("Reference number:");
    },
  );

  test("keeps a labelled download when the language and document title are absent", async () => {
    const node = await render({
      ...legacyData,
      item_title: "",
      language: "",
      translation: {},
    });
    const link = node.querySelector("a");

    expect(link.textContent).toBe("Get the file");
    expect(link.getAttribute("href")).toBe("/document.pdf");
    expect(link.hasAttribute("download")).toBe(true);
  });

  test("uses the language as a download label when no label is supplied", async () => {
    const node = await render({
      language: "English",
      download: { path: "/document.pdf", icon: { name: "" } },
    });

    expect(node.querySelector("a").textContent).toBe("English");
    expect(node.querySelectorAll("a")).toHaveLength(1);
    expect(node.querySelector("svg")).toBeNull();
  });

  test("preserves download attribute overrides on the title fallback and download link", async () => {
    const node = await render({
      ...legacyData,
      translation: {},
      download: {
        ...legacyData.download,
        attributes: new DrupalAttribute()
          .addClass("custom-download")
          .setAttribute("target", "_self")
          .set("download", false)
          .setAttribute("data-file", "document"),
      },
    });

    expect(node.querySelectorAll("a")).toHaveLength(2);
    for (const link of node.querySelectorAll("a")) {
      expect(link.getAttribute("target")).toBe("_self");
      expect(link.hasAttribute("download")).toBe(false);
      expect(link.classList.contains("custom-download")).toBe(true);
      expect(link.getAttribute("data-file")).toBe("document");
    }
  });

  test("retains the file icon class, supplied size and custom attributes", async () => {
    const node = await render({
      ...legacyData,
      icon: {
        ...legacyData.icon,
        attributes: new DrupalAttribute().addClass("custom-file-icon"),
      },
    });

    expect(
      node.querySelector("svg.icon--file.icon--2xl.custom-file-icon"),
    ).not.toBeNull();
  });

  test("preserves translation download attributes and a custom icon path", async () => {
    const node = await render({
      ...legacyData,
      translation: {
        ...legacyData.translation,
        items: [
          {
            ...legacyData.translation.items[0],
            download: {
              label: "Télécharger",
              path: "/translation.docx",
              attributes: new DrupalAttribute().setAttribute("target", "_self"),
              icon_position: "before",
              icon: { name: "cloud-download", path: "/custom.svg" },
            },
          },
        ],
      },
    });
    const link = node.querySelector(".collapse a");

    expect(link.textContent).toBe("Télécharger");
    expect(link.getAttribute("target")).toBe("_self");
    expect(link.firstElementChild.tagName.toLowerCase()).toBe("svg");
    expect(link.querySelector("use").getAttribute("xlink:href")).toBe(
      "/custom.svg#cloud-download",
    );
  });

  test("reuses translated toggle labels and preserves attributes without duplicate ids", async () => {
    const node = await render({
      ...legacyData,
      translation: {
        ...legacyData.translation,
        label: {
          ...legacyData.translation.label,
          label: "Andere talen (1)",
          attributes: new DrupalAttribute()
            .addClass("custom-toggle")
            .setAttribute("id", "file-language-toggle")
            .setAttribute("data-track", "translations"),
        },
      },
    });

    expect(node.querySelectorAll("#file-language-toggle")).toHaveLength(1);
    for (const button of node.querySelectorAll("button")) {
      expect(button.querySelector(".text-not-collapsed").textContent).toBe(
        "Andere talen (1)",
      );
      expect(button.querySelector(".text-collapsed").textContent).toBe(
        "Andere talen (1)",
      );
      expect(button.classList.contains("custom-toggle")).toBe(true);
      expect(button.getAttribute("data-track")).toBe("translations");
      expect(button.querySelector("use").getAttribute("xlink:href")).toBe(
        "/icons.svg#caret-down-fill",
      );
    }
  });

  test("supports a separately translated expanded label", async () => {
    const node = await render({
      ...legacyData,
      translation: {
        ...legacyData.translation,
        label: { label: "Autres langues (1)" },
        expanded_label: "Fermer les traductions (1)",
      },
    });

    expect(node.querySelector(".text-not-collapsed").textContent).toBe(
      "Autres langues (1)",
    );
    expect(node.querySelector(".text-collapsed").textContent).toBe(
      "Fermer les traductions (1)",
    );
  });

  test("keeps custom translation content out of the translation count", async () => {
    const node = await render({
      ...legacyData,
      translation: {
        id: "translations-with-content",
        items: [
          ...legacyData.translation.items,
          { type: "content", content: '<p id="language-help">Need help?</p>' },
        ],
      },
    });

    expect(node.querySelector("#language-help").textContent).toBe("Need help?");
    expect(node.querySelector(".text-not-collapsed").textContent).toBe(
      "Available translations: (1)",
    );
    expect(node.querySelector(".text-collapsed").textContent).toBe(
      "Close translations: (1)",
    );
  });

  test("retains a plain card title and its description and content", async () => {
    const node = await render(demoCardData);
    const title = node.querySelector(".bcl-file p");

    expect(title.textContent).toBe("Document title");
    expect(title.querySelector("a")).toBeNull();
    expect(node.textContent).toContain(demoCardData.text);
    expect(node.textContent).toContain("Published : 3 September 2022");
    expect(node.querySelector("a[download]").textContent).toBe("Download");
  });

  test("does not create placeholder links when no file URL is supplied", async () => {
    const node = await render({ item_title: "Document", language: "English" });

    expect(node.querySelector("a")).toBeNull();
    expect(node.textContent).toContain("Document");
    expect(node.textContent).toContain("English");
  });

  test("passes accessibility checks with the existing production parameters", async () => {
    expect(
      await axe(await renderTwigFileAsHtml(template, legacyData, true)),
    ).toHaveNoViolations();
  });
});

describe("OE - File Card", () => {
  test(`renders correctly`, () => {
    expect.assertions(1);
    return expect(render(demoCardData)).resolves.toMatchSnapshot();
  });

  test(`renders correctly with title`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoCardData,
        title: "File card test title",
        title_tag: "h6",
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`renders correctly with different download icon`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        download: {
          label: "Download",
          path: "/example.html",
          icon: {
            name: "cloud-download",
            size: "fluid",
          },
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`renders correctly with empty download icon name`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        download: {
          label: "Download",
          path: "/example.html",
          icon: {
            size: "m",
          },
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`renders correctly with download that has different icon path`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        download: {
          label: "Download",
          path: "/example.html",
          icon: {
            path: "new_icons.svg",
          },
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`passes the accessibility tests`, async () => {
    expect(
      await axe(await renderTwigFileAsHtml(template, demoCardData, true)),
    ).toHaveNoViolations();
  });

  test(`renders correctly with override default attributes download`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        download: {
          label: "Go here",
          path: "/example.html",
          attributes: new DrupalAttribute()
            .addClass("new-class")
            .setAttribute("download", "false")
            .setAttribute("target", "_self"),
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`renders correctly with new attributes download`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoData,
        download: {
          label: "Go here",
          path: "/example.html",
          attributes: new DrupalAttribute().setAttribute("example", "test"),
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`translations renders correctly with new attributes download`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoCardData,
        download: {
          label: "Go here",
          path: "/example.html",
          attributes: new DrupalAttribute().setAttribute("example", "test"),
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`translations renders correctly with empty download icon name`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoCardData,
        download: {
          label: "Download",
          path: "/example.html",
          icon: {
            size: "m",
          },
        },
      }),
    ).resolves.toMatchSnapshot();
  });

  test(`translations renders correctly with download that has different icon path`, () => {
    expect.assertions(1);
    return expect(
      render({
        ...demoCardData,
        download: {
          label: "Download",
          path: "/example.html",
          icon: {
            path: "new_icons.svg",
          },
        },
      }),
    ).resolves.toMatchSnapshot();
  });
});
