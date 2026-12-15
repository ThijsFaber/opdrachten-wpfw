export const contentTypes = {
  projects: {
    title: "Projecten",
    singular: "Project",
    route: "/projecten",
    endpoint: "/Project",
    dateField: "datum",
    dateLabel: "Datum",

    fields: [
      {
        name: "title",
        label: "Titel",
      },
      {
        name: "beschrijving",
        label: "Beschrijving",
        multiline: true,
      },
      {
        name: "categorie",
        label: "Categorie",
      },
      {
        name: "githubUrl",
        label: "GitHub-URL",
        type: "url",
      },
    ],
  },

  blogposts: {
    title: "Blogposts",
    singular: "Blogpost",
    route: "/blog",
    endpoint: "/BlogPost",
    dateField: "publicatiedatum",
    dateLabel: "Publicatiedatum",

    fields: [
      {
        name: "title",
        label: "Titel",
      },
      {
        name: "inhoud",
        label: "Inhoud",
        multiline: true,
        minLength: 10,
        hint: "Gebruik minimaal 10 tekens.",
      },
    ],
  },
};