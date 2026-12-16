import {
  renderTwigFileAsNode,
  renderTwigFileAsHtml,
} from "@openeuropa/bcl-test-utils";
import { axe, toHaveNoViolations } from "jest-axe";
import { DrupalAttribute } from "drupal-attribute";

import demoData from "@openeuropa/bcl-data-footer/data";
import demoDataEU from "@openeuropa/bcl-data-footer/data--eu";
import demoDataEC from "@openeuropa/bcl-data-footer/data--ec";

const template = "@oe-bcl/bcl-footer/footer.html.twig";
const render = (params) => renderTwigFileAsNode(template, params);

expect.extend(toHaveNoViolations);

describe("OE - Footer", () => {
  test("renders correctly", () => {
    expect.assertions(1);

    return expect(render(demoData)).resolves.toMatchSnapshot();
  });

  test("renders correctly with link attributes", () => {
    expect.assertions(1);

    return expect(
      render({
        rows: [
          {
            cols: [
              {
                items: [
                  {
                    type: "links",
                    links: [
                      {
                        label: "Example",
                        path: "/example.html",
                        attributes: new DrupalAttribute()
                          .addClass(["p-1"])
                          .setAttribute("aria-label", "Example link"),
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ).resolves.toMatchSnapshot();
  });

  test("renders correctly with horizontal links", () => {
    expect.assertions(1);

    return expect(
      render({
        rows: [
          {
            cols: [
              {
                items: [
                  {
                    type: "links",
                    horizontal: true,
                    links: [
                      {
                        label: "First",
                        path: "/first.html",
                      },
                      {
                        label: "Second",
                        path: "/second.html",
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ).resolves.toMatchSnapshot();
  });
});

describe("OE - Footer EU", () => {
  test("renders correctly", () => {
    expect.assertions(1);

    return expect(render(demoDataEU)).resolves.toMatchSnapshot();
  });

  test(`passes the accessibility tests`, async () => {
    expect(
      await axe(await renderTwigFileAsHtml(template, demoDataEU)),
    ).toHaveNoViolations();
  });
});

describe("OE - Footer EC", () => {
  test("renders correctly", () => {
    expect.assertions(1);

    return expect(render(demoDataEC)).resolves.toMatchSnapshot();
  });

  test(`passes the accessibility tests`, async () => {
    expect(
      await axe(await renderTwigFileAsHtml(template, demoDataEC)),
    ).toHaveNoViolations();
  });
});
