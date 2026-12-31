# Browser audit

Playwright in Chrome passed the temporary browser check. The home page offers a first-visit tour in a dialog. Accepting moves a labelled cursor through the page, scrolls to sections and ends with a replay option. Navigation stays fixed while content scrolls. A 53px header and menu replace it at tablet width. Menu opens as a white full-page overlay with a close control. At 390px the portrait shifts left by 10% and the heading starts 36px below the square. At 768px two columns remain. At 1024px the desktop sidebar appears. Exact media query cutoffs are inferred.

Faint dot fields fade from the upper right and lower left with about 13px pitch. The grayscale cutout has halftone detail and a faded base. The name, paragraphs and small outbound links align left. Thin lines divide a three-column strip. The last content is a monochrome activity graph and annual count. Desktop utilities sit below scrollable links and advertise Alt K and Alt J. The active route gains a dark arrow and indentation. Project pages begin at y80 with a 24px heading, introductory copy and pale rounded rows with app icons. See design-tokens.md for measurements and .qa/reference for private captures. Exact hover, focus, transition timings, actual shortcut handling, physical touch, storage lifetime and theme initialization on the reference remain unverified. Use native keyboard semantics, visible focus and reduced motion in this implementation.

## Route coverage

The matrix contains 80 viewport and 80 full-length images, each with its own geometry data per viewport. The first attempt waited for a main landmark that several inner pages lacked. Retrying against visible navigation or header elements produced captures for every requested route.

- [Home](https://bryllim.com/) has a first-visit tour and a persistent utility area. Its 1280px layout places the name at (768,112). At 390px that becomes (24,511).
- [Projects](https://bryllim.com/projects) and [experience](https://bryllim.com/experience) use aligned inner headings at (440,80) on desktop, (24,109) on mobile, followed by introductory copy. Experience uses a narrower icon or timeline rail.
- [Stack](https://bryllim.com/stack) has small mono labels and grouped content. This implementation groups verified tools by project.
- [Certifications](https://bryllim.com/certifications), [blog](https://bryllim.com/blog), [recommendations](https://bryllim.com/recommendations) and [affiliations](https://bryllim.com/affiliations) were inspected for shared shell behavior. Their personal and promotional material is excluded. Affiliations has no matching route in the portfolio brief.
