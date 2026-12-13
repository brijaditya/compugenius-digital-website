<?php
/* Compugenius Digital: free call booking.
   GET  book.php  -> the open times for the coming weeks (JSON)
   POST book.php  -> books one time, emails our team and the visitor (JSON) */

/* ---------- SETTINGS: change these to change when calls can be booked ---------- */
$SET = [
  'timezone'   => 'America/Chicago',   // the hours below are in Houston, Texas time
  'days'       => [1, 2, 3, 4, 5, 6, 7], // 1 = Monday ... 7 = Sunday
  'start'      => '10:00',             // first call starts
  'end'        => '18:00',             // last call ends
  'minutes'    => 30,                  // length of one call
  'notice_hrs' => 12,                  // a call cannot be booked sooner than this many hours from now
  'days_ahead' => 30,                  // how far ahead people can book
  'closed'     => [],                  // days off, for example ['2026-12-25', '2027-01-01']
  'meet_link'  => 'https://meet.google.com/zgu-jaky-wmf',   // the same Google Meet room is used for every call
  'team_email' => 'info@compugeniusdigital.com',
  'copy_to'    => ['sam@compugeniusdigital.com'],   // every booking email is also sent to these addresses
  'team_tz'    => 'Asia/Kolkata',      // the team email also shows the time in this time zone
];
/* ------------------------------------------------------------------------------ */

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
require __DIR__ . '/inc/mail.php';

function out($a, $code = 200) { http_response_code($code); echo json_encode($a); exit; }
function field($k, $max) { $v = isset($_POST[$k]) && is_string($_POST[$k]) ? trim($_POST[$k]) : ''; return mb_substr($v, 0, $max); }
function line($s) { return trim(preg_replace('/[\r\n\t]+/', ' ', $s)); }

/* every time we offer, as plain timestamps */
function all_slots($S) {
  $tz = new DateTimeZone($S['timezone']); $now = time(); $list = [];
  $day = new DateTime('today', $tz);
  for ($i = 0; $i <= $S['days_ahead']; $i++, $day->modify('+1 day')) {
    if (!in_array((int)$day->format('N'), $S['days'], true) || in_array($day->format('Y-m-d'), $S['closed'], true)) continue;
    $t = new DateTime($day->format('Y-m-d') . ' ' . $S['start'], $tz);
    $end = (new DateTime($day->format('Y-m-d') . ' ' . $S['end'], $tz))->getTimestamp();
    for (; $t->getTimestamp() + $S['minutes'] * 60 <= $end; $t->modify('+' . $S['minutes'] . ' minutes'))
      if ($t->getTimestamp() >= $now + $S['notice_hrs'] * 3600) $list[] = $t->getTimestamp();
  }
  return $list;
}
/* booked calls are kept in bookings.json, one folder above the website, never in the website files */
function read_booked($fh) {
  rewind($fh); $a = json_decode(stream_get_contents($fh) ?: '[]', true);
  $a = is_array($a) ? $a : []; $now = time();
  return array_values(array_filter($a, fn($b) => isset($b['slot']) && $b['slot'] > $now - 86400));
}
function when($ts, $tzName) { $d = new DateTime('@' . $ts); $d->setTimezone(new DateTimeZone($tzName)); return $d->format('l, F j, Y \a\t g:i A'); }

$file = __DIR__ . '/../bookings.json';
$fh = @fopen($file, 'c+');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $taken = [];
  if ($fh) { flock($fh, LOCK_SH); $taken = array_column(read_booked($fh), 'slot'); flock($fh, LOCK_UN); }
  out(['ok' => true, 'minutes' => $SET['minutes'], 'slots' => array_values(array_diff(all_slots($SET), $taken))]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['ok' => false], 405);

/* hidden field that people never fill in; robots do. Say "ok" and do nothing. */
if (field('website', 200) !== '') out(['ok' => true]);

$name  = line(field('name', 100));
$email = line(field('email', 150));
$phone = line(field('phone', 40));
$biz   = str_replace("\r", '', field('business', 1500));
$help  = str_replace("\r", '', field('help', 3000));
$list  = str_replace("\r", '', field('services', 6000));
$slot  = (int)field('slot', 12);
$vtz   = line(field('tz', 60));
if (!preg_match('~^[A-Za-z0-9_+\-/]{1,60}$~', $vtz)) $vtz = '';
if ($vtz !== '') { try { new DateTimeZone($vtz); } catch (Throwable $e) { $vtz = ''; } }

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen(preg_replace('/\D/', '', $phone)) < 7) out(['ok' => false, 'why' => 'details'], 422);

if ($fh) flock($fh, LOCK_EX);
$booked = $fh ? read_booked($fh) : [];
if (!in_array($slot, all_slots($SET), true) || in_array($slot, array_column($booked, 'slot'), true)) out(['ok' => false, 'why' => 'taken'], 409);

$houston = when($slot, $SET['timezone']) . ' Houston time';
$team    = when($slot, $SET['team_tz']) . ' (' . $SET['team_tz'] . ')';
$theirs  = $vtz ? when($slot, $vtz) . ' (' . str_replace('_', ' ', $vtz) . ')' : $houston;
$from    = 'From: Compugenius Digital <info@compugeniusdigital.com>';
$plain   = ['MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit'];

/* 1. email to our team */
$body = "A free call has been booked on the website.\n\n"
  . "WHEN\n$houston\n$team\n" . ($vtz ? "Customer's time: $theirs\n" : '') . 'Length: ' . $SET['minutes'] . " minutes\n\n"
  . "WHO\nName: $name\nEmail: $email\nMobile number: $phone\n\n"
  . "SERVICES THEY PICKED\n" . ($list !== '' ? $list : 'None picked') . "\n\n"
  . "THEIR BUSINESS\n" . ($biz !== '' ? $biz : 'Not filled in') . "\n\n"
  . "HELP THEY NEED\n" . ($help !== '' ? $help : 'Not filled in') . "\n\n"
  . "MEETING LINK\n" . $SET['meet_link'] . "\nThe customer already has this link in their confirmation email. Open it at the call time and let them in.\n\n--\nSent from the booking page on compugeniusdigital.com";
$subject = '=?UTF-8?B?' . base64_encode('Call booked: ' . $name . ', ' . when($slot, $SET['timezone']) . ' Houston time') . '?=';
$headers = implode("\r\n", array_merge([$from, 'Reply-To: ' . $email], $plain));
if (!cg_mail($SET['team_email'], $subject, $body, $headers)) out(['ok' => false, 'why' => 'send'], 500);
foreach ($SET['copy_to'] as $cc) cg_mail($cc, $subject, $body, $headers);

/* 2. keep the time, so nobody else can book it */
if ($fh) {
  $booked[] = ['slot' => $slot, 'name' => $name, 'email' => $email, 'made' => time()];
  rewind($fh); ftruncate($fh, 0); fwrite($fh, json_encode($booked)); fflush($fh); flock($fh, LOCK_UN); fclose($fh);
}

/* 3. confirmation email to the visitor */
$body = "Hello $name,\n\nThank you. Your free call with Compugenius Digital is booked.\n\n"
  . "When: $theirs\nLength: " . $SET['minutes'] . " minutes\n\n"
  . ($list !== '' ? "What you picked:\n$list\n\n" : '')
  . "Join the call with this link (Google Meet):\n" . $SET['meet_link'] . "\n\n"
  . "Need a different time? Just reply to this email.\n\n"
  . "Compugenius Digital\ninfo@compugeniusdigital.com\nhttps://compugeniusdigital.com/";
$subject = '=?UTF-8?B?' . base64_encode('Your call with Compugenius Digital is booked') . '?=';
$headers = implode("\r\n", array_merge([$from, 'Reply-To: ' . $SET['team_email']], $plain));
cg_mail($email, $subject, $body, $headers);

out(['ok' => true, 'link' => $SET['meet_link']]);
