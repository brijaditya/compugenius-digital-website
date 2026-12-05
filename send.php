<?php
/* Compugenius Digital: sends the contact form to our inbox. Answers in JSON. */
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

function done($ok, $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok]); exit; }
function field($k, $max) { $v = isset($_POST[$k]) && is_string($_POST[$k]) ? trim($_POST[$k]) : ''; return mb_substr($v, 0, $max); }
function line($s) { return trim(preg_replace('/[\r\n\t]+/', ' ', $s)); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') done(false, 405);

/* hidden field that people never fill in; robots do. Say "ok" and send nothing. */
if (field('website', 200) !== '') done(true);

$name  = line(field('name', 100));
$email = line(field('email', 150));
$text  = str_replace("\r", '', field('text', 6000));

if ($name === '' || $text === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) done(false, 422);

$to      = 'info@compugeniusdigital.com';
$subject = '=?UTF-8?B?' . base64_encode('Quote request from ' . $name) . '?=';
$foot    = "\n\n--\nSent from the contact form on compugeniusdigital.com";
$body    = $text . $foot . ' (mailbox login)';
$headers = implode("\r\n", [
  'From: Compugenius Digital website <info@compugeniusdigital.com>',
  'Reply-To: ' . $email,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
]);

/* Best way: log in to our own mailbox and send from it, so the email is trusted and stays out of spam.
   The mailbox password is kept in form-config.php, one folder above the website, never in the website files. */
function smtp_send($c, $to, $subject, $body, $headers) {
  $host = $c['host'] ?? 'smtp.hostinger.com'; $port = $c['port'] ?? 465;
  $f = @stream_socket_client((($c['secure'] ?? true) ? 'ssl://' : 'tcp://') . $host . ':' . $port, $en, $es, 12);
  if (!$f) return false;
  stream_set_timeout($f, 12);
  $say = function ($cmd, $want) use ($f) {
    if ($cmd !== null) fwrite($f, $cmd . "\r\n");
    do { $l = fgets($f, 1024); if ($l === false) return false; } while (isset($l[3]) && $l[3] === '-');
    return (int)substr($l, 0, 3) === $want;
  };
  $data = "To: $to\r\nSubject: $subject\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . "@compugeniusdigital.com>\r\n$headers\r\n\r\n"
        . preg_replace('/^\./m', '..', str_replace("\n", "\r\n", $body)) . "\r\n.";
  $ok = $say(null, 220) && $say('EHLO compugeniusdigital.com', 250) && $say('AUTH LOGIN', 334)
     && $say(base64_encode($c['user']), 334) && $say(base64_encode($c['pass']), 235)
     && $say('MAIL FROM:<' . $c['user'] . '>', 250) && $say("RCPT TO:<$to>", 250)
     && $say('DATA', 354) && $say($data, 250);
  @fwrite($f, "QUIT\r\n"); fclose($f);
  return $ok;
}

$sent = false;
$cfgFile = __DIR__ . '/../form-config.php';
if (is_file($cfgFile)) { $cfg = include $cfgFile; if (is_array($cfg) && !empty($cfg['user']) && !empty($cfg['pass'])) $sent = smtp_send($cfg, $to, $subject, $body, $headers); }
if (!$sent) $sent = @mail($to, $subject, $text . $foot . ' (web server, no mailbox login)', $headers, '-finfo@compugeniusdigital.com');
done((bool)$sent, $sent ? 200 : 500);
