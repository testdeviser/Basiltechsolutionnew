<?php

error_reporting(E_ALL);
ini_set('display_errors', 0);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/../PHPMailer/src/Exception.php';
require __DIR__ . '/../PHPMailer/src/PHPMailer.php';
require __DIR__ . '/../PHPMailer/src/SMTP.php';


/* database */
require __DIR__ . '/db-config.php';

/* Google Sheet lead log (same sheet as the Shopify development landing page) */
require __DIR__ . '/google-sheet.php';

/* db-config.php turns error display on; keep PHP warnings out of the reply text */
ini_set('display_errors', 0);

/*
 * Wrappers around google-sheet.php, so this form keeps working even if the
 * server has an older copy of that file (e.g. one without lp_page_url()).
 * A sheet problem is logged and never stops the email or the database.
 */
function mail_page_url() {
    if (function_exists('lp_page_url')) {
        return lp_page_url();
    }
    $url = trim((string) ($_POST['page_url'] ?? ''));
    if ($url === '') {
        $url = trim((string) ($_SERVER['HTTP_REFERER'] ?? ''));
    }
    return substr($url, 0, 600);
}

function mail_finish_reply() {
    if (function_exists('lp_finish_reply')) {
        lp_finish_reply();
    } elseif (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    }
}

function mail_push_to_sheet(array $lead) {
    try {
        if (!function_exists('lp_push_to_sheet')) {
            throw new RuntimeException('lp_push_to_sheet() missing: upload handlers/google-sheet.php');
        }
        lp_push_to_sheet($lead);
    } catch (Throwable $e) {
        error_log('Lead sheet error (mail.php): ' . $e->getMessage());
    }
}


$name     = trim($_POST['name'] ?? '');
$email    = trim($_POST['email'] ?? '');
$phone    = trim($_POST['phone'] ?? '');
$message  = trim($_POST['message'] ?? '');

/* New form fields (Nov 2026) */
$company  = trim($_POST['company'] ?? '');
$service  = trim($_POST['service'] ?? '');
$website  = trim($_POST['website'] ?? '');
$budget   = trim($_POST['budget'] ?? '');
$timeline = trim($_POST['timeline'] ?? '');

/* Old form (still open in a visitor's browser): name, email, industry, phone, message */
$industry = trim($_POST['industry'] ?? '');
$isOldForm = ($industry !== '' && $service === '');

if ($isOldForm) {
    $missing = ($name === '' || $email === '' || $phone === '');
} else {
    $missing = ($name === '' || $email === '' || $phone === '' || $service === '' || $budget === '' || $timeline === '' || $message === '');
}

if ($missing) {
    http_response_code(400);
    echo "Please fill in all required fields.";
    exit;
}

/* The new fields are kept in the existing "message" column of the database */
$details = array_filter([
    'Company'   => $company,
    'Service'   => $service,
    'Website'   => $website,
    'Budget'    => $budget,
    'Timeline'  => $timeline,
], 'strlen');

$storedMessage = $message;
if ($details) {
    $lines = [];
    foreach ($details as $label => $value) {
        $lines[] = $label . ': ' . $value;
    }
    $storedMessage = implode("\n", $lines) . "\n\nProject details:\n" . $message;
}

/* Validate and tidy the phone number (same rules as assets/js/custom.js).
   The form sends the country code from its picker ("country", e.g. +91) and the
   number separately: India needs a 10-digit mobile (6-9 first), other countries
   6-14 digits. Saved as "+91 9856512919" / "+44 7911123456".
   A page opened before the picker existed sends no country: then any number
   with 7-15 digits is accepted as typed. */
$country     = trim($_POST['country'] ?? '');
$phoneDigits = preg_replace('/\D/', '', $phone);
if (preg_match('/^\+\d{1,4}$/', $country)) {
    if ($country === '+91') {
        $phoneDigits = preg_replace('/^0+/', '', $phoneDigits);
        if (strlen($phoneDigits) === 12 && strpos($phoneDigits, '91') === 0) $phoneDigits = substr($phoneDigits, 2);
        $phoneOk = (bool) preg_match('/^[6-9]\d{9}$/', $phoneDigits);
    } else {
        $phoneOk = strlen($phoneDigits) >= 6 && strlen($phoneDigits) <= 14;
    }
    $phone = $country . ' ' . $phoneDigits;
} else {
    $phonePlus = substr(ltrim($phone), 0, 1) === '+';
    if ($phonePlus && strpos($phoneDigits, '91') === 0) {
        $phoneOk = (bool) preg_match('/^91[6-9]\d{9}$/', $phoneDigits);
        $phone   = '+91 ' . substr($phoneDigits, 2);
    } else {
        $phoneOk = strlen($phoneDigits) >= 7 && strlen($phoneDigits) <= 15;
        $phone   = ($phonePlus ? '+' : '') . $phoneDigits;
    }
}
if (!$phoneOk) {
    http_response_code(400);
    echo "Please enter a valid phone number.";
    exit;
}

/* Validate mail */
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo "Please enter a valid email address.";
    exit;
}


/* Row for the Google Sheet; the page URL shows which page the lead came from */
/* Each field has its own sheet column (see google-sheet.php; shared with the landing form) */
$sheetLead = [
    'name'     => $name,
    'email'    => $email,
    'phone'    => $phone,
    'industry' => $industry,
    'service'  => $service,
    'business' => $company,
    'message'  => $message,
    'page_url' => mail_page_url(),
    'website'  => $website,
    'budget'   => $budget,
    'timeline' => $timeline,
];

/* Send mail */
$mail = new PHPMailer(true);

try {

    $mail->isSMTP();
    $mail->Host = 'localhost';
    $mail->SMTPAuth = false;
    $mail->Port = 25;

    /*
     * Deliverability: make the message identify itself as basiltechsolutions.com
     * so it lines up with the domain's SPF / DKIM / DMARC records.
     */
    $mail->CharSet  = 'UTF-8';
    $mail->Encoding = 'base64';
    $mail->Hostname = 'basiltechsolutions.com';      // Message-ID domain
    $mail->Helo     = 'basiltechsolutions.com';      // SMTP greeting
    $mail->Sender   = 'hello@basiltechsolutions.com'; // Return-Path (checked by SPF)
    $mail->XMailer  = ' ';                            // don't advertise PHPMailer

    /*
     * Optional DKIM signing. Leave the key file absent if the server's mail
     * service already signs outgoing mail with the "default" selector.
     * Keep the key OUTSIDE the public web folder.
     */
    $dkimKey = __DIR__ . '/../../dkim/basiltechsolutions.com.private';
    if (is_readable($dkimKey)) {
        $mail->DKIM_domain     = 'basiltechsolutions.com';
        $mail->DKIM_selector   = 'default';
        $mail->DKIM_private    = $dkimKey;
        $mail->DKIM_identity   = 'hello@basiltechsolutions.com';
    }

    // Sender
    $mail->setFrom(
        'hello@basiltechsolutions.com',
        'Basil Tech'
    );

    $mail->addReplyTo($email, $name);

    /*
     * TEMPORARY TEST ROUTING (16 Nov 2026): enquiries from the USA landing page
     * (/shopify-development-usa/ — its contact form and service pop-up) go to the
     * test inbox; every other page keeps using the normal address.
     * To switch back, set $usaTestInbox = '' (or delete this block).
     * The page is read from the form's page_url (falls back to the Referer);
     * it only chooses between these two fixed addresses.
     */
    $usaTestInbox = 'testdeviser@gmail.com';
    $leadPath     = (string) parse_url(mail_page_url(), PHP_URL_PATH);
    $fromUsaPage  = (bool) preg_match('#^/shopify-development-usa(/|$)#i', $leadPath);

    if ($fromUsaPage && $usaTestInbox !== '') {
        $mail->addAddress($usaTestInbox);
        $mail->Subject = '[TEST - USA page] New website enquiry from ' . $name;
    } else {
        $mail->addAddress('vishnu777now@gmail.com');
        $mail->Subject = 'New website enquiry from ' . $name;
    }

    $mail->isHTML(true);
  
    $esc = function ($v) {
        return htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
    };

    /* Every field that was filled in, in form order (empty optional fields are left out) */
    $rows = array_filter([
        'Name'               => $name,
        'Email'              => $email,
        'Company / Brand'    => $company,
        'Phone / WhatsApp'   => $phone,
        'Industry'           => $industry,
        'Service'            => $service,
        'Website / Store URL'=> $website,
        'Budget'             => $budget,
        'Start timeline'     => $timeline,
    ], 'strlen');

   /* email body */
    $html = "<h3>New Contact Inquiry</h3>\n";
    foreach ($rows as $label => $value) {
        $html .= "<p><strong>{$label}:</strong> " . $esc($value) . "</p>\n";
    }
    $html .= "<p><strong>Project details:</strong><br>" . nl2br($esc($message)) . "</p>\n";
    $mail->Body = $html;

    $text = '';
    foreach ($rows as $label => $value) {
        $text .= "$label: $value\n";
    }
    $mail->AltBody = $text . "Project details: $message";

    $mail->send();

    /*
     * Same order as landing-consultation.php (whose leads reach the sheet):
     * confirm to the visitor, then the Google Sheet, then the database.
     * Each step is wrapped so a problem in one never stops the others.
     */
    echo "Message sent successfully.";
    mail_finish_reply();
    mail_push_to_sheet($sheetLead + ['email_status' => 'Sent']);

	/* Save to database */
    try {

        if (!isset($pdo)) {
            throw new RuntimeException('no database connection');
        }

        $stmt = $pdo->prepare("
            INSERT INTO basil_contact_form_entries
            (name, email, industry, phone, message)
            VALUES
            (:name, :email, :industry, :phone, :message)
        ");

        $stmt->execute([
            ':name'     => $name,
            ':email'    => $email,
            ':industry' => $industry,
            ':phone'    => $phone,
            ':message'  => $storedMessage
        ]);

    } catch (Throwable $e) {

        // Email was already sent, so the visitor has already been told it worked
        error_log(
            'Database Error: ' . $e->getMessage()
        );
    }


} catch (Exception $e) {

    error_log(
        'Mail Error: ' . $mail->ErrorInfo
    );

    http_response_code(500);

    echo "Unable to send your message. Please try again later.";

    // Keep the lead even though the email failed
    mail_finish_reply();
    mail_push_to_sheet($sheetLead + ['email_status' => 'Failed']);
}

?>
