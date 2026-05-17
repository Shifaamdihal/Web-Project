<?php
include "db.php";

$username = $_POST['username'];
$wpm = $_POST['wpm'];
$accuracy = $_POST['accuracy'];

$sql = "INSERT INTO leaderboard (username, wpm, accuracy)
        VALUES ('$username', '$wpm', '$accuracy')";

if ($conn->query($sql) === TRUE) {
    echo "Score saved!";
} else {
    echo "Error: " . $conn->error;
}

$conn->close();
?>
