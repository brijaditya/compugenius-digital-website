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
$body    = $text . "\n\n--\nSent from the contact form on compugeniusdigital.com";
$headers = implode("\r\n", [
  'From: Compugenius Digital website <info@compugeniusdigital.com>',
  'Reply-To: ' . $email,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
]);

$sent = @mail($to, $subject, $body, $headers, '-finfo@compugeniusdigital.com');
done((bool)$sent, $sent ? 200 : 500);
