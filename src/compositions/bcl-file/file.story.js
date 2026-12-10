import { correctPaths, getTitleControls } from "@openeuropa/bcl-story-utils";

import file from "@openeuropa/bcl-file/file.html.twig";
import demoData from "@openeuropa/bcl-file/data/data.js";
import legacyData from "@openeuropa/bcl-file/data/data--legacy";
import demoCardData from "@openeuropa/bcl-file/data/data--card";

const getArgs = () => ({
  title: "",
  title_tag: "h2",
});

const getArgTypes = () => ({
  ...getTitleControls(),
});

const applyArgs = (data, args) => {
  correctPaths(data);

  return Object.assign(data, args);
};

export default {
  title: "Paragraphs/File",
  parameters: {
    badges: ["deprecated"],
    viewport: {
      defaultViewport: "tablet",
    },
    design: [
      {
        name: "Mockup - File",
        type: "figma",
        url: "https://www.figma.com/file/7aJedLkk8hiDoD3RcxTnQi/BCL-Starter-kit?node-id=6818%3A91821",
      },
    ],
  },
};

export const Default = (args) => file(applyArgs(demoData, args));

Default.args = getArgs();
Default.argTypes = getArgTypes();

export const Card = (args) => file(applyArgs(demoCardData, args));

Card.args = getArgs();
Card.argTypes = getArgTypes();

export const WithoutLanguage = (args) =>
  file(
    applyArgs(
      {
        ...demoData,
        language: "",
        language_code: "",
        download: { ...demoData.download, label: "" },
        translation: {},
      },
      args,
    ),
  );

WithoutLanguage.args = getArgs();
WithoutLanguage.argTypes = getArgTypes();

export const LegacyParameters = (args) => file(applyArgs(legacyData, args));

LegacyParameters.args = getArgs();
LegacyParameters.argTypes = getArgTypes();
