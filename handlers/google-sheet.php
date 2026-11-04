<?php
/* ==========================================================================
   Google Sheet lead log, shared by every form handler
   File: handlers/google-sheet.php
   Used by landing-consultation.php (Shopify development landing page) and
   mail.php (main site contact form + "Start your project" pop-up).

   Writes straight through the Google Sheets API as a service account.
   LP_SHEET_KEY holds the service account's JSON key wrapped in PHP
   (<?php return <<<'JSON' ... JSON;), so a browser opening it gets a blank
   page, never the key. Share the sheet with that account as Editor.
   If the key file is missing, the sheet is simply skipped.
   ========================================================================== */

define('LP_SHEET_ID', '1wt45Q2htvRjqnwFL6fPYCysM0yZVQtsTm1gBByFbGus');
define('LP_SHEET_GID', 1463467296); // the "Leads" tab's numeric id (#gid= in its URL)
define('LP_SHEET_KEY', __DIR__ . '/google-sheet-key.php');

function lp_b64url($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function lp_http($url, $body, array $headers) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $body,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT        => 10,
    ]);
    $reply = curl_exec($ch);
    $code  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    return [$code, $reply === false ? $error : $reply];
}

// Signs in as the service account and returns a short-lived access token
function lp_google_token(array $key) {
    $now   = time();
    $claim = [
        'iss'   => $key['client_email'],
        'scope' => 'https://www.googleapis.com/auth/spreadsheets',
        'aud'   => 'https://oauth2.googleapis.com/token',
        'iat'   => $now,
        'exp'   => $now + 3600,
    ];
    $jwt = lp_b64url(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])) . '.' . lp_b64url(json_encode($claim));
    if (!openssl_sign($jwt, $signature, $key['private_key'], 'sha256WithRSAEncryption')) {
        throw new RuntimeException('could not sign with the key file');
    }
    $jwt .= '.' . lp_b64url($signature);

    list($code, $reply) = lp_http('https://oauth2.googleapis.com/token', http_build_query([
        'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        'assertion'  => $jwt,
    ]), ['Content-Type: application/x-www-form-urlencoded']);
    $data = json_decode($reply, true);
    if ($code !== 200 || empty($data['access_token'])) {
        throw new RuntimeException("token HTTP $code: " . substr($reply, 0, 300));
    }
    return $data['access_token'];
}

/* Adds one row to the Leads tab at row 2, just under the header, so the newest
   lead is always on top. Columns are in the same order as the header row.
   Missing fields are left blank (e.g. new forms have no "industry"; old ones no
   "business" question). Never throws: failures go to the error log. */
function lp_push_to_sheet(array $lead) {
    try {
        if (!is_readable(LP_SHEET_KEY) || !function_exists('curl_init') || !function_exists('openssl_sign')) {
            throw new RuntimeException('key file, cURL or OpenSSL not available');
        }
        $raw = include LP_SHEET_KEY;
        $key = json_decode((string) $raw, true);
        if (empty($key['client_email']) || empty($key['private_key'])) {
            throw new RuntimeException('key file is not a service account JSON key');
        }

        $f = function ($k) use ($lead) { return (string) ($lead[$k] ?? ''); };
        $submitted = new DateTime('now', new DateTimeZone('Asia/Kolkata'));
        // A..N, same order as the header row. Column M ("Comments") is for the team:
        // the new row leaves it empty. Page URL is always the last column.
        $row = [
            $submitted->format('d M Y, H:i'),                                  // A Submitted on
            $f('name'), $f('email'), $f('phone'), $f('industry'), $f('service'), // B..F
            $f('business'), $f('message'), $f('email_status'),                 // G..I
            $f('website'), $f('budget'), $f('timeline'),                       // J..L
            '',                                                                // M Comments
            $f('page_url'),                                                    // N Page URL
        ];

        // Insert an empty row 2 (styled like the data rows below it), then fill it
        // in normal weight: only the header row is bold.
        // stringValue stores everything exactly as typed, never run as a formula.
        $cells = array_map(function ($v) {
            return [
                'userEnteredValue'  => ['stringValue' => $v],
                'userEnteredFormat' => ['textFormat' => ['bold' => false]],
            ];
        }, $row);
        $requests = [
            ['insertDimension' => [
                'range' => ['sheetId' => LP_SHEET_GID, 'dimension' => 'ROWS', 'startIndex' => 1, 'endIndex' => 2],
                'inheritFromBefore' => false,
            ]],
            ['updateCells' => [
                'start'  => ['sheetId' => LP_SHEET_GID, 'rowIndex' => 1, 'columnIndex' => 0],
                'rows'   => [['values' => $cells]],
                'fields' => 'userEnteredValue,userEnteredFormat.textFormat.bold',
            ]],
        ];
        $url = 'https://sheets.googleapis.com/v4/spreadsheets/' . LP_SHEET_ID . ':batchUpdate';
        list($code, $reply) = lp_http($url, json_encode(['requests' => $requests]), [
            'Authorization: Bearer ' . lp_google_token($key),
            'Content-Type: application/json',
        ]);
        if ($code !== 200) {
            throw new RuntimeException("append HTTP $code: " . substr($reply, 0, 300));
        }
    } catch (Throwable $e) {
        error_log('Lead sheet error: ' . $e->getMessage());
    }
}

// Send the reply to the visitor first so the sheet call adds no wait
function lp_finish_reply() {
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    }
}

// The page the form was sent from: the posted page_url if the page sends one,
// otherwise the browser's Referer header (same-site fetches include the full URL)
function lp_page_url() {
    $url = trim((string) ($_POST['page_url'] ?? ''));
    if ($url === '') {
        $url = trim((string) ($_SERVER['HTTP_REFERER'] ?? ''));
    }
    return substr($url, 0, 600);
}
