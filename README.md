# AIR WEB STUDIO

The official website of AIR WEB STUDIO, a web design studio based in Kawasaki, Japan. The site originally ran on PHP. When the studio stopped accepting inquiries, I moved the pages to static HTML and kept their original URL paths.

I spent most of my time deciding what each page should say and refining the wording. I also planned the site structure, revised the visual design over several iterations, and defined how the contact form should work. ChatGPT generated all the code.

[Visit the live site](https://airwebstudio.satoppy.com/)

## Pages

The repository root is the site's document root. Each page has its own HTML file and stylesheet.

| Page | HTML | CSS |
| --- | --- | --- |
| Home | [index.html](index.html) | [top.css](css/top.css) |
| Services | [service/index.html](service/index.html) | [service.css](css/service.css) |
| Website management packages | [package/index.html](package/index.html) | [package.css](css/package.css) |
| About the studio | [about/index.html](about/index.html) | [about.css](css/about.css) |
| Contact | [contact/index.html](contact/index.html) | [contact.css](css/contact.css) |
| Privacy policy | [policy/index.html](policy/index.html) | [policy.css](css/policy.css) |
| Sitemap | [sitemap/index.html](sitemap/index.html) | [sitemap.css](css/sitemap.css) |
| 404 error page | [404.html](404.html) | [404.css](css/404.css) |

## Shared code

- [style.css](css/style.css) defines the shared layout, typography, header, and footer.
- [main.js](main.js) controls the mobile menu and expandable FAQ answers. It also lets visitors enlarge and browse screenshots on the packages page.
