import {
  renderTwigFileAsNode,
  renderTwigFileAsHtml,
} from "@openeuropa/bcl-test-utils";
import { axe, toHaveNoViolations } from "jest-axe";
import { DrupalAttribute } from "drupal-attribute";

import demoData from "@openeuropa/bcl-file/data/data";
import demoCardData from "@openeuropa/bcl-file/data/data--card";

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
