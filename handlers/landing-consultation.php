<?php
/* ==========================================================================
   Google Ads landing page — "Book Free Consultation" form handler
   File: handlers/landing-consultation.php
   Posted to by landing/assets/js/landing.js (fetch, FormData).
   Replies with plain text; "Message sent successfully." means it worked.

   A separate file from mail.php / newsletter.php, so the main site's forms are
   untouched. It reuses the same PHPMailer install and db-config.php.
   ========================================================================== */

error_reporting(E_ALL);
ini_set('display_errors', 0);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/../PHPMailer/src/Exception.php';
require __DIR__ . '/../PHPMailer/src/PHPMailer.php';
require __DIR__ . '/../PHPMailer/src/SMTP.php';

/* Where the enquiries go (live inbox, same as the main contact form). */
define('LP_RECIPIENT', 'vishnu777now@gmail.com');

/* Google Sheet lead log (lp_push_to_sheet, lp_finish_reply) */
require __DIR__ . '/google-sheet.php';


if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method not allowed.';
    exit;
}

/* Honeypot: real visitors never see or fill this field */
if (!empty($_POST['company_site'])) {
    echo 'Message sent successfully.';
    exit;
}

function lp_field($key, $max = 500) {
    $value = trim((string) ($_POST[$key] ?? ''));
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    return function_exists('mb_substr') ? mb_substr($value, 0, $max, 'UTF-8') : substr($value, 0, $max);
}

$name     = lp_field('name', 120);
$email    = lp_field('email', 160);
$country  = lp_field('country', 8);
$phone    = lp_field('phone', 30);
$service  = lp_field('service', 80);
$message  = lp_field('message', 3000);
$pageUrl  = lp_field('page_url', 600);

/* New form fields (Nov 2026), same as the main contact form */
$company  = lp_field('company', 200);
$website  = lp_field('website', 200);
$budget   = lp_field('budget', 80);
$timeline = lp_field('timeline', 80);

/* Old form (a page still open in a visitor's browser) sent industry + store instead */
$industry = lp_field('industry', 80);
$store    = lp_field('store', 200);
$isOldForm = ($industry !== '' && $budget === '');

/* Sheet / database "Business" column: company name (old form: its business/website box) */
$business = $company !== '' ? $company : $store;

/* ---------- Validation (mirrors landing.js) ---------- */
$missing = $isOldForm
    ? ($name === '' || $email === '' || $phone === '' || $industry === '' || $service === '')
    : ($name === '' || $email === '' || $phone === '' || $service === '' || $budget === '' || $timeline === '' || $message === '');
if ($missing) {
    http_response_code(400);
    echo 'Please fill in all required fields.';
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo 'Please enter a valid email address.';
    exit;
}
if (!preg_match('/^\+\d{1,4}$/', $country)) {
    $country = '+91';
}
$digits = preg_replace('/\D/', '', $phone);
if ($country === '+91' ? !preg_match('/^[6-9]\d{9}$/', $digits) : (strlen($digits) < 6 || strlen($digits) > 14)) {
    http_response_code(400);
    echo 'Please enter a valid phone number.';
    exit;
}
// Header injection guard for the values used in mail headers
if (preg_match('/[\r\n]/', $name . $email)) {
    http_response_code(400);
    echo 'Please check your details and try again.';
    exit;
}

// Indian mobiles as "+91 98146 29413" (same as the main contact form)
$fullPhone = $country === '+91'
    ? '+91 ' . substr($digits, 0, 5) . ' ' . substr($digits, 5)
    : $country . ' ' . $digits;

/* Each field has its own sheet column (see google-sheet.php; shared with the main contact form) */
$sheetLead = [
    'name'     => $name,
    'email'    => $email,
    'phone'    => $fullPhone,
    'industry' => $industry,
    'service'  => $service,
    'business' => $business,
    'message'  => $message,
    'page_url' => $pageUrl,
    'website'  => $website,
    'budget'   => $budget,
    'timeline' => $timeline,
];

/* ---------- Send the email ---------- */
$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host     = 'localhost';
    $mail->SMTPAuth = false;
    $mail->Port     = 25;

    // Same deliverability settings as handlers/mail.php
    $mail->CharSet  = 'UTF-8';
    $mail->Encoding = 'base64';
    $mail->Hostname = 'basiltechsolutions.com';
    $mail->Helo     = 'basiltechsolutions.com';
    $mail->Sender   = 'hello@basiltechsolutions.com';
    $mail->XMailer  = ' ';

    $dkimKey = __DIR__ . '/../../dkim/basiltechsolutions.com.private';
    if (is_readable($dkimKey)) {
        $mail->DKIM_domain   = 'basiltechsolutions.com';
        $mail->DKIM_selector = 'default';
        $mail->DKIM_private  = $dkimKey;
        $mail->DKIM_identity = 'hello@basiltechsolutions.com';
    }

    $mail->setFrom('hello@basiltechsolutions.com', 'Basil Tech');
    $mail->addReplyTo($email, $name);
    $mail->addAddress(LP_RECIPIENT);

    $mail->Subject = 'Free consultation request (Google Ads) from ' . $name;
    $mail->isHTML(true);

    $h = function ($v) { return htmlspecialchars($v === '' ? '-' : $v, ENT_QUOTES, 'UTF-8'); };
    $rows = [
        'Name'               => $name,
        'Email'              => $email,
        'Phone / WhatsApp'   => $fullPhone,
        'Company / Brand'    => $business,
        'Website'            => $website,
        'Service needed'     => $service,
        'Budget'             => $budget,
        'Start timeline'     => $timeline,
    ];
    if ($isOldForm) {
        $rows['Industry'] = $industry;   // only the old form asks for it
    }
    $table = '';
    foreach ($rows as $label => $value) {
        $table .= '<tr><td style="padding:8px 14px 8px 0;color:#6B7084;white-space:nowrap;vertical-align:top">'
                . $label . '</td><td style="padding:8px 0;color:#14182B;font-weight:600">' . $h($value) . '</td></tr>';
    }

    $mail->Body = '
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#14182B">
          <h2 style="margin:0 0 4px;font-size:20px">New free consultation request</h2>
          <p style="margin:0 0 16px;color:#6B7084">From the Google Ads landing page</p>
          <table cellpadding="0" cellspacing="0" style="border-collapse:collapse">' . $table . '</table>
          <p style="margin:18px 0 4px;color:#6B7084">Message</p>
          <div style="padding:12px 14px;border-radius:8px;background:#F4F6FB">' . nl2br($h($message)) . '</div>
          <p style="margin:18px 0 0;font-size:12px;color:#9A9FB0">Page: ' . $h($pageUrl) . '</p>
        </div>';

    $mail->AltBody =
        "New free consultation request (Google Ads landing page)\n\n" .
        "Name: $name\nEmail: $email\nPhone / WhatsApp: $fullPhone\n" .
        "Company / Brand: " . ($business ?: '-') . "\nWebsite: " . ($website ?: '-') . "\n" .
        "Service needed: $service\nBudget: " . ($budget ?: '-') . "\nStart timeline: " . ($timeline ?: '-') . "\n" .
        ($isOldForm ? "Industry: $industry\n" : '') . "\n" .
        "Message:\n" . ($message ?: '-') . "\n\nPage: " . ($pageUrl ?: '-');

    $mail->send();

    // Confirm first: db-config.php stops the script if the database is unreachable,
    // and that must not hide an email that has already been sent.
    echo 'Message sent successfully.';
    lp_finish_reply();
    lp_push_to_sheet($sheetLead + ['email_status' => 'Sent']);

    /* ---------- Also save to the same table as the main contact form (never blocks success) ---------- */
    $dbConfig = __DIR__ . '/db-config.php';
    if (is_readable($dbConfig)) {
        try {
            require $dbConfig;
            ini_set('display_errors', 0); // db-config.php switches this on; keep warnings out of the reply
            if (isset($pdo)) {
                $stmt = $pdo->prepare('
                    INSERT INTO basil_contact_form_entries (name, email, industry, phone, message)
                    VALUES (:name, :email, :industry, :phone, :message)
                ');
                $stmt->execute([
                    ':name'     => $name,
                    ':email'    => $email,
                    ':industry' => $industry,
                    ':phone'    => $fullPhone,
                    ':message'  => "[Google Ads landing page]\nService: $service\nCompany / Brand: " . ($business ?: '-')
                                 . "\nWebsite: " . ($website ?: '-') . "\nBudget: " . ($budget ?: '-')
                                 . "\nTimeline: " . ($timeline ?: '-') . "\n\n" . ($message ?: '-'),
                ]);
            }
        } catch (Throwable $e) {
            error_log('Landing DB error: ' . $e->getMessage());
        }
    }

} catch (Exception $e) {
    error_log('Landing mail error: ' . $mail->ErrorInfo);
    http_response_code(500);
    echo 'Unable to send your request. Please try again later.';
    // Keep the lead even though the email failed
    lp_finish_reply();
    lp_push_to_sheet($sheetLead + ['email_status' => 'Failed']);
}
