<?php
/* Compugenius Digital: sends one email.
   Best way: log in to our own mailbox and send from it, so the email is trusted and stays out of spam.
   The mailbox password is kept in form-config.php, one folder above the website, never in the website files. */
function cg_smtp_send($c, $to, $subject, $body, $headers) {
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
function cg_mail($to, $subject, $body, $headers) {
  if (getenv('CG_TEST_MAIL')) { file_put_contents(getenv('CG_TEST_MAIL'), "TO: $to\n$headers\n\n$body\n=====\n", FILE_APPEND); return true; }
  $cfgFile = __DIR__ . '/../../form-config.php';
  if (is_file($cfgFile)) { $cfg = include $cfgFile; if (is_array($cfg) && !empty($cfg['user']) && !empty($cfg['pass']) && cg_smtp_send($cfg, $to, $subject, $body, $headers)) return true; }
  return (bool)@mail($to, $subject, $body, $headers, '-finfo@compugeniusdigital.com');
}
