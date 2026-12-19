<?php
/**
 * Portfolio contact form handler.
 *
 * - Sends you a styled HTML enquiry email (Reply-To is the visitor, so "Reply" answers them).
 * - Optionally sends the visitor a "message received" confirmation email.
 * - Shows a modern success / error page, or returns JSON when the site's JavaScript calls it.
 * - Accepts the new form fields (name, email, phone, subject, message) and the old ones (fullname, massage).
 */

/* ===================== Settings ===================== */
$TO            = 'yem.yem.razeen@gmail.com';       // where enquiries go
$OWNER_NAME    = 'Ahamed Razeen';
$OWNER_TITLE   = 'Senior UI Developer & UI/UX Designer';
$FROM_EMAIL    = '';      // e.g. 'no-reply@yourdomain.com' — leave empty to use no-reply@<your domain>
$SEND_CONFIRMATION = true; // also email the visitor a "message received" note
$HOME_URL      = './';     // where "Back to portfolio" goes
$LOGO_PATH     = 'assets/img/brand/razeen-logo.png';
$REDIRECT_SECONDS = 0;    // set e.g. 8 to return to the portfolio automatically (0 = stay)
/* ==================================================== */

header('X-Content-Type-Options: nosniff');

$wantsJson = (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false)
          || (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest');

function field($keys) {
  foreach ((array) $keys as $k) {
    if (isset($_POST[$k]) && is_string($_POST[$k])) return trim($_POST[$k]);
  }
  return '';
}
function e($s) { return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }
function oneLine($s) { return trim(preg_replace('/[\r\n\t]+/', ' ', $s)); } // blocks header injection

$base = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
$dir  = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
$logoUrl = $base . $dir . '/' . ltrim($LOGO_PATH, '/');

/* ---------- Result page / JSON ---------- */
function respond($ok, $title, $text, $status = 200) {
  global $wantsJson, $HOME_URL, $LOGO_PATH, $REDIRECT_SECONDS, $OWNER_NAME;
  http_response_code($status);
  if ($wantsJson) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => $ok, 'message' => $text]);
    exit;
  }
  header('Content-Type: text/html; charset=utf-8');
  $redirect = ($ok && $REDIRECT_SECONDS > 0) ? '<meta http-equiv="refresh" content="' . (int) $REDIRECT_SECONDS . ';url=' . e($HOME_URL) . '">' : '';
  $icon = $ok
    ? '<svg class="icon" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7.5 7.5L37.5 19"/></svg>'
    : '<svg class="icon icon--err" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M19 19l14 14M33 19L19 33"/></svg>';
  $secondary = $ok
    ? '<a class="btn btn--ghost" href="mailto:' . e($GLOBALS['TO']) . '">Email me directly</a>'
    : '<a class="btn btn--ghost" href="javascript:history.back()">Go back and try again</a>';
  $countdown = ($ok && $REDIRECT_SECONDS > 0) ? '<p class="note">Taking you back in <span id="s">' . (int) $REDIRECT_SECONDS . '</span>s…</p>' : '';
  ?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?= e($title) ?> · <?= e($OWNER_NAME) ?></title>
<?= $redirect ?>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root { --ink:#272340; --soft:#5B5675; --mute:#8A84A3; --violet:#6347C9; --rose:#B83A72;
          --grad: linear-gradient(120deg,#6347C9 0%,#8B4FD0 45%,#B83A72 100%); --ease: cubic-bezier(.16,1,.3,1); }
  * { box-sizing: border-box; }
  html, body { height: 100%; }
  body { margin: 0; font-family: 'Josefin Sans', system-ui, sans-serif; color: var(--ink); background: #FFF9F2;
         display: grid; place-items: center; padding: 24px; overflow: hidden; -webkit-font-smoothing: antialiased; }
  /* soft pastel washes like the portfolio */
  .bg { position: fixed; inset: 0; z-index: -1; pointer-events: none;
        background:
          radial-gradient(40rem 30rem at 12% 18%, rgba(200,183,251,.55), transparent 60%),
          radial-gradient(34rem 28rem at 88% 12%, rgba(255,212,229,.6), transparent 60%),
          radial-gradient(36rem 30rem at 80% 90%, rgba(255,226,204,.6), transparent 60%),
          radial-gradient(30rem 26rem at 15% 92%, rgba(204,240,222,.6), transparent 60%); }
  .bg::after { content:''; position:absolute; inset:0; opacity:.5;
        background-image: linear-gradient(rgba(39,35,64,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(39,35,64,.045) 1px, transparent 1px);
        background-size: 64px 64px; mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%); -webkit-mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%); }
  .card { width: 100%; max-width: 32rem; text-align: center; padding: 44px 36px 36px; border-radius: 28px;
          background: rgba(255,255,255,.72); border: 1px solid #fff; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 2px 4px rgba(39,35,64,.04), 0 40px 80px -40px rgba(99,71,201,.45);
          animation: rise .8s var(--ease) both; }
  .logo { height: 44px; width: auto; margin: 0 auto 28px; display: block; }
  .icon { width: 84px; height: 84px; margin: 0 auto 22px; display: block; fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round;
          filter: drop-shadow(0 16px 24px rgba(99,71,201,.3)); }
  .icon circle { stroke: var(--violet); fill: #F1ECFF; stroke-dasharray: 151; stroke-dashoffset: 151; animation: draw .8s var(--ease) .25s forwards; }
  .icon path   { stroke: var(--violet); stroke-dasharray: 40; stroke-dashoffset: 40; animation: draw .5s var(--ease) .85s forwards; }
  .icon--err { filter: drop-shadow(0 16px 24px rgba(184,58,114,.3)); }
  .icon--err circle { stroke: var(--rose); fill: #FFEEF5; }
  .icon--err path { stroke: var(--rose); }
  h1 { margin: 0; font-size: clamp(1.75rem, 4vw, 2.2rem); line-height: 1.2; font-weight: 700; letter-spacing: -.01em; }
  h1 span { background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
  p.lead { margin: 12px auto 0; max-width: 26rem; font-size: 1.05rem; line-height: 1.6; color: var(--soft); }
  .actions { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 30px; }
  .btn { display: inline-flex; align-items: center; gap: 8px; min-height: 50px; padding: 0 26px; border-radius: 999px;
         font: inherit; font-weight: 600; font-size: .95rem; text-decoration: none; transition: transform .3s var(--ease), box-shadow .3s, background-position .5s; }
  .btn--primary { color: #fff; background: var(--grad); background-size: 160% 100%; box-shadow: 0 14px 30px -14px rgba(184,58,114,.6); }
  .btn--primary:hover { background-position: 100% 0; transform: translateY(-2px); }
  .btn--ghost { color: var(--ink); background: rgba(255,255,255,.7); border: 1px solid rgba(39,35,64,.1); }
  .btn--ghost:hover { color: var(--violet); border-color: rgba(99,71,201,.35); background: #fff; transform: translateY(-2px); }
  .btn:focus-visible { outline: 2.5px solid var(--violet); outline-offset: 3px; }
  .note { margin: 22px 0 0; font-size: .85rem; color: var(--mute); }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes rise { from { opacity: 0; transform: translateY(18px) scale(.98); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .card, .icon circle, .icon path { animation: none; stroke-dashoffset: 0; } }
  @media (max-width: 480px) { .card { padding: 36px 22px 28px; } .btn { width: 100%; justify-content: center; } }
</style>
</head>
<body>
  <div class="bg" aria-hidden="true"></div>
  <main class="card" role="<?= $ok ? 'status' : 'alert' ?>">
    <a href="<?= e($HOME_URL) ?>"><img class="logo" src="<?= e($LOGO_PATH) ?>" alt="<?= e($OWNER_NAME) ?>"></a>
    <?= $icon ?>
    <h1><?= $ok ? 'Message <span>sent!</span>' : e($title) ?></h1>
    <p class="lead"><?= $text ?></p>
    <div class="actions">
      <a class="btn btn--primary" href="<?= e($HOME_URL) ?>">&larr; Back to portfolio</a>
      <?= $secondary ?>
    </div>
    <?= $countdown ?>
  </main>
  <?php if ($ok && $REDIRECT_SECONDS > 0): ?>
  <script>(function(){var s=<?= (int) $REDIRECT_SECONDS ?>,el=document.getElementById('s');setInterval(function(){if(s>0)el.textContent=--s;},1000);})();</script>
  <?php endif; ?>
</body>
</html>
<?php
  exit;
}

/* ---------- Only accept POST ---------- */
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
  header('Location: ' . $HOME_URL);
  exit;
}

/* ---------- Spam trap: bots fill the hidden "company" field ---------- */
if (field('company') !== '') {
  respond(true, 'Message sent', 'Thanks for reaching out. I\'ll get back to you soon.');
}

/* ---------- Read & validate ---------- */
$name    = oneLine(field(['name', 'fullname']));
$email   = oneLine(field('email'));
$phone   = oneLine(field(['phone', 'mobile']));
$subject = oneLine(field('subject'));
$message = field(['message', 'massage']);

$errors = [];
if ($name === '' || mb_strlen($name) > 100)                     $errors[] = 'your name';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))                 $errors[] = 'a valid email address';
$digits = preg_replace('/\D/', '', $phone);
if (strlen($digits) < 7 || strlen($digits) > 15)                $errors[] = 'a valid mobile number';
if ($subject === '' || mb_strlen($subject) > 150)               $errors[] = 'a subject';
if ($message === '' || mb_strlen($message) > 5000)              $errors[] = 'a message';

if ($errors) {
  respond(false, 'Something\'s missing', 'Please add ' . e(implode(', ', $errors)) . ' and send it again.', 422);
}

/* ---------- Build emails ---------- */
$host   = preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? 'localhost'));
$from   = $FROM_EMAIL ?: 'no-reply@' . $host;
$sentAt = (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('j M Y, g:i a') . ' IST';
$telLink = preg_replace('/[^\d+]/', '', $phone);
$waLink  = $digits;

$N = e($name); $E = e($email); $P = e($phone); $S = e($subject); $M = nl2br(e($message)); $L = e($logoUrl);

$font = "font-family:'Josefin Sans',Segoe UI,Helvetica,Arial,sans-serif;";
$label = 'margin:0;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#8A84A3;font-weight:600;';
$grad = 'background:#6347C9;background-image:linear-gradient(120deg,#6347C9 0%,#8B4FD0 45%,#B83A72 100%);';

$ownerHtml = <<<HTML
<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F6F1EA;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">$N sent a message from your portfolio: $S</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F6F1EA;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;$font">
  <tr><td style="$grad border-radius:24px 24px 0 0;padding:36px;">
    <p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.78);font-weight:600;">Portfolio · New enquiry</p>
    <h1 style="margin:0;font-size:28px;line-height:1.25;color:#fff;font-weight:700;">$S</h1>
    <p style="margin:12px 0 0;font-size:15px;color:rgba(255,255,255,.85);">from <strong style="color:#fff;">$N</strong></p>
  </td></tr>
  <tr><td style="background:#fff;padding:32px 36px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F4FF;border:1px solid #E9E2FF;border-radius:16px;"><tr><td style="padding:18px 20px;">
      <p style="$label">Name</p><p style="margin:4px 0 14px;font-size:16px;color:#272340;font-weight:600;">$N</p>
      <p style="$label">Email</p><p style="margin:4px 0 14px;font-size:16px;"><a href="mailto:$E" style="color:#6347C9;text-decoration:none;font-weight:600;">$E</a></p>
      <p style="$label">Mobile</p><p style="margin:4px 0 0;font-size:16px;"><a href="tel:$telLink" style="color:#6347C9;text-decoration:none;font-weight:600;">$P</a></p>
    </td></tr></table>
    <p style="margin:28px 0 10px;$label">Message</p>
    <div style="font-size:16px;line-height:1.7;color:#3A3555;border-left:3px solid #C8B7FB;padding:2px 0 2px 18px;">$M</div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:32px 0 28px;"><tr>
      <td style="border-radius:999px;$grad"><a href="mailto:$E?subject=Re:%20$S" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:700;color:#fff;text-decoration:none;border-radius:999px;">Reply to $N &rarr;</a></td>
      <td width="10" style="width:10px;"></td>
      <td style="border-radius:999px;border:1.5px solid #D9CFFF;background:#fff;"><a href="https://wa.me/$waLink" style="display:inline-block;padding:12.5px 24px;font-size:15px;font-weight:700;color:#6347C9;text-decoration:none;border-radius:999px;">WhatsApp</a></td>
    </tr></table>
  </td></tr>
  <tr><td style="background:#fff;border-top:1px solid #F0ECF7;border-radius:0 0 24px 24px;padding:18px 36px 24px;">
    <p style="margin:0;font-size:13px;line-height:1.6;color:#8A84A3;">Sent $sentAt from your portfolio contact form.</p>
  </td></tr>
</table></td></tr></table></body></html>
HTML;

$OWN = e($OWNER_NAME); $OWT = e($OWNER_TITLE);
$visitorHtml = <<<HTML
<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F6F1EA;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your message reached me. I'll get back to you soon.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F6F1EA;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;$font">
  <tr><td align="center" style="$grad border-radius:24px 24px 0 0;padding:40px 36px 36px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" width="64" height="64" style="width:64px;height:64px;border-radius:999px;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.55);color:#fff;font-size:30px;line-height:60px;font-weight:700;">&#10003;</td></tr></table>
    <h1 style="margin:20px 0 0;font-size:28px;line-height:1.25;color:#fff;font-weight:700;">Message received!</h1>
    <p style="margin:10px 0 0;font-size:16px;color:rgba(255,255,255,.88);">Thanks for getting in touch, $N.</p>
  </td></tr>
  <tr><td style="background:#fff;padding:32px 36px 8px;">
    <p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#3A3555;">Hi $N,</p>
    <p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#3A3555;">Your message has reached my inbox. I read every enquiry personally and usually reply within a day. Here's a copy of what you sent:</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F4FF;border:1px solid #E9E2FF;border-radius:16px;margin:8px 0 28px;"><tr><td style="padding:20px 22px;">
      <p style="$label">Subject</p><p style="margin:4px 0 16px;font-size:16px;color:#272340;font-weight:600;">$S</p>
      <p style="$label">Mobile</p><p style="margin:4px 0 16px;font-size:16px;color:#272340;font-weight:600;">$P</p>
      <p style="$label">Message</p><div style="margin:6px 0 0;font-size:15px;line-height:1.7;color:#3A3555;">$M</div>
    </td></tr></table>
    <p style="margin:0 0 6px;font-size:16px;line-height:1.7;color:#3A3555;">Talk soon,</p>
    <p style="margin:0 0 28px;font-size:18px;line-height:1.4;color:#272340;font-weight:700;">$OWN<br><span style="font-size:14px;font-weight:400;color:#8A84A3;">$OWT</span></p>
  </td></tr>
  <tr><td style="background:#fff;border-top:1px solid #F0ECF7;border-radius:0 0 24px 24px;padding:18px 36px 24px;">
    <p style="margin:0;font-size:13px;line-height:1.6;color:#8A84A3;">You're receiving this because you used the contact form on my portfolio on $sentAt. Need to add something? Just reply to this email.</p>
  </td></tr>
</table></td></tr></table></body></html>
HTML;

function encodeHeader($s) { return '=?UTF-8?B?' . base64_encode($s) . '?='; }
function sendHtml($to, $subject, $html, $fromName, $fromEmail, $replyTo) {
  $headers  = "MIME-Version: 1.0\r\n";
  $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
  $headers .= 'From: ' . encodeHeader($fromName) . " <$fromEmail>\r\n";
  $headers .= "Reply-To: $replyTo\r\n";
  $headers .= 'X-Mailer: PHP/' . phpversion();
  return @mail($to, encodeHeader($subject), $html, $headers, '-f' . $fromEmail);
}

$sent = sendHtml($TO, 'New enquiry: ' . $subject, $ownerHtml, $name . ' via Portfolio', $from, $email);

if (!$sent) {
  respond(false, 'Couldn\'t send your message',
    'Something went wrong on my side. Please try again in a minute, or email me directly at <a href="mailto:' . e($TO) . '">' . e($TO) . '</a>.', 500);
}

$confirmed = false;
if ($SEND_CONFIRMATION) {
  $confirmed = sendHtml($email, 'Thanks for your message, ' . $name, $visitorHtml, $OWNER_NAME, $from, $TO);
}

$first = e(strtok($name, ' '));
respond(true, 'Message sent',
  "Thanks, $first. " . ($confirmed
    ? 'A confirmation is on its way to <strong>' . e($email) . '</strong>, and I\'ll reply within a day.'
    : 'I\'ll reply to <strong>' . e($email) . '</strong> within a day.'));
