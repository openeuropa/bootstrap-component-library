// Parameters currently passed by oe_bootstrap_theme/components/file/file.twig.
module.exports = {
  item_title: "Example document",
  language: "English",
  meta: "(4.3 kB - PDF)",
  icon_path: "/icons.svg",
  icon: { name: "file-pdf-fill", size: "2xl" },
  download: {
    label: "Get the file",
    path: "/document.pdf",
    icon: { name: "download", size: "fluid", path: "/icons.svg" },
  },
  translation: {
    id: "legacy-file-translations",
    label: {
      label: "Other languages (1)",
      icon_position: "after",
      icon: { name: "caret-down-fill", size: "2xs", path: "/icons.svg" },
    },
    items: [
      {
        title: "translation_bg.docx",
        language: "български",
        meta: "(39.4 kB - DOC)",
        download: { label: "Get the file", path: "/translation_bg.docx" },
      },
    ],
  },
};
