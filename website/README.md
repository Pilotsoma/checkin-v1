# Check-In website

The organization's website: plain HTML and CSS, with no build step and nothing to install.

| Page           | What's on it                                                            |
| -------------- | ----------------------------------------------------------------------- |
| `index.html`   | Home: the main quote, who we are, meet the team, what we do             |
| `join.html`    | New member information: the member form, the Remind code, WhatsApp link |
| `contact.html` | Email, Instagram and TikTok                                             |

"Who we are" and "What we do" in the top menu scroll down the home page. "New members"
and "Contact" open their own pages.

## See it

Double-click `index.html` to open it in a browser. Or, from the project folder:

```bash
npx serve website
```

## Common changes

Open the file in any text editor, change the words between the tags, and save.

**Add the member form link.** In `join.html`, search for `FORM LINK`. The comment there
has the button to paste in; put the form's link where it says `PASTE-THE-FORM-LINK-HERE`,
then delete the `<p class="pending">` line under it.

**Add headshots or team members.** In `index.html`, search for `To add a headshot`. Put
the photo in `img/team/` (square, about 800 × 800). In that person's card, add
`with-photo` to the class (`<li class="member with-photo">`) and swap the heart with
their initials for the `<img ...>` line from the comment, using the photo's file name.
To add someone new, copy a whole card (`<li class="member">` to `</li>`) and change the
name, role and initials.

Before posting anyone's photo, get their OK, and a parent's OK if they're under 18.

**Change the logo.** Replace `img/logo.svg` (used in the header, the footer and the
browser tab) and `img/apple-touch-icon.png` (the icon when someone saves the site to a
phone's home screen). If the new logo already has the name in it, delete
`<span>Check-In</span>` next to the logo in each page's header and footer.

**Change the header, footer or crisis lines.** These are copied into all three pages,
so make the same change in each one. The crisis lines should always match
`content/safety/resources.json` in the app, and any change to them should be reviewed by
an adult professional first.

**Change colours or fonts.** They're at the top of `css/site.css`. Every text colour has
been checked for contrast against its background, so check again if you change one.

## Writing rules (same as the app)

- Calm, plain words. No exclamation marks.
- Never promise anything the group can't do, like answering messages fast or giving advice.
- Keep "Need help now?" in the header of every page.
- Check-In is run by students. It isn't therapy, counseling, or an emergency service, and
  the footer says so.

## Put it online

Any free static host works, because it's just files. The quickest is Netlify Drop: drag
the `website` folder onto its page and it gives you a link. Cloudflare Pages and Vercel
also work; point them at the `website` folder, with no build command.

## Files

```
index.html, join.html, contact.html   the pages
css/site.css                          all the styling (colours and fonts at the top)
js/site.js                            the "Need help now?" pop-up and the copy buttons
fonts/                                Fraunces Soft and Figtree (SIL Open Font License)
img/                                  logo and icons; team photos go in img/team/
```
