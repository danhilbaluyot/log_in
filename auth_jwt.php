<?php

const JWT_SECRET = 'change_this_secret_for_production';
const JWT_ALG = 'HS256';

function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode($data) {
    $padding = strlen($data) % 4;
    if ($padding > 0) {
        $data .= str_repeat('=', 4 - $padding);
    }
    return base64_decode(strtr($data, '-_', '+/'));
}

function generate_jwt(array $payload, int $expiresInSeconds = 3600): string {
    $header = ['alg' => JWT_ALG, 'typ' => 'JWT'];
    $now = time();
    $payload['iat'] = $now;
    $payload['exp'] = $now + $expiresInSeconds;

    $encodedHeader = base64url_encode(json_encode($header));
    $encodedPayload = base64url_encode(json_encode($payload));
    $signature = hash_hmac('sha256', $encodedHeader . '.' . $encodedPayload, JWT_SECRET, true);
    $encodedSignature = base64url_encode($signature);

    return $encodedHeader . '.' . $encodedPayload . '.' . $encodedSignature;
}

function verify_jwt(string $token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return false;
    }

    [$encodedHeader, $encodedPayload, $encodedSignature] = $parts;
    $expectedSig = base64url_encode(hash_hmac('sha256', $encodedHeader . '.' . $encodedPayload, JWT_SECRET, true));

    if (!hash_equals($expectedSig, $encodedSignature)) {
        return false;
    }

    $payload = json_decode(base64url_decode($encodedPayload), true);
    if (!is_array($payload)) {
        return false;
    }

    if (!isset($payload['exp']) || time() >= (int)$payload['exp']) {
        return false;
    }

    return $payload;
}

function get_bearer_token(): ?string {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? null;
    if (!$authHeader) {
        return null;
    }

    if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
        return $matches[1];
    }

    return null;
}
