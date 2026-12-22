<?php

include("includes/dbconnect.php");

$comm_id = (int)($_POST['comm_id'] ?? 0);
$comment = trim($_POST['comment'] ?? '');

if ($comm_id <= 0 || $comment === '') {
    http_response_code(400);
    exit("Invalid data");
}

$stmt = mysqli_prepare($link, "UPDATE video_comments SET video_comment = ? WHERE comm_id = ?");
mysqli_stmt_bind_param($stmt, "si", $comment, $comm_id);
mysqli_stmt_execute($stmt) or die("MySQLi ERROR: ".mysqli_error($link));
mysqli_stmt_close($stmt);

$diary_text = "Komentar s id: <strong>$comm_id</strong> bol upraveny";
$stmt = mysqli_prepare($link, "INSERT INTO app_log (diary_text, date_added) VALUES (?, now())");
mysqli_stmt_bind_param($stmt, "s", $diary_text);
mysqli_stmt_execute($stmt) or die("MySQLi ERROR: ".mysqli_error($link));
mysqli_stmt_close($stmt);
