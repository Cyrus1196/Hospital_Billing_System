<?php

require_once __DIR__ . '/require_auth.php';

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

class Prescriptions
{
    function savePrescription($data, $isDraft = false)
    {
        include 'connection-pdo.php';

        // Start transaction
        $conn->beginTransaction();
        try {
            $stmt = $conn->prepare("
                INSERT INTO tbl_prescriptions (
                    admission_id, patient_id, doctor_id, diagnosis, notes, status, created_at
                ) VALUES (
                    :admission_id, :patient_id, :doctor_id, :diagnosis, :notes, :status, :created_at
                )
            ");

            $status = $isDraft ? 'draft' : 'active';
            $createdAt = date('Y-m-d H:i:s');

            $stmt->execute([
                ':admission_id' => $data['admission_id'],
                ':patient_id' => $data['patient_id'],
                ':doctor_id' => $data['doctor_id'],
                ':diagnosis' => $data['diagnosis'],
                ':notes' => $data['notes'] ?? '',
                ':status' => $status,
                ':created_at' => $createdAt
            ]);

            $prescriptionId = $conn->lastInsertId();

            // Helper to insert related items
            $this->insertItems($conn, $data, $prescriptionId, $createdAt);

            $conn->commit();

            echo json_encode([
                'success' => true,
                'message' => $isDraft ? 'Draft saved successfully' : 'Prescription created successfully',
                'prescription_id' => $prescriptionId
            ]);
        } catch (Exception $e) {
            $conn->rollBack();
            echo json_encode([
                'success' => false,
                'message' => 'An error occurred',
                'error' => $e->getMessage()
            ]);
        }
    }

    private function insertItems($conn, $data, $prescriptionId, $createdAt)
    {
        // Medicines
        if (!empty($data['medicines'])) {
            $stmt = $conn->prepare("
                INSERT INTO tbl_prescription_medicines (
                    prescription_id, medicine_id, dosage, frequency, duration, instructions, created_at
                ) VALUES (
                    :prescription_id, :medicine_id, :dosage, :frequency, :duration, :instructions, :created_at
                )
            ");
            foreach ($data['medicines'] as $medicine) {
                $stmt->execute([
                    ':prescription_id' => $prescriptionId,
                    ':medicine_id' => $medicine['id'],
                    ':dosage' => $medicine['dosage'],
                    ':frequency' => $medicine['frequency'],
                    ':duration' => $medicine['duration'],
                    ':instructions' => $medicine['instructions'] ?? '',
                    ':created_at' => $createdAt
                ]);
            }
        }

        // Lab Tests
        if (!empty($data['labtests'])) {
            $stmt = $conn->prepare("
                INSERT INTO tbl_prescription_labtests (
                    prescription_id, labtest_id, instructions, created_at
                ) VALUES (
                    :prescription_id, :labtest_id, :instructions, :created_at
                )
            ");
            foreach ($data['labtests'] as $labtest) {
                $stmt->execute([
                    ':prescription_id' => $prescriptionId,
                    ':labtest_id' => $labtest['id'],
                    ':instructions' => $labtest['instructions'] ?? '',
                    ':created_at' => $createdAt
                ]);
            }
        }

        // Treatments
        if (!empty($data['treatments'])) {
            $stmt = $conn->prepare("
                INSERT INTO tbl_prescription_treatments (
                    prescription_id, treatment_id, instructions, created_at
                ) VALUES (
                    :prescription_id, :treatment_id, :instructions, :created_at
                )
            ");
            foreach ($data['treatments'] as $treatment) {
                $stmt->execute([
                    ':prescription_id' => $prescriptionId,
                    ':treatment_id' => $treatment['id'],
                    ':instructions' => $treatment['instructions'] ?? '',
                    ':created_at' => $createdAt
                ]);
            }
        }

        // Surgeries
        if (!empty($data['surgeries'])) {
            $stmt = $conn->prepare("
                INSERT INTO tbl_prescription_surgeries (
                    prescription_id, surgery_id, instructions, created_at
                ) VALUES (
                    :prescription_id, :surgery_id, :instructions, :created_at
                )
            ");
            foreach ($data['surgeries'] as $surgery) {
                $stmt->execute([
                    ':prescription_id' => $prescriptionId,
                    ':surgery_id' => $surgery['id'],
                    ':instructions' => $surgery['instructions'] ?? '',
                    ':created_at' => $createdAt
                ]);
            }
        }
    }
}

// Handle Request
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $operation = $_GET['operation'] ?? '';
    $json = $_GET['json'] ?? '';
} elseif ($method === 'POST') {
    $body = file_get_contents("php://input");
    $payload = json_decode($body, true);

    $operation = $payload['operation'] ?? '';
    $json = $payload['json'] ?? '';
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$data = json_decode($json, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
    exit();
}

// Route Operations
$prescription = new Prescriptions();

switch ($operation) {
    case 'createPrescription':
        $prescription->savePrescription($data, false);
        break;

    case 'saveDraft':
        $prescription->savePrescription($data, true);
        break;

    default:
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid operation']);
        break;
}
