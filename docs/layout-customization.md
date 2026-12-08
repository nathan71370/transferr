# Layout customization

It is easy to customize the look of PsiTransfer. Almost all functional components are encapsulated
in the upload- and download-app and they only need a root element where they can be mounted.
This elements must have the attribute `id="upload"` and `id="download"`, respectively.

This fork ships its own small stylesheet, without any CSS framework:
[public/assets/styles.css](../public/assets/styles.css). Colours, fonts and radii are CSS variables
declared at the top of that file (`--paper`, `--surface`, `--ink`, `--score`…), with a light and a
dark set; the visitor's choice is handled by [public/assets/theme.js](../public/assets/theme.js).
The two typefaces (Bricolage Grotesque and Figtree, SIL Open Font License) are served from
`public/assets/fonts`, nothing is loaded from another site.

If you want to give PsiTransfer your own custom look and feel just edit the files in `public/pug` and/or
the `styles.css`. If you need to deliver assets like a custom logo put it into the `assets` folder.
