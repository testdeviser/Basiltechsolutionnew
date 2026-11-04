<?php

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'status'  => 'error',
        'message' => 'Invalid request method.'
    ]);

    exit;
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/../PHPMailer/src/Exception.php';
require __DIR__ . '/../PHPMailer/src/PHPMailer.php';
require __DIR__ . '/../PHPMailer/src/SMTP.php';

// Database
require __DIR__ . '/db-config.php';


$email = trim($_POST['email'] ?? '');


// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

    http_response_code(400);

    echo json_encode([
        'status'  => 'error',
        'message' => 'Please enter a valid email address.'
    ]);

    exit;
}


// Check if email already exists
$stmt = $pdo->prepare("
    SELECT id
    FROM basil_newsletter_subscribers
    WHERE email = :email
    LIMIT 1
");

$stmt->execute([
    ':email' => $email
]);

if ($stmt->fetch()) {

    echo json_encode([
        'status'  => 'already_exists',
        'message' => 'You are already subscribed!'
    ]);

    exit;
}


// Create PHPMailer
$mail = new PHPMailer(true);


try {

    /*
     * SMTP SETTINGS
     */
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


    /*
     * Sender
     */
    $mail->setFrom(
        'hello@basiltechsolutions.com',
        'Basil Tech'
    );


    /*
     * Receiver
     */
    $mail->addAddress(
        'vishnu777now@gmail.com'
    );


    /*
     * Reply to subscriber
     */
    $mail->addReplyTo(
        $email,
        'Newsletter Subscriber'
    );


    /*
     * Email content
     */
    $mail->Subject = 'New newsletter subscriber: ' . $email;

    $mail->isHTML(true);

    $safeEmail = htmlspecialchars(
        $email,
        ENT_QUOTES,
        'UTF-8'
    );


    $mail->Body = "
        <h3>New Newsletter Subscription</h3>

        <p>
            <strong>Email:</strong>
            {$safeEmail}
        </p>
    ";


    $mail->AltBody =
        "New Newsletter Subscription\n\n" .
        "Email: " . $email;


    /*
     * Send email
     */
    $mail->send();


    /*
     * Save to database
     * Only after email is successfully sent.
     */
    try {

        $stmt = $pdo->prepare("
            INSERT INTO basil_newsletter_subscribers
            (email)
            VALUES
            (:email)
        ");

        $stmt->execute([
            ':email' => $email
        ]);


        echo json_encode([
            'status'  => 'success',
            'message' => 'Thank you for subscribing!'
        ]);


    } catch (PDOException $e) {

        error_log(
            'Newsletter Database Error: ' .
            $e->getMessage()
        );


        /*
         * Email was successfully sent,
         * so don't tell the visitor that
         * the email failed.
         */
        echo json_encode([
            'status'  => 'success',
            'message' => 'Thank you for subscribing!'
        ]);
    }


} catch (Exception $e) {

    error_log(
        'Newsletter Mail Error: ' .
        $mail->ErrorInfo
    );


    http_response_code(500);

    echo json_encode([
        'status'  => 'error',
        'message' => 'Unable to subscribe right now. Please try again later.'
    ]);
}
