import { MetadataRoute } from "next";
import { getAllMdx, getAllProducts } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://sky-interactive.in";

  const [blogs, casestudies, writings, products] = await Promise.all([
    getAllMdx("blogs"),
    getAllMdx("casestudies"),
    getAllMdx("writings"),
    getAllProducts(),
  ]);

  const blogUrls = blogs.map((post) => ({
    url: `${baseUrl}/blogs/${post.slug}`,
    lastModified: new Date(post.frontmatter.publishedAt || new Date()),
  }));

  const caseStudyUrls = casestudies.map((post) => ({
    url: `${baseUrl}/casestudies/${post.slug}`,
    lastModified: new Date(post.frontmatter.publishedAt || new Date()),
  }));

  const writingUrls = writings.map((post) => ({
    url: `${baseUrl}/writings/${post.slug}`,
    lastModified: new Date(post.frontmatter.publishedAt || new Date()),
  }));

  const productUrls = products.map((product) => ({
    url: `${baseUrl}/store/product/${product.slug}`,
    lastModified: new Date(),
  }));

  const routes = ["", "/about", "/projects", "/blogs", "/writings", "/store", "/studio", "/labs"].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
    })
  );

  return [...routes, ...blogUrls, ...caseStudyUrls, ...writingUrls, ...productUrls];
}
