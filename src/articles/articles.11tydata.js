export default {
  layout: "article.njk",
  eleventyComputed: {
    permalink: (data) => (data.draft ? false : `/${data.slug}/`),
  },
};
