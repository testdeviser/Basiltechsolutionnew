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


$name     = trim($_POST['name'] ?? '');
$email    = trim($_POST['email'] ?? '');
$industry = trim($_POST['industry'] ?? '');
$phone    = trim($_POST['phone'] ?? '');
$message  = trim($_POST['message'] ?? '');

if (
    empty($name) ||
    empty($email) ||
    empty($industry) ||
    empty($phone)
) {
    http_response_code(400);
    echo "Please fill in all required fields.";
    exit;
}

/* Validate mail */
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo "Please enter a valid email address.";
    exit;
}


/* Row for the Google Sheet; the page URL shows which page the lead came from */
$sheetLead = [
    'name'     => $name,
    'email'    => $email,
    'phone'    => $phone,
    'industry' => $industry,
    'message'  => $message,
    'page_url' => lp_page_url(),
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

    $mail->addAddress('vishnu777now@gmail.com');

    $mail->Subject = 'New website enquiry from ' . $name;

    $mail->isHTML(true);
  
    $safeName = htmlspecialchars(
        $name,
        ENT_QUOTES,
        'UTF-8'
    );

    $safeEmail = htmlspecialchars(
        $email,
        ENT_QUOTES,
        'UTF-8'
    );

    $safeIndustry = htmlspecialchars(
        $industry,
        ENT_QUOTES,
        'UTF-8'
    );

    $safePhone = htmlspecialchars(
        $phone,
        ENT_QUOTES,
        'UTF-8'
    );

    $safeMessage = nl2br(
        htmlspecialchars(
            $message,
            ENT_QUOTES,
            'UTF-8'
        )
    );

   /* email body */
    $mail->Body = "
        <h3>New Contact Inquiry</h3>

        <p>
            <strong>Name:</strong> {$safeName}
        </p>

        <p>
            <strong>Email:</strong> {$safeEmail}
        </p>

        <p>
            <strong>Industry:</strong> {$safeIndustry}
        </p>

        <p>
            <strong>Phone:</strong> {$safePhone}
        </p>

        <p>
            <strong>Message:</strong><br>
            {$safeMessage}
        </p>
    ";


    $mail->AltBody =
        "Name: $name\n" .
        "Email: $email\n" .
        "Industry: $industry\n" .
        "Phone: $phone\n" .
        "Message: $message";

    $mail->send();
	
	/* Save to database */
    try {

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
            ':message'  => $message
        ]);

        echo "Message sent successfully.";

    } catch (PDOException $e) {

        error_log(
            'Database Error: ' . $e->getMessage()
        );

        // Email was already sent, so don't tell the user
        // that the entire submission failed.
        echo "Message sent successfully.";
    }

    lp_finish_reply();
    lp_push_to_sheet($sheetLead + ['email_status' => 'Sent']);


} catch (Exception $e) {

    error_log(
        'Mail Error: ' . $mail->ErrorInfo
    );

    http_response_code(500);

    echo "Unable to send your message. Please try again later.";

    // Keep the lead even though the email failed
    lp_finish_reply();
    lp_push_to_sheet($sheetLead + ['email_status' => 'Failed']);
}

?>
