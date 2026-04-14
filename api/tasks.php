<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// تضمين ملف الاتصال بقاعدة البيانات
include_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input")); // لاستقبال بيانات POST/PUT كـ JSON

switch ($method) {
    case 'GET':
        // جلب جميع المهام لمشروع معين أو مهمة واحدة بالـ ID
        if (isset($_GET['project_id'])) {
            $project_id = $_GET['project_id'];
            $status_filter = isset($_GET['status']) ? $_GET['status'] : '';

            $sql = "SELECT * FROM tasks WHERE project_id = ?";
            if ($status_filter) {
                $sql .= " AND status = ?";
            }
            $sql .= " ORDER BY created_at DESC";

            $stmt = $conn->prepare($sql);

            if ($status_filter) {
                $stmt->bind_param("is", $project_id, $status_filter);
            } else {
                $stmt->bind_param("i", $project_id);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            $tasks = [];
            while ($row = $result->fetch_assoc()) {
                $tasks[] = $row;
            }
            echo json_encode($tasks);
        } elseif (isset($_GET['id'])) {
            $id = $_GET['id'];
            $stmt = $conn->prepare("SELECT * FROM tasks WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            $task = $result->fetch_assoc();
            echo json_encode($task);
        } else {
            // يمكن إضافة جلب جميع المهام بدون فلتر هنا إذا لزم الأمر
            echo json_encode(["message" => "معرف المشروع أو المهمة مطلوب."]);
        }
        break;

    case 'POST':
        // إضافة مهمة جديدة
        if (!empty($data->project_id) && !empty($data->name)) {
            $project_id = $data->project_id;
            $name = $data->name;
            $description = isset($data->description) ? $data->description : null;
            $status = isset($data->status) ? $data->status : 'pending';

            $stmt = $conn->prepare("INSERT INTO tasks (project_id, name, description, status) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("isss", $project_id, $name, $description, $status);
            if ($stmt->execute()) {
                echo json_encode(["message" => "تم إضافة المهمة بنجاح.", "id" => $conn->insert_id]);
            } else {
                echo json_encode(["message" => "فشل إضافة المهمة."]);
            }
        } else {
            echo json_encode(["message" => "معرف المشروع واسم المهمة مطلوبان."]);
        }
        break;

    case 'PUT':
        // تحديث مهمة موجودة
        if (!empty($data->id) && !empty($data->name) && !empty($data->project_id)) {
            $id = $data->id;
            $project_id = $data->project_id;
            $name = $data->name;
            $description = isset($data->description) ? $data->description : null;
            $status = isset($data->status) ? $data->status : 'pending';

            $stmt = $conn->prepare("UPDATE tasks SET project_id = ?, name = ?, description = ?, status = ? WHERE id = ?");
            $stmt->bind_param("isssi", $project_id, $name, $description, $status, $id);
            if ($stmt->execute()) {
                echo json_encode(["message" => "تم تحديث المهمة بنجاح."]);
            } else {
                echo json_encode(["message" => "فشل تحديث المهمة."]);
            }
        } else {
            echo json_encode(["message" => "الـ ID واسم المهمة ومعرف المشروع مطلوبون."]);
        }
        break;

    case 'DELETE':
        // حذف مهمة
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $stmt = $conn->prepare("DELETE FROM tasks WHERE id = ?");
            $stmt->bind_param("i", $id);
            if ($stmt->execute()) {
                echo json_encode(["message" => "تم حذف المهمة بنجاح."]);
            } else {
                echo json_encode(["message" => "فشل حذف المهمة."]);
            }
        } else {
            echo json_encode(["message" => "الـ ID مطلوب."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "طريقة الطلب غير مسموح بها."]);
        break;
}

$conn->close();
?>