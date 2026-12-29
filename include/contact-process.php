<?php
// The web host supplies the sender address. Replies go to the validated visitor.
$recipient = 'annchotalegalpractitionersaclp@gmail.com';
header('Cache-Control: no-store');

function respond($status, $message) {
    http_response_code($status);
    if (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(['success' => $status === 200, 'message' => $message]);
    } else {
        // A native form submission still gets a readable response without JS.
        header('Content-Type: text/plain; charset=UTF-8');
        echo $message . "\n\nUse your browser's Back button to return to the website.";
    }
    exit;
}

function field($key, $limit) {
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || strpos($value, "\0") !== false ||
        !preg_match('/^.{1,' . $limit . '}$/usD', trim($value)) ||
        !preg_match('/\S/u', $value)) {
        respond(422, 'Check that each field is filled in and within the length limit.');
    }
    return trim($value);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, 'Please use the contact form.');
}
if (($_POST['url'] ?? '') !== '') {
    respond(422, 'Please leave the website field empty.');
}

$name = field('name', 100);
$email = field('email', 254);
$subject = field('subject', 150);
$message = field('message', 5000);

if (preg_match('/[\x00-\x1F\x7F]/', $name . $subject . $email) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, 'Please check your name, email address and subject.');
}

$body = "Name: $name\nEmail: $email\nSubject: $subject\n\n$message";
$headers = "Reply-To: $email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8";
$sent = function_exists('mail') && @mail($recipient, '[Website Contact] ' . $subject, $body, $headers);
if (!$sent) {
    error_log('Website enquiry could not be handed to the mail service.');
    respond(503, 'We could not send your message. Please try again or call +260 760 253 990.');
}
respond(200, 'Thank you. Your message has been submitted.');
