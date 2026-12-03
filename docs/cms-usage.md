# Editing the Solvix website

> Historical editor instructions: the editing interface has been removed. Do not follow the provisioning, editing, database or rollout steps below. Public published-data reads remain available. See [the removal report](admin-removal-report.md).

## Make a change

1. Sign in to **Solvix Group Workspace → Content library** as an Administrator.
2. Search for a page/section, or choose a group such as Home, About, Businesses, Contact, Navigation, Footer, SEO or Site settings.
3. Choose **Edit block**. **Create draft** means that section is still using the original website defaults.
4. Edit the labelled fields. Lists have **Add item**, **Remove**, **↑** and **↓** controls. Essential list slots and heading segments cannot be removed into an invalid shape.
5. Choose **Save draft**. This does **not** change the live website.
6. Open the block again and choose **Compare live / draft**. Review the saved content, then **Publish** and confirm.
7. Use **Open on site ↗** to check the public page. Reload to see the latest publication. Already-open tabs also refresh on focus and approximately once a minute.

Only Administrators can save, publish, restore, upload, replace or delete. Editors retain the existing read-only content access; their request-inbox permissions are unchanged.

## Find common content

| What to change | Search for |
| --- | --- |
| Hero slides, headlines, buttons and video URLs | `hero.slides` |
| Business descriptions, images and capabilities | `businesses.verticals` |
| Phone numbers, email and address | `contact.details` |
| Menus and links | `navigation.links`, `navigation.mobileLinks`, `navigation.megaMenus` |
| Logo images | `site.logo` |
| Favicon, site identity and canonical origin | `site.settings` |
| Section wording, cards and captions | About, Projects, Research, Careers, etc. |
| Footer links and copyright wording | `footer.content` |
| Search entries or assistant answers | `site.search`, `site.assistant` |
| Form dropdown wording | `site.formOptions` (labels only; submitted values stay unchanged) |
| Page titles, descriptions and sharing images | `seo.` followed by the page name |
| Public error-message wording | `site.messages` |
| News headlines and destinations | Workspace → **News cache**; active items are public |

Text is plain text, not HTML. Styled headings have separate segments. Keep numbered placeholders such as `{0}` and `{1}`: the website fills these with references, names or calculated values. The server rejects unsafe links or invalid content.

## Images and other media

- Choose **Media** in the Content group filter to browse/search assets and uploads.
- **Upload image** accepts JPEG, PNG, WebP or AVIF up to **8 MB / 40 megapixels**. Animated images and SVG uploads are not accepted. Optimized display and thumbnail versions are created automatically.
- In a form, choose **Choose media**, select the image, then review its page-specific **Alternative text** field. Library alt text describes the asset; selecting it does not automatically overwrite page alt text. Leave alt text blank only for decorative images.
- **Crop focus (optional)** lets you position uploaded/selected photo and hero-media crops horizontally/vertically (0–100%). It changes that use of the image, not the original file. Pick a URL from the library first if the field currently uses a short asset basename. Uncropped logos are unaffected.
- Bundled assets are read-only. Upload a new image and choose it in the relevant field to replace one without a deployment.
- **Replace** changes **every live page and historical version using that uploaded image URL immediately**. Upload a separate image instead for a draft-only change.
- **Delete** hides an upload from the library, with a warning listing known draft/live/history usage. Existing URLs and bytes remain available so pages and version restores do not break. This is not permanent erasure or a way to revoke a previously public image.
- Display images are public. Do not upload confidential/client material. Original bytes are retained in restricted database storage and are not served publicly.
- Video and PDF **links** are editable, but the uploader processes images only. Use an existing hosted video/PDF URL; keep MP4/WebM fields appropriate to their formats.

## Recover or remove content

- **Previous versions → Preview** loads a version into the form. **Restore this version** makes it the saved draft. Publish separately when ready.
- **Delete block** moves a saved block to **Trash** after confirmation. The site uses original defaults instead; deletion does not remove the section's layout.
- **Trash → Restore draft** recovers it without publishing.
- **Unpublish** removes the live override and uses original defaults, retaining the draft/history.
- A conflict warning means someone else changed the block: reopen it and review their work before trying again.
- An older incompatible block/version opens safely as JSON. **Use original defaults** loads the current form format without saving or deleting the old data; save a draft when ready. Previous values remain in history.

Legacy CMS rows retain their values and old flags but are not made live automatically during migration. Review and explicitly **Publish** them in the upgraded workspace. Do not use the separate Firebase editor.

**Advanced: edit raw JSON** is an Administrator escape hatch. Normal editing does not require it. Entirely new page layouts, tool/service types or behaviours still require a developer; editing/adding items in an existing content list does not.
