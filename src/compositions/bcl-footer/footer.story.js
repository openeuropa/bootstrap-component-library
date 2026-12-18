import { correctPaths } from "@openeuropa/bcl-story-utils";

import footer from "@openeuropa/bcl-footer/footer.html.twig";
import footerData from "@openeuropa/bcl-data-footer/data.js";
import footerDataEU from "@openeuropa/bcl-data-footer/data--eu";
import footerDataEC from "@openeuropa/bcl-data-footer/data--ec";

export default {
  title: "Compositions/Footer",
  parameters: {
    badges: ["deprecated"],
    layout: "fullscreen",
    design: [
      {
        name: "Mockup - Footer Desktop",
        type: "figma",
        url: "https://www.figma.com/file/7aJedLkk8hiDoD3RcxTnQi/BCL-Starter-kit?node-id=5118%3A65509",
      },
      {
        name: "Mockup - Footer Mobile",
        type: "figma",
        url: "https://www.figma.com/file/7aJedLkk8hiDoD3RcxTnQi/BCL-Starter-kit?node-id=5222%3A62722",
      },
    ],
    controls: {
      disable: true,
    },
  },
};

export const NeutralFooter = () => footer(correctPaths(footerData));
NeutralFooter.storyName = "Neutral footer";

const isIconLinks = (item) =>
  item?.type === "links" && item.links.every((link) => link.icon);

const withSocialMediaRow = (data) => {
  const [topRow, ...otherRows] = data.rows;
  const socialLinks = topRow.cols.flatMap((col) => col.items).find(isIconLinks);

  return {
    ...data,
    rows: [
      {
        ...topRow,
        cols: topRow.cols.map((col) => ({
          ...col,
          // Drop the social links and the title above them.
          items: col.items.filter(
            (item, index) =>
              !isIconLinks(item) && !isIconLinks(col.items[index + 1]),
          ),
        })),
      },
      {
        extra_classes: "pt-4",
        cols: [
          {
            classes:
              "col-12 d-flex flex-wrap align-items-center column-gap-3-5 row-gap-2",
            items: [
              {
                type: "content",
                content: "<p class='fw-bold mb-0'>Follow us</p>",
              },
              { ...socialLinks, horizontal: true },
            ],
          },
        ],
      },
      ...otherRows,
    ],
  };
};

export const HorizontalLinks = () =>
  footer(correctPaths(withSocialMediaRow(footerData)));
HorizontalLinks.storyName = "Neutral footer with horizontal links";

export const FooterEU = () => footer(correctPaths(footerDataEU));

FooterEU.storyName = "Footer EU";

export const FooterEC = () => footer(correctPaths(footerDataEC));

FooterEC.storyName = "Footer EC";
