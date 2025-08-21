<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'connection-pdo.php';

try {
    $response = [];
    
    // Get total users count
    $stmt = $pdo->query("SELECT COUNT(*) as total_users FROM users");
    $response['total_users'] = $stmt->fetch(PDO::FETCH_ASSOC)['total_users'];
    
    // Get total patients count
    $stmt = $pdo->query("SELECT COUNT(*) as total_patients FROM patients");
    $response['total_patients'] = $stmt->fetch(PDO::FETCH_ASSOC)['total_patients'];
    
    // Get current month revenue
    $stmt = $pdo->query("
        SELECT COALESCE(SUM(total_amount), 0) as monthly_revenue 
        FROM bill_invoice 
        WHERE MONTH(invoice_date) = MONTH(CURRENT_DATE()) 
        AND YEAR(invoice_date) = YEAR(CURRENT_DATE())
    ");
    $response['monthly_revenue'] = $stmt->fetch(PDO::FETCH_ASSOC)['monthly_revenue'];
    
    // Get pending insurance claims only
    $stmt = $pdo->query("SELECT COUNT(*) as pending_claims FROM insurance_claim WHERE status = 'pending'");
    $response['pending_claims'] = $stmt->fetch(PDO::FETCH_ASSOC)['pending_claims'];
    
    // Get recent activity (only if data exists)
    $activities = [];
    
    // Check for recent invoices
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM bill_invoice");
    if ($stmt->fetch(PDO::FETCH_ASSOC)['count'] > 0) {
        $stmt = $pdo->query("
            SELECT 'invoice_generated' as type, CONCAT('Invoice #', invoice_id) as description,
             'Invoice generated' as title, invoice_id as ref_id, invoice_date as activity_date
             FROM bill_invoice ORDER BY invoice_id DESC LIMIT 3
        ");
        $activities = array_merge($activities, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }
    
    // Check for recent payments
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM bill_payment");
    if ($stmt->fetch(PDO::FETCH_ASSOC)['count'] > 0) {
        $stmt = $pdo->query("
            SELECT 'payment_received' as type, CONCAT('Payment ₱', amount) as description,
             'Payment received' as title, payment_id as ref_id, payment_date as activity_date
             FROM bill_payment ORDER BY payment_id DESC LIMIT 3
        ");
        $activities = array_merge($activities, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }
    
    // Check for recent admissions
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM patient_admission");
    if ($stmt->fetch(PDO::FETCH_ASSOC)['count'] > 0) {
        $stmt = $pdo->query("
            SELECT 'patient_admission' as type, CONCAT('Patient admitted - ID: ', patient_id) as description,
             'Patient admission' as title, admission_id as ref_id, admission_date as activity_date
             FROM patient_admission ORDER BY admission_id DESC LIMIT 2
        ");
        $activities = array_merge($activities, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }
    
    // Sort by date and limit
    usort($activities, function($a, $b) {
        return strtotime($b['activity_date']) - strtotime($a['activity_date']);
    });
    
    $response['recent_activity'] = array_slice($activities, 0, 6);
    
    // Get monthly revenue trends (last 12 months)
    $stmt = $pdo->query("
        SELECT 
            DATE_FORMAT(invoice_date, '%Y-%m') as month,
            MONTHNAME(invoice_date) as month_name,
            COALESCE(SUM(total_amount), 0) as revenue
        FROM bill_invoice 
        WHERE invoice_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 12 MONTH)
        GROUP BY DATE_FORMAT(invoice_date, '%Y-%m'), MONTHNAME(invoice_date)
        ORDER BY month ASC
    ");
    $response['revenue_trends'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get room occupancy stats
    $stmt = $pdo->query("
        SELECT 
            rt.room_type_name,
            COUNT(r.room_id) as total_rooms,
            COUNT(CASE WHEN r.is_available = 0 THEN 1 END) as occupied_rooms
        FROM tbl_room r
        JOIN tbl_room_type rt ON r.room_type_id = rt.room_type_id
        WHERE rt.is_active = 1
        GROUP BY rt.room_type_id, rt.room_type_name
    ");
    $response['room_stats'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get medicine inventory (all active medicines)
    $stmt = $pdo->query("
        SELECT med_name, stock_quantity, unit_price, med_unit
        FROM tbl_medicine 
        WHERE is_active = 1
        ORDER BY stock_quantity ASC
        LIMIT 10
    ");
    $response['medicine_inventory'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get low stock alerts
    $stmt = $pdo->query("
        SELECT med_name, stock_quantity, unit_price
        FROM tbl_medicine 
        WHERE is_active = 1 AND stock_quantity < 20
        ORDER BY stock_quantity ASC
        LIMIT 5
    ");
    $response['low_stock_alerts'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get user role distribution
    $stmt = $pdo->query("
        SELECT ur.role_name, COUNT(u.user_id) as count
        FROM users u
        JOIN user_roles ur ON u.role_id = ur.role_id
        GROUP BY ur.role_id, ur.role_name
        ORDER BY count DESC
    ");
    $response['user_roles'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'data' => $response
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
?>
