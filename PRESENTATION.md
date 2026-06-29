# Business Presentation Setup

## What Was Created

A non-technical Slidev presentation for business users explaining the new release management approach.

**Location:** `/agile/` directory  
**Live URL:** https://cicd-demo.ganibek.com/agile/

## Presentation Content

The presentation covers:

1. **Why We're Changing** - Benefits of the new approach
2. **Three Types of Work:**
   - Regular features (1 week) - weekly batch releases
   - Long features (3+ weeks) - hidden with feature flags
   - Big changes (architectural) - separate environment
3. **Weekly Cycle** - What happens each day
4. **Business User Role** - Testing on Fridays, approving features
5. **Testing Board** - Jira columns explained
6. **What If Something Goes Wrong** - Handling failures
7. **Benefits** - Faster delivery, clear focus, full visibility
8. **Q&A** - Common questions

## Key Features

- ✅ No technical jargon
- ✅ Visual diagrams (Mermaid charts)
- ✅ Interactive slides with click-through animations
- ✅ Presenter notes included
- ✅ Mobile-friendly
- ✅ Can be presented in full-screen mode

## Development

To preview the presentation locally:

```bash
cd agile
npm run dev
```

This opens the presentation in your browser with hot reload.

## Editing

Edit `agile/slides.md` to modify the presentation content. The format is Markdown with special Slidev syntax:

- `---` separates slides
- `layout: center` changes slide layout
- `<v-clicks>` adds click-through animations
- Mermaid diagrams for flowcharts

See [Slidev documentation](https://sli.dev/guide/syntax) for more details.

## Deployment

The presentation is automatically built and deployed when you run:

```bash
./deploy.sh
```

This:
1. Builds the presentation to `agile/dist/`
2. Uploads all files to S3
3. Invalidates CloudFront cache
4. Makes it available at `/agile/` path

## Presenter Mode

When presenting, press `P` to open presenter mode in a separate window. This shows:
- Current slide
- Next slide preview
- Speaker notes
- Timer

## Export to PDF

To export the presentation as PDF:

```bash
cd agile
npm run export
```

This creates `slides-export.pdf` in the agile directory.

## Integration with Main Site

The main landing page (index.html) now includes a link to the presentation at the bottom, styled as a call-to-action button.

## File Structure

```
agile/
├── slides.md           # Presentation content (edit this!)
├── package.json        # Dependencies
├── components/         # Custom Vue components (if needed)
├── pages/             # Additional pages (if needed)
├── dist/              # Built presentation (generated)
└── README.md          # Documentation
```

## Tips for Presenting

1. Use arrow keys or space to navigate
2. Press `F` for fullscreen
3. Press `O` for overview mode (see all slides)
4. Press `D` to toggle dark mode
5. Press `P` for presenter mode
6. Press `?` to see all shortcuts

## Customization

To change the theme, edit the frontmatter in `slides.md`:

```yaml
---
theme: seriph  # Try: default, apple-basic, bricks, etc.
---
```

Available themes: https://sli.dev/resources/theme-gallery

## Live URL

**https://cicd-demo.ganibek.com/agile/index.html**

**Note:** CloudFront doesn't support default directory indexes for subdirectories. The presentation must be accessed via the full path `/agile/index.html` rather than `/agile/`.
