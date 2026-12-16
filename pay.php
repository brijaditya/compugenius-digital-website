<?php
/* Compugenius Digital: Buy now.
   POST pay.php -> checks the package and its price on the server, emails our team, and opens a Clover payment page
   for the exact amount. The answer is JSON: { ok, href } or { ok, href, manual } or { ok:false, error }.

   Clover keys are NOT in the website files. They are in clover-config.php, one folder above the website
   (the same folder as form-config.php). That file must return:
     <?php return ['merchant_id' => '...', 'private_key' => '...'];
   Until that file exists, buyers are sent to the "Pay any amount" Clover link and type the amount themselves. */

$SET = [
  'team_email'  => 'info@compugeniusdigital.com',
  'copy_to'     => ['sam@compugeniusdigital.com'],
  'manual_link' => 'https://link.clover.com/urlshortener/w33cPG',            // "Pay any amount" link
  'clover_api'  => 'https://api.clover.com/invoicingcheckoutservice/v1/checkouts',
  'site'        => 'https://compugeniusdigital.com',
];

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
require __DIR__ . '/inc/mail.php';

function out($a, $code = 200) { http_response_code($code); echo json_encode($a); exit; }
function field($k, $max) { $v = isset($_POST[$k]) && is_string($_POST[$k]) ? trim($_POST[$k]) : ''; return mb_substr(trim(preg_replace('/[\r\n\t]+/', ' ', $v)), 0, $max); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['ok' => false, 'error' => 'Please use the Buy now button.'], 405);
if (field('website', 200) !== '') out(['ok' => true, 'href' => $SET['manual_link'], 'manual' => true]);   // robots fill this hidden box

/* the names and prices come from js/data.js, the same list the website shows, so the buyer cannot change a price */
$js = @file_get_contents(__DIR__ . '/js/data.js');
if (!$js || !preg_match('/CG_SERVICES=(\{.*?\});/s', $js, $a) || !preg_match('/CG_TIERS=(\{.*?\});/s', $js, $b)) out(['ok' => false, 'error' => 'The price list could not be read.'], 500);
$names = json_decode($a[1], true); $tiers = json_decode($b[1], true);
$SZ = ['Small', 'Medium', 'Large']; $detail = '';
$pk = field('pk', 8);
if ($pk !== '') {
  /* an industry package: the Small size of each service in it, 10% less than buying them one by one.
     The first payment is the one-time part plus the first month of the monthly part. */
  if (!preg_match('/CG_PKGS=(\{.*?\});/s', $js, $c)) out(['ok' => false, 'error' => 'The package list could not be read.'], 500);
  $pkgs = json_decode($c[1], true);
  if (!isset($pkgs[$pk])) out(['ok' => false, 'error' => 'That package was not found.'], 400);
  $one = 0; $mon = 0;
  foreach ($pkgs[$pk][1] as $sid) { $t = $tiers[(string)$sid]; if ($t[3] === 'a month') $mon += (int)$t[0]; else $one += (int)$t[0]; $detail .= '- ' . $names[(string)$sid] . " (Small)\n"; }
  $one = (int)floor($one * 0.9); $mon = (int)floor($mon * 0.9);
  $price = $one + $mon; $unit = $mon ? "first payment (\$$one one time + \$$mon for the first month, then \$$mon a month)" : 'one time';
  $canSplit = $mon === 0; $base = $pkgs[$pk][0] . ' package';
} else {
  $id = field('s', 6); $k = (int)field('k', 1);
  if (!isset($names[$id], $tiers[$id]) || $k < 0 || $k > 2 || !isset($tiers[$id][$k])) out(['ok' => false, 'error' => 'That package was not found.'], 400);
  $price = (int)$tiers[$id][$k]; $unit = (string)$tiers[$id][3];
  $canSplit = $unit !== 'a month'; $base = $names[$id] . ' (' . $SZ[$k] . ' package' . ($unit === 'a month' ? ', first month' : '') . ')';
}
/* two ways to pay when nothing in it is monthly:
   full = the price shown, paid now.  half = the price plus 20%, rounded up to the next $10, paid in two equal parts
   (half now, half before we deliver). Anything with a monthly part is paid in full. */
$plan = ($canSplit && field('plan', 8) === 'half') ? 'half' : 'full';
$splitTotal = (int)(ceil($price * 1.2 / 10) * 10);
$charge = $plan === 'half' ? (int)($splitTotal / 2) : $price;
$item = $base . ($plan === 'half' ? ', first half of $' . $splitTotal : '');

$first = field('first', 60); $last = field('last', 60); $email = field('email', 120); $phone = field('phone', 40); $biz = field('biz', 160);
if ($first === '' || $last === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) out(['ok' => false, 'error' => 'Please add your first name, last name and a valid email address.'], 400);

/* open a Clover payment page for the exact amount, if the keys are set */
$href = ''; $manual = false; $note = '';
$cfgFile = __DIR__ . '/../clover-config.php';
$cfg = is_file($cfgFile) ? include $cfgFile : null;
if (is_array($cfg) && !empty($cfg['merchant_id']) && !empty($cfg['private_key']) && strpos($cfg['private_key'], 'PASTE') === false && function_exists('curl_init')) {
  $body = json_encode([
    'customer' => ['email' => $email, 'firstName' => $first, 'lastName' => $last] + ($phone !== '' ? ['phoneNumber' => $phone] : []),
    'shoppingCart' => ['lineItems' => [['name' => mb_substr($item, 0, 127), 'unitQty' => 1, 'price' => $charge * 100]]],
    'redirectUrls' => ['success' => $SET['site'] . '/payment-success.html', 'failure' => $SET['site'] . '/payment-failed.html', 'cancel' => $SET['site'] . '/payment-cancelled.html'],
  ]);
  $ch = curl_init($SET['clover_api']);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json', 'X-Clover-Merchant-Id: ' . $cfg['merchant_id'], 'Authorization: Bearer ' . $cfg['private_key']]]);
  $res = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  $j = $res ? json_decode($res, true) : null;
  if ($code >= 200 && $code < 300 && is_array($j) && !empty($j['href']) && strpos($j['href'], 'https://') === 0) $href = $j['href'];
  else $note = 'Clover did not open a payment page (answer code ' . $code . '). The buyer was sent to the "Pay any amount" link instead.';
}
if ($href === '') { $href = $SET['manual_link']; $manual = true; }

/* tell our team that someone pressed Buy now. This is NOT proof of payment: Clover sends its own email when the money arrives. */
$text = "Someone pressed Buy now on the website. This is not proof of payment. Wait for Clover's payment email.\n\n"
  . "Package: $item\nPrice shown on the website: \$$price $unit\n"
  . ($plan === 'half' ? "Chosen: pay in two parts, total \$$splitTotal. Paying now: \$$charge. Still to pay before delivery: \$" . ($splitTotal - $charge) . "\n" : "Chosen: pay in full. Paying now: \$$charge\n")
  . ($detail !== '' ? "\nServices in the package:\n$detail" : '')
  . "\nName: $first $last\nEmail: $email\n" . ($phone !== '' ? "Mobile: $phone\n" : '') . ($biz !== '' ? "Business: $biz\n" : '')
  . "\nPayment page: " . ($manual ? 'the "Pay any amount" link (buyer types the amount)' : 'Clover page for the exact amount') . "\n" . ($note !== '' ? "\nNote: $note\n" : '');
$headers = "From: Compugenius Digital <info@compugeniusdigital.com>\r\nReply-To: $email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8";
foreach (array_merge([$SET['team_email']], $SET['copy_to']) as $to) cg_mail($to, "Buy now: $item, paying \$$charge ($first $last)", $text, $headers);

out(['ok' => true, 'href' => $href, 'charge' => $charge] + ($manual ? ['manual' => true] : []));
