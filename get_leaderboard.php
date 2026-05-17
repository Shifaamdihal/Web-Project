<?php
include "db.php";

$sql = "SELECT * FROM leaderboard ORDER BY wpm DESC LIMIT 10";
$result = $conn->query($sql);

$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>
