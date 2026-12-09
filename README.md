# Hisham Hasabo — portfolio site

A static one-page portfolio. No build step, no framework, no dependencies. Open
`index.html` in a browser and it works.

```
index.html       the page and all the copy
styles.css       layout, colour tokens, light and dark themes, print styles
main.js          theme toggle, scroll reveal, active nav, copy-email
photo.jpg        hero portrait (4:5, 900 x 1125)
photo-full.jpg   the uncropped original, kept in case you want a different crop
README.md        this file
```

## Put your own photo in

Replace `photo.jpg` with your photo, keeping the same filename. A 4:5
portrait works best (900 x 1125 or larger). Nothing else needs to change: the
hero reads `assets/photo.jpg` and crops it with `object-fit: cover`, aligned to
the upper part of the frame (`object-position: 50% 22%` in `styles.css`) so a
face stays in view. If your new photo is framed differently, adjust that value.

## Edit the copy

Everything lives in `index.html`, section by section, in the order it appears:

- hero: `.hero-copy`, and the four numbers in `.stats`
- work: five `.card` blocks; the first is the wide featured card
- about: `.about-body`, plus the `.facts` list
- skills: four `.skill-group` blocks
- education and training: the `.timeline` list
- freelance: four `.service` blocks
- contact: the email address appears in three places (the hero button, the
  contact block, and the copy button's `data-copy`). The phone number appears
  twice: the `tel:` link and the `wa.me` WhatsApp link (`https://wa.me/201014525311`,
  international format with no plus sign or spaces). Update both if the number
  changes.

Links to swap when something changes: the LinkedIn, GitHub and Upwork URLs in
`.socials`, and each project's repository link in `.card-links`.

## Publish it

Any static host, all free:

- **GitHub Pages**: create a repository, upload these files at the top level,
  then Settings > Pages > Source: deploy from branch, `main` / root.
- **Netlify**: drag the whole folder onto app.netlify.com/drop.
- **Vercel**: import the folder as a project, framework preset "Other".

A custom domain (`hishamhasabo.dev`, for example) can be pointed at any of them
later without touching the files.

## Notes

- Light and dark themes: the toggle in the header follows the visitor's system
  setting on the first visit and remembers their choice afterwards.
- Keyboard and screen readers: skip link, visible focus rings, one `h1`, real
  landmarks, `aria-current` on the active nav item, `prefers-reduced-motion`
  respected, print styles included.
- No web fonts, no tracking, no third-party scripts. The page is about 620 KB,
  almost all of it the photo.
