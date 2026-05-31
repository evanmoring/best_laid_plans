<?php
/**
 * Simple PHP endpoint for game state persistence
 * Saves and loads game state as JSON files
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Directory to store game states
$stateDir = __DIR__ . '/game_states';
if (!file_exists($stateDir)) {
    mkdir($stateDir, 0755, true);
}

// Get game code from request
$gameCode = isset($_GET['code']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', $_GET['code']) : null;

if (!$gameCode) {
    http_response_code(400);
    echo json_encode(['error' => 'Game code is required']);
    exit();
}

$stateFile = $stateDir . '/' . $gameCode . '.json';

// Handle GET request - load game state
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($stateFile)) {
        $state = file_get_contents($stateFile);
        echo $state;
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Game not found']);
    }
    exit();
}

// Handle POST request - save game state
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $state = json_decode($input, true);
    
    if ($state === null) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON']);
        exit();
    }
    
    // Save state to file
    file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT));
    
    echo json_encode(['success' => true, 'code' => $gameCode]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
