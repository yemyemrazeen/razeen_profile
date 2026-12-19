# Ahamed Razeen — Portfolio (2026 redesign)

A premium, light and colourful creative-developer portfolio: pastel lavender / sky / mint / peach / pink washes on a cream base,
a single type family, glass surfaces, bento layouts and GSAP-powered motion.

**Typography:** Josefin Sans (one variable font, embedded).

**Stack:** HTML5 · Tailwind CSS 3.4 · Vanilla JavaScript · GSAP 3 + ScrollTrigger · Lucide icons. No framework.

## Run

Open `index.html` directly, or serve the folder (`npx serve .` / `python3 -m http.server`). Everything (fonts, icons, GSAP) is local,
so the site also works offline and from disk.

## Edit & rebuild

```
npm install        # once
npm run build      # Tailwind CSS → styles.css, Lucide icon subset → icons.js, GSAP → assets/js/vendor
npm run dev        # watch CSS while editing
```

Run `npm run build` after changing Tailwind classes, `assets/css/input.css`, or adding a new `data-lucide="…"` icon.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All sections and the case-study modal. Project data lives in `<script id="project-data">` at the bottom. |
| `assets/css/input.css` | Design system (tokens, components, motion states). Compiled to `styles.css`. |
| `assets/js/main.js` | Core behaviour, works without GSAP: menu, nav pill, filters, modal, contact form, counters, rotating roles, magnetic buttons. |
| `assets/js/motion.js` | GSAP + ScrollTrigger layer: entrance, word reveals, staggered cards, image reveals, timeline/process line drawing, parallax. |
| `assets/js/icons.js` | Generated Lucide subset (plus `brand-*` technology marks from Simple Icons, CC0, in `scripts/brand-icons.json`). |

## Contact form

The form posts to **`sendmail.php`** (for PHP hosting such as cPanel/Hostinger). It:

- emails you a styled enquiry (Reply-To is the visitor, with Call and WhatsApp links),
- emails the visitor a "message received" confirmation (`$SEND_CONFIRMATION` at the top of the file),
- returns JSON to the site's JavaScript, which shows the in-page success panel, or shows a full success / error page if JavaScript is off,
- escapes everything the visitor types and blocks header injection; a hidden spam-trap field drops bot submissions.

Settings (recipient, confirmation email, auto-redirect seconds, logo) are at the top of `sendmail.php`. If emails land in spam, set `$FROM_EMAIL` to an address on your own domain (e.g. `no-reply@yourdomain.com`).

Upload the whole folder; `sendmail.php` must sit next to `index.html`. The old `sendmail.php` and `images/logo.png` are no longer needed.

### Optional: EmailJS instead of PHP

For hosting without PHP (GitHub Pages, Netlify), fill in the EmailJS keys below. When they're set, EmailJS is used instead of `sendmail.php`.


The form sends email straight from the browser through [EmailJS](https://www.emailjs.com/) (free plan: 200 emails/month), so no PHP or server is needed. It shows a spinner while sending, a success panel with an animated tick, and an error message with an "Use your email app instead" link if sending fails. A hidden spam-trap field silently drops bot submissions.


1. Sign up at emailjs.com.
2. **Email Services → Add New Service → Gmail**, connect `yem.yem.razeen@gmail.com`. Copy the **Service ID**.
3. **Email Templates → Create New Template**:
   - **Subject:** `New enquiry: {{subject}}`
   - **To Email:** `yem.yem.razeen@gmail.com`
   - **From Name:** `{{name}} via Portfolio`
   - **Reply To:** `{{email}}` (so hitting Reply in Gmail answers the visitor)
   - **Content:** switch the editor to code view (`<>`) and paste all of `email/emailjs-template.html`.
   - Save and copy the **Template ID**.
4. **Account → General**: copy the **Public Key**.
5. **Account → Security**: add your website's domain to the allowed list so others can't use your key.
6. **Confirmation email to the visitor** (optional): create a second template:
   - **Subject:** `Thanks for your message, {{name}}`
   - **To Email:** `{{email}}`
   - **From Name:** `Ahamed Razeen`
   - **Reply To:** `yem.yem.razeen@gmail.com`
   - **Content:** code view, paste all of `email/emailjs-autoreply-template.html`. Save and copy its **Template ID**.
7. In `index.html`, on `<form id="contact-form">`, replace `YOUR_SERVICE_ID`, `YOUR_TEMPLATE_ID`, `YOUR_PUBLIC_KEY` and `YOUR_AUTOREPLY_TEMPLATE_ID`. Leave the last one as it is to skip the confirmation email.

Each enquiry uses 2 of the 200 free monthly emails when the confirmation email is on.

Template variables the form sends: `{{name}}`, `{{email}}`, `{{phone}}`, `{{phone_link}}` (for tel: links), `{{phone_wa}}` (digits only, for WhatsApp links), `{{subject}}`, `{{message}}`, `{{sent_at}}` (IST), `{{page}}`.

## Motion & accessibility

- Content is never hidden without a fallback: if GSAP fails to load, `main.js` switches to CSS/IntersectionObserver reveals;
  if anything still fails, a 3.5 s safety flag shows everything.
- `prefers-reduced-motion` disables all animation, the role rotator and the marquee.
- Magnetic buttons, spotlight cards and hero tilt run only on mouse/trackpad devices.

## Still to fill

- **GitHub and Instagram links:** search `data-social-todo` in `index.html` (3 places each) and replace `#github-url-needed` / `#instagram-url-needed` with your profile URLs.
- **Project case studies:** "Technologies" (all projects) and "My role" (VR Designs, Tiffin Ready) are hidden until you fill them in the `project-data` JSON.
- **Profile photo:** replace the `<img>` inside `.avatar__img` with `<img src="assets/img/brand/your-photo.jpg" alt="Ahamed Razeen" class="avatar__photo">`.

## Résumé

`assets/resume/Resume-Ahamed-Razeen.pdf` is linked from every Résumé button (downloads directly).
